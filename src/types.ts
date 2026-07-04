export type Currency = "CNY" | "HKD" | "USD";

export interface AssetCategory {
  id: string;
  name: string;
  color: string;
}

export type AssetKind = "cash" | "autoSaving" | "gold" | "stock" | "fund" | "custom";

export interface AutoSavingRule {
  enabled: boolean;
  amount: number;
  currency: Currency;
  frequency: "daily";
  lastAppliedDate?: string;
}

export interface MarketConfig {
  enabled: boolean;
  assetClass: "gold" | "stock" | "fund";
  source: "yahoo";
  symbol: string;
  platform?: string;
  productName?: string;
  units: number;
  averageCost: number;
  marketCurrency: Currency;
  lastPrice?: number;
  lastValue?: number;
  lastProfit?: number;
  lastUpdatedAt?: string;
  status?: "idle" | "ok" | "error";
  message?: string;
}

export interface AssetAccount {
  id: string;
  name: string;
  provider: string;
  kind: AssetKind;
  currency: Currency;
  categoryId: string;
  balance: number;
  note: string;
  mark: string;
  iconDataUrl?: string;
  autoSaving?: AutoSavingRule;
  market?: MarketConfig;
}

export interface Transaction {
  id: string;
  date: string;
  createdAt: string;
  type: "deposit" | "withdrawal" | "adjustment" | "transfer";
  accountId: string;
  amount: number;
  currency: Currency;
  note: string;
}

export interface AssetSnapshot {
  date: string;
  totalCny: number;
  note?: string;
}

export interface UserGoal {
  id: string;
  name: string;
  target: number;
  currency: Currency;
  note: string;
  color: string;
}

export interface AppConfig {
  baseCurrency: "CNY";
  displayCurrency: "CNY" | "USD";
  rates: {
    HKD_CNY: number;
    USD_CNY: number;
  };
}

export interface LedgerState {
  version: number;
  updatedAt: string;
  ownerId: string;
  config: AppConfig;
  categories: AssetCategory[];
  accounts: AssetAccount[];
  goals: UserGoal[];
  snapshots: AssetSnapshot[];
  transactions: Transaction[];
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface StoredUser extends PublicUser {
  passwordHash: string;
}

export interface GoalProgress {
  goal: UserGoal | null;
  targetCny: number;
  totalCny: number;
  remainingCny: number;
  percent: number;
}
