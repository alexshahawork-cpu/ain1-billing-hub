export interface RewardTransactionLocal {
  id: string;
  points: number;
  type: "earn" | "redeem";
  source: string;
  note: string;
  ts: number;
}

export interface RewardState {
  balance: number;
  history: RewardTransactionLocal[];
}

const KEY = "ain1-reward-points";
const DEFAULT_STATE: RewardState = { balance: 0, history: [] };

function isStorageAvailable(): boolean {
  try {
    const k = "__ain1_storage_test__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

export function loadRewardState(): RewardState {
  if (!isStorageAvailable()) return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      balance: typeof parsed.balance === "number" ? parsed.balance : 0,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch (err) {
    console.error("Failed to load reward points from storage, starting at 0.", err);
    return DEFAULT_STATE;
  }
}

export function persistRewardState(state: RewardState): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    console.error("Failed to save reward points to storage.", err);
    return false;
  }
}
