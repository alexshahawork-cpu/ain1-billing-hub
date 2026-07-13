import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import { loadData, persistData, normalizeShopData } from "../utils/storage";
import { DEFAULT_DATA } from "../constants/defaultData";
import { logActivity } from "./activityLogService";
import { markDirty, clearDirty } from "../utils/dirtySyncStorage";
import {
  dbToProduct, productToDb,
  dbToAd, adToDb,
  dbToPlace, placeToDb,
  dbToPrize, prizeToDb,
  dbToTheme, themeToDb,
  dbToMusic, musicToDb,
  dbToWelcome, welcomeToDb,
  dbToRewardRules, rewardRulesToDb,
  dbToTradeCode, tradeCodeToDb,
  dbToAiSettings, aiSettingsToDb,
  dbToBanner, bannerToDb,
  dbToAnalyticsSettings, analyticsSettingsToDb,
} from "./mappers";
import type { ShopData } from "../types";

/**
 * This module is the single place that decides "local device only" vs
 * "shared Supabase backend". Every function degrades to localStorage
 * automatically (see utils/storage.ts) if Supabase isn't configured or a
 * request fails — the storefront must never blank-screen because of a
 * network hiccup or a not-yet-connected backend.
 */

async function fetchTable<T>(table: string, mapRow: (row: any) => T, orderBy: string = "sort_order"): Promise<T[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from(table).select("*").order(orderBy, { ascending: true });
  if (error) {
    console.error(`[AIN1 ChickenX] Failed to load "${table}" from Supabase, falling back to local data.`, error.message);
    return null;
  }
  return (data || []).map(mapRow);
}

async function fetchSingleton<T>(table: string, mapRow: (row: any) => T): Promise<T | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from(table).select("*").eq("id", 1).maybeSingle();
  if (error || !data) {
    if (error) console.error(`[AIN1 ChickenX] Failed to load "${table}" from Supabase, falling back to local data.`, error.message);
    return null;
  }
  return mapRow(data);
}

/**
 * Loads the full shop dataset. When Supabase is configured this reads
 * every table in parallel; any individual table that fails to load
 * falls back to that slice of the local/default data so one bad table
 * never blanks the whole app.
 */
export async function fetchShopData(): Promise<ShopData> {
  const local = loadData();
  if (!isSupabaseConfigured || !supabase) return local;

  try {
    const [shopInfoRow, themeRow, musicRow, welcomeRow, rewardRulesRow, aiSettingsRow, analyticsSettingsRow, products, ads, places, prizes, tradeCodes, banners] = await Promise.all([
      supabase.from("shop_info").select("*").eq("id", 1).maybeSingle(),
      fetchSingleton("theme_settings", dbToTheme),
      fetchSingleton("music_settings", dbToMusic),
      fetchSingleton("welcome_settings", dbToWelcome),
      fetchSingleton("reward_rules", dbToRewardRules),
      fetchSingleton("ai_settings", dbToAiSettings),
      fetchSingleton("analytics_settings", dbToAnalyticsSettings),
      fetchTable("products", dbToProduct),
      fetchTable("advertisements", dbToAd),
      fetchTable("tourism_places", dbToPlace),
      fetchTable("game_prizes", dbToPrize),
      fetchTable("trade_access_codes", dbToTradeCode, "created_at"),
      fetchTable("banners", dbToBanner, "created_at"),
    ]);

    const shopInfo = shopInfoRow.data
      ? {
          ...local.shopInfo,
          name: shopInfoRow.data.name,
          address: shopInfoRow.data.address,
          phone: shopInfoRow.data.phone,
          email: shopInfoRow.data.email,
          upiId: shopInfoRow.data.upi_id,
          logoText: shopInfoRow.data.logo_text,
        }
      : local.shopInfo;

    return normalizeShopData({
      shopInfo,
      products: products && products.length > 0 ? products : local.products,
      ads: ads ?? local.ads,
      places: places ?? local.places,
      gamePrizes: prizes && prizes.length > 0 ? prizes : local.gamePrizes,
      spinCount: local.spinCount,
      theme: themeRow ?? local.theme,
      music: musicRow ?? local.music,
      welcome: welcomeRow ?? local.welcome,
      rewardRules: rewardRulesRow ?? local.rewardRules,
      tradeAccessCodes: tradeCodes ?? local.tradeAccessCodes,
      aiSettings: aiSettingsRow ?? local.aiSettings,
      banners: banners ?? local.banners,
      analyticsSettings: analyticsSettingsRow ?? local.analyticsSettings,
    });
  } catch (err) {
    console.error("[AIN1 ChickenX] Supabase load failed entirely, using local data.", err);
    return local;
  }
}

