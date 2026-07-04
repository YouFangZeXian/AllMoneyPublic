import type { AssetCategory, LedgerState } from "../types";

export const APP_VERSION = 2;
export const AUTH_STORAGE_KEY = "allmoney.public.users.v1";
export const SESSION_STORAGE_KEY = "allmoney.public.session.v1";
export const GUEST_LEDGER_KEY = "allmoney.public.ledger.guest.v1";

export const defaultCategories: AssetCategory[] = [
  { id: "cash", name: "现金", color: "#81c7ff" },
  { id: "saving", name: "储蓄", color: "#9fe870" },
  { id: "investment", name: "投资", color: "#cdbdff" },
  { id: "other", name: "其他", color: "#ffd96a" }
];

export function createSeedLedger(ownerId = "guest"): LedgerState {
  const now = new Date().toISOString();

  return {
    version: APP_VERSION,
    updatedAt: now,
    ownerId,
    config: {
      baseCurrency: "CNY",
      displayCurrency: "CNY",
      rates: {
        HKD_CNY: 0.92,
        USD_CNY: 7.25
      }
    },
    categories: defaultCategories,
    accounts: [
      {
        id: "demo-yuebao",
        name: "示例余额宝",
        provider: "支付宝",
        kind: "autoSaving",
        currency: "CNY",
        categoryId: "saving",
        balance: 5200,
        note: "演示账户，可删除或改成自己的账户",
        mark: "支",
        autoSaving: {
          enabled: true,
          amount: 10,
          currency: "CNY",
          frequency: "daily"
        }
      },
      {
        id: "demo-bank",
        name: "工资卡",
        provider: "银行卡",
        kind: "cash",
        currency: "CNY",
        categoryId: "cash",
        balance: 3600,
        note: "用于展示资产池和趋势",
        mark: "卡"
      },
      {
        id: "demo-fund",
        name: "长期基金",
        provider: "基金账户",
        kind: "fund",
        currency: "CNY",
        categoryId: "investment",
        balance: 2800,
        note: "投资类资产示例",
        mark: "基"
      }
    ],
    goals: [
      {
        id: "goal-emergency",
        name: "应急资金",
        target: 20000,
        currency: "CNY",
        note: "先搭好第一层安全垫",
        color: "#9fe870"
      },
      {
        id: "goal-travel",
        name: "旅行基金",
        target: 50000,
        currency: "CNY",
        note: "可改成任意个人目标",
        color: "#81c7ff"
      }
    ],
    snapshots: [
      { date: offsetDate(-6), totalCny: 10800, note: "演示快照" },
      { date: offsetDate(-5), totalCny: 10950, note: "演示快照" },
      { date: offsetDate(-4), totalCny: 11100, note: "演示快照" },
      { date: offsetDate(-3), totalCny: 11300, note: "演示快照" },
      { date: offsetDate(-2), totalCny: 11420, note: "演示快照" },
      { date: offsetDate(-1), totalCny: 11510, note: "演示快照" },
      { date: offsetDate(0), totalCny: 11600, note: "当前演示资产" }
    ],
    transactions: [
      {
        id: "demo-tx-1",
        date: offsetDate(0),
        createdAt: now,
        type: "deposit",
        accountId: "demo-yuebao",
        amount: 100,
        currency: "CNY",
        note: "新增一笔储蓄"
      },
      {
        id: "demo-tx-2",
        date: offsetDate(-1),
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        type: "adjustment",
        accountId: "demo-bank",
        amount: 80,
        currency: "CNY",
        note: "手动调整余额"
      }
    ]
  };
}

function offsetDate(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}
