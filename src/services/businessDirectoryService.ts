import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import { loadBusinessData, persistBusinessData, normalizeBusinessData } from "../utils/businessStorage";
import { dbToBusinessCategory, businessCategoryToDb, dbToBusiness, businessToDb } from "./businessMappers";
import { logActivity } from "./activityLogService";
import type { Business, BusinessCategory, BusinessDirectoryData } from "../types";

export async function fetchBusinessDirectory(): Promise<BusinessDirectoryData> {
  const local = loadBusinessData();
  if (!isSupabaseConfigured || !supabase) return local;

  try {
    const [{ data: catRows, error: catErr }, { data: bizRows, error: bizErr }] = await Promise.all([
      supabase.from("business_categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("businesses").select("*").order("name", { ascending: true }),
    ]);
    if (catErr) console.error("[AIN1 ChickenX] Failed to load business categories.", catErr.message);
    if (bizErr) console.error("[AIN1 ChickenX] Failed to load businesses.", bizErr.message);

    return normalizeBusinessData({
      categories: catRows && catRows.length > 0 ? catRows.map(dbToBusinessCategory) : local.categories,
      businesses: bizRows ? bizRows.map(dbToBusiness) : local.businesses,
    });
  } catch (err) {
    console.error("[AIN1 ChickenX] Supabase business directory load failed, using local data.", err);
    return local;
  }
}

async function syncArray<T extends { id: string }>(table: string, rows: T[], toDb: (item: T, i: number) => any) {
  if (!supabase) return;
  if (rows.length > 0) {
    const { error } = await supabase.from(table).upsert(rows.map((r, i) => toDb(r, i)), { onConflict: "id" });
    if (error) {
      console.error(`[AIN1 ChickenX] Failed to save "${table}" to Supabase.`, error.message);
      return;
    }
  }
  const keepIds = rows.map((r) => r.id);
  const query =
    keepIds.length > 0
      ? supabase.from(table).delete().not("id", "in", `(${keepIds.map((id) => `"${id}"`).join(",")})`)
      : supabase.from(table).delete().neq("id", "__none__");
  const { error } = await query;
  if (error) console.error(`[AIN1 ChickenX] Failed to prune removed rows from "${table}".`, error.message);
}

export async function pushBusinessCategories(categories: BusinessCategory[]): Promise<void> {
  if (!isSupabaseConfigured) return;
  await syncArray("business_categories", categories, businessCategoryToDb);
  logActivity("business_categories.update", "business_categories");
}

export async function pushBusinesses(businesses: Business[]): Promise<void> {
  if (!isSupabaseConfigured) return;
  await syncArray("businesses", businesses, (b) => businessToDb(b));
  logActivity("businesses.update", "businesses");
}

export function subscribeToBusinessDirectory(onChange: () => void): () => void {
  if (!isSupabaseConfigured || !supabase) return () => {};
  const channel = supabase.channel("business-directory-changes");
  channel.on("postgres_changes", { event: "*", schema: "public", table: "business_categories" }, onChange);
  channel.on("postgres_changes", { event: "*", schema: "public", table: "businesses" }, onChange);
  channel.subscribe();
  return () => supabase.removeChannel(channel);
}

export { persistBusinessData };