/** Upserts every row of an array-backed table, then removes rows that are no longer present. */
async function syncArrayTable(table: string, rows: { id: string }[], toDb: (item: any, sortOrder: number) => any): Promise<boolean> {
  if (!supabase) return false;
  if (rows.length > 0) {
    const dbRows = rows.map((r, i) => toDb(r, i));
    const { error: upsertError } = await supabase.from(table).upsert(dbRows, { onConflict: "id" });
    if (upsertError) {
      console.error(`[AIN1 ChickenX] Failed to save "${table}" to Supabase.`, upsertError.message);
      return false;
    }
  }
  const keepIds = rows.map((r) => r.id);
  // Postgres/PostgREST "not in ()" on a uuid column errors on an empty list, so delete
  // everything explicitly when the owner has removed every item instead of filtering.
  const deleteQuery =
    keepIds.length > 0
      ? supabase.from(table).delete().not("id", "in", `(${keepIds.map((id) => `"${id}"`).join(",")})`)
      : supabase.from(table).delete().neq("id", "00000000-0000-0000-0000-000000000000");
  const { error: deleteError } = await deleteQuery;
  if (deleteError) {
    console.error(`[AIN1 ChickenX] Failed to prune removed rows from "${table}".`, deleteError.message);
    return false;
  }
  return true;
}

/**
 * Pushes one changed slice of ShopData to Supabase. Called by
 * useShopData whenever the owner saves a change, in addition to the
 * always-on localStorage write (so the app still works offline/local-only
 * even when Supabase is connected).
 */
