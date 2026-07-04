import type { AssetAccount, AppConfig, Currency, GoalProgress, LedgerState, UserGoal } from "../types";

export function formatMoney(value: number, currency: Currency = "CNY") {
  const prefix = currency === "CNY" ? "¥" : currency === "HKD" ? "HK$" : "$";
  return `${prefix}${value.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function convertToCny(amount: number, currency: Currency, config: AppConfig) {
  if (currency === "CNY") return amount;
  if (currency === "HKD") return amount * config.rates.HKD_CNY;
  return amount * config.rates.USD_CNY;
}

export function accountToCny(account: AssetAccount, config: AppConfig) {
  return convertToCny(account.balance, account.currency, config);
}

export function convertFromCny(value: number, currency: Currency, config: AppConfig) {
  if (currency === "CNY") return value;
  if (currency === "HKD") return value / config.rates.HKD_CNY;
  return value / config.rates.USD_CNY;
}

export function goalToCny(goal: UserGoal, config: AppConfig) {
  return convertToCny(goal.target, goal.currency, config);
}

export function getTotalCny(ledger: LedgerState) {
  return Number(ledger.accounts.reduce((sum, account) => sum + accountToCny(account, ledger.config), 0).toFixed(2));
}

export function getGoalProgress(ledger: LedgerState): GoalProgress {
  const totalCny = getTotalCny(ledger);
  const sortedGoals = [...ledger.goals].sort((a, b) => goalToCny(a, ledger.config) - goalToCny(b, ledger.config));
  const goal = sortedGoals.find((item) => totalCny < goalToCny(item, ledger.config)) ?? sortedGoals[sortedGoals.length - 1] ?? null;
  const targetCny = goal ? goalToCny(goal, ledger.config) : 0;
  const remainingCny = Math.max(0, targetCny - totalCny);

  return {
    goal,
    targetCny,
    totalCny,
    remainingCny,
    percent: targetCny > 0 ? Number(Math.min(100, (totalCny / targetCny) * 100).toFixed(1)) : 0
  };
}

export function getCategoryTotals(ledger: LedgerState) {
  return ledger.categories
    .map((category) => {
      const value = ledger.accounts
        .filter((account) => account.categoryId === category.id)
        .reduce((sum, account) => sum + accountToCny(account, ledger.config), 0);

      return {
        id: category.id,
        label: category.name,
        value,
        color: category.color
      };
    })
    .filter((item) => item.value > 0);
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}