export async function pushShopDataSlice(key: keyof ShopData, data: ShopData): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  let ok = true;
  try {
    switch (key) {
      case "shopInfo": {
        const s = data.shopInfo;
        const { error } = await supabase
          .from("shop_info")
          .upsert({ id: 1, name: s.name, address: s.address, phone: s.phone, email: s.email, upi_id: s.upiId, logo_text: s.logoText });
        if (error) {
          console.error("[AIN1 ChickenX] Failed to save shop info to Supabase.", error.message);
          ok = false;
        }
        break;
      }
      case "theme": {
        const { error } = await supabase.from("theme_settings").upsert(themeToDb(data.theme));
        if (error) {
          console.error("[AIN1 ChickenX] Failed to save theme to Supabase.", error.message);
          ok = false;
        }
        break;
      }
      case "music": {
        const { error } = await supabase.from("music_settings").upsert(musicToDb(data.music));
        if (error) {
          console.error("[AIN1 ChickenX] Failed to save music settings to Supabase.", error.message);
          ok = false;
        }
        break;
      }
      case "welcome": {
        const { error } = await supabase.from("welcome_settings").upsert(welcomeToDb(data.welcome));
        if (error) {
          console.error("[AIN1 ChickenX] Failed to save welcome settings to Supabase.", error.message);
          ok = false;
        }
        break;
      }
      case "rewardRules": {
        const { error } = await supabase.from("reward_rules").upsert(rewardRulesToDb(data.rewardRules));
        if (error) {
          console.error("[AIN1 ChickenX] Failed to save reward rules to Supabase.", error.message);
          ok = false;
        }
        break;
      }
      case "aiSettings": {
        const { error } = await supabase.from("ai_settings").upsert(aiSettingsToDb(data.aiSettings));
        if (error) {
          console.error("[AIN1 ChickenX] Failed to save AI settings to Supabase.", error.message);
          ok = false;
        }
        break;
      }
      case "products":
        ok = await syncArrayTable("products", data.products, productToDb);
        break;
      case "ads":
        ok = await syncArrayTable("advertisements", data.ads, adToDb);
        break;
      case "places":
        ok = await syncArrayTable("tourism_places", data.places, placeToDb);
        break;
      case "gamePrizes":
        ok = await syncArrayTable("game_prizes", data.gamePrizes, prizeToDb);
        break;
      case "tradeAccessCodes":
        ok = await syncArrayTable("trade_access_codes", data.tradeAccessCodes, tradeCodeToDb);
        break;
      case "banners":
        ok = await syncArrayTable("banners", data.banners, bannerToDb);
        break;
      case "analyticsSettings": {
        const { error } = await supabase.from("analytics_settings").upsert(analyticsSettingsToDb(data.analyticsSettings));
        if (error) {
          console.error("[AIN1 ChickenX] Failed to save analytics settings to Supabase.", error.message);
          ok = false;
        }
        break;
      }
      default:
        break; // spinCount is a local-only counter; see logSpin() for the shared audit trail.
    }
    if (key === "spinCount") return;
    if (ok) {
      clearDirty(key);
      logActivity(`${key}.update`, key, "", {});
    } else {
      // Auto-retry, per the offline-first/no-data-loss architecture: the edit is
      // already safely on this device (persistData already ran in useShopData),
      // and syncQueue.ts will keep retrying this slice with exponential backoff
      // until it lands in Supabase — the owner never has to notice or re-save.
      markDirty(key);
    }
  } catch (err) {
    console.error(`[AIN1 ChickenX] Unexpected error saving "${key}" to Supabase.`, err);
    if (key !== "spinCount") markDirty(key);
  }
}

/** Fire-and-forget audit log entry for a spin result — never blocks the UI. */
export function logSpin(prizeId: string | null, prizeLabel: string): void {
  if (!isSupabaseConfigured || !supabase) return;
  supabase
    .from("spin_log")
    .insert({ prize_id: prizeId, prize_label: prizeLabel })
    .then(({ error }) => {
      if (error) console.error("[AIN1 ChickenX] Failed to log spin result.", error.message);
    });
}

/** Sends a customer note to the shared backend (owner-readable) when Supabase is configured. */
export function pushCustomerNote(note: { name: string; phone: string; note: string }): void {
  if (!isSupabaseConfigured || !supabase) return;
  supabase
    .from("customer_notes")
    .insert({ name: note.name, phone: note.phone, note: note.note })
    .then(({ error }) => {
      if (error) console.error("[AIN1 ChickenX] Failed to save customer note to Supabase.", error.message);
    });
}

/**
 * Subscribes to live changes on every shared table so every open tab/device
 * reflects owner edits without a manual refresh. Returns an unsubscribe
 * function; no-ops (returns a no-op cleanup) when Supabase isn't configured.
 */
export function subscribeToShopData(onChange: () => void): () => void {
  if (!isSupabaseConfigured || !supabase) return () => {};
  const tables = [
    "shop_info", "theme_settings", "music_settings", "welcome_settings", "reward_rules", "ai_settings", "analytics_settings",
    "products", "advertisements", "tourism_places", "game_prizes", "trade_access_codes", "banners",
  ];
  const channel = supabase.channel("shop-data-changes");
  tables.forEach((table) => {
    channel.on("postgres_changes", { event: "*", schema: "public", table }, onChange);
  });
  channel.subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

export { DEFAULT_DATA, persistData };
