import { useMemo, useState } from "react";
import { AUTH_STORAGE_KEY, GUEST_LEDGER_KEY, SESSION_STORAGE_KEY, createSeedLedger } from "../data/seed";
import type { AssetAccount, AssetCategory, Currency, LedgerState, PublicUser, StoredUser, Transaction, UserGoal } from "../types";
import { getTotalCny, todayIso } from "../utils/money";

type AuthMode = "guest" | "signed-in";

export function uid(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function userToPublic(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
  };
}

function hashPassword(password: string) {
  return window.btoa(encodeURIComponent(password)).split("").reverse().join("");
}

function readUsers(): StoredUser[] {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(users, null, 2));
}

function ledgerKey(ownerId: string) {
  return ownerId === "guest" ? GUEST_LEDGER_KEY : `allmoney.public.ledger.${ownerId}.v1`;
}

function normalizeAccount(account: AssetAccount): AssetAccount {
  return {
    ...account,
    kind: account.kind ?? "cash",
    mark: account.mark || account.name.slice(0, 1)
  };
}

function normalizeLedger(ledger: LedgerState): LedgerState {
  return {
    ...ledger,
    accounts: ledger.accounts.map(normalizeAccount),
    goals: Array.isArray(ledger.goals) ? ledger.goals : [],
    snapshots: Array.isArray(ledger.snapshots) ? ledger.snapshots : [],
    transactions: Array.isArray(ledger.transactions) ? ledger.transactions : []
  };
}

function readLedger(ownerId: string): LedgerState {
  try {
    const raw = window.localStorage.getItem(ledgerKey(ownerId));
    if (!raw) return applyScheduledRules(createSeedLedger(ownerId));
    const parsed = JSON.parse(raw) as LedgerState;
    if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.accounts) || !Array.isArray(parsed.goals)) {
      return applyScheduledRules(createSeedLedger(ownerId));
    }
    return applyScheduledRules(normalizeLedger(parsed));
  } catch {
    return applyScheduledRules(createSeedLedger(ownerId));
  }
}

function writeLedger(ledger: LedgerState) {
  window.localStorage.setItem(ledgerKey(ledger.ownerId), JSON.stringify(ledger, null, 2));
}

function createTx(account: AssetAccount, amount: number, note: string): Transaction {
  const now = new Date().toISOString();
  return {
    id: uid("tx"),
    date: todayIso(),
    createdAt: now,
    type: amount >= 0 ? "deposit" : "withdrawal",
    accountId: account.id,
    amount,
    currency: account.currency,
    note
  };
}

function daysBetween(fromDate: string | undefined, toDate: string) {
  if (!fromDate) return 1;
  const from = Date.parse(`${fromDate}T00:00:00.000Z`);
  const to = Date.parse(`${toDate}T00:00:00.000Z`);
  if (Number.isNaN(from) || Number.isNaN(to) || to <= from) return 0;
  return Math.floor((to - from) / 86400000);
}

function applyScheduledRules(ledger: LedgerState) {
  const today = todayIso();
  let changed = false;
  const transactions: Transaction[] = [];
  const accounts = ledger.accounts.map((account) => {
    if (!account.autoSaving?.enabled || account.autoSaving.frequency !== "daily") return account;
    const pendingDays = daysBetween(account.autoSaving.lastAppliedDate, today);
    if (pendingDays <= 0) return account;
    const amount = Number((account.autoSaving.amount * pendingDays).toFixed(2));
    if (!Number.isFinite(amount) || amount <= 0) return account;
    changed = true;
    const nextAccount = {
      ...account,
      balance: Number((account.balance + amount).toFixed(2)),
      autoSaving: {
        ...account.autoSaving,
        lastAppliedDate: today
      }
    };
    transactions.push(createTx(nextAccount, amount, `${account.name} 自动增长 ${pendingDays} 天`));
    return nextAccount;
  });

  const next = changed
    ? {
      ...ledger,
      accounts,
      transactions: [...transactions, ...ledger.transactions],
      updatedAt: new Date().toISOString()
    }
    : ledger;

  const withSnapshot = upsertTodaySnapshot(next);
  if (changed) writeLedger(withSnapshot);
  return withSnapshot;
}

function upsertTodaySnapshot(ledger: LedgerState) {
  const date = todayIso();
  const snapshot = {
    date,
    totalCny: getTotalCny(ledger),
    note: "自动资产快照"
  };
  const snapshots = ledger.snapshots.some((item) => item.date === date)
    ? ledger.snapshots.map((item) => (item.date === date ? { ...item, ...snapshot } : item))
    : [...ledger.snapshots, snapshot];

  return {
    ...ledger,
    snapshots: snapshots.sort((a, b) => a.date.localeCompare(b.date))
  };
}

async function fetchYahooQuote(symbol: string) {
  const safeSymbol = encodeURIComponent(symbol.trim());
  const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${safeSymbol}?interval=1d&range=1d`, {
    headers: { Accept: "application/json" }
  });
  if (!response.ok) throw new Error(`行情请求失败：${response.status}`);
  const data = await response.json();
  const result = data?.chart?.result?.[0];
  const error = data?.chart?.error;
  if (error) throw new Error(error.description || "行情源返回错误");
  const price = Number(result?.meta?.regularMarketPrice ?? result?.meta?.previousClose);
  const currency = String(result?.meta?.currency ?? "").toUpperCase();
  if (!Number.isFinite(price) || price <= 0) throw new Error("行情源没有返回有效价格");
  const supportedCurrency: Currency = currency === "HKD" || currency === "USD" || currency === "CNY" ? currency : "USD";
  return {
    price,
    currency: supportedCurrency,
    time: new Date().toISOString()
  };
}

export function usePublicLedger() {
  const [user, setUser] = useState<PublicUser | null>(() => {
    try {
      const userId = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!userId) return null;
      const found = readUsers().find((item) => item.id === userId);
      return found ? userToPublic(found) : null;
    } catch {
      return null;
    }
  });
  const [ledger, setLedgerState] = useState<LedgerState>(() => readLedger(user?.id ?? "guest"));

  const authMode: AuthMode = user ? "signed-in" : "guest";
  const exportText = useMemo(() => JSON.stringify(ledger, null, 2), [ledger]);

  function setLedger(updater: (current: LedgerState) => LedgerState) {
    setLedgerState((current) => {
      const next = upsertTodaySnapshot({
        ...updater(current),
        updatedAt: new Date().toISOString()
      });
      writeLedger(next);
      return next;
    });
  }

  function register(name: string, email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const users = readUsers();
    if (!name.trim()) throw new Error("请输入昵称");
    if (!normalizedEmail.includes("@")) throw new Error("请输入有效邮箱");
    if (password.length < 6) throw new Error("密码至少 6 位");
    if (users.some((item) => item.email === normalizedEmail)) throw new Error("这个邮箱已经注册");

    const nextUser: StoredUser = {
      id: uid("user"),
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString()
    };
    const nextLedger = createSeedLedger(nextUser.id);
    writeUsers([...users, nextUser]);
    writeLedger(nextLedger);
    window.localStorage.setItem(SESSION_STORAGE_KEY, nextUser.id);
    setUser(userToPublic(nextUser));
    setLedgerState(nextLedger);
  }

  function login(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const found = readUsers().find((item) => item.email === normalizedEmail);
    if (!found || found.passwordHash !== hashPassword(password)) throw new Error("邮箱或密码不正确");
    window.localStorage.setItem(SESSION_STORAGE_KEY, found.id);
    setUser(userToPublic(found));
    setLedgerState(readLedger(found.id));
  }

  function logout() {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    setUser(null);
    setLedgerState(readLedger("guest"));
  }

  function resetLedger() {
    const ownerId = user?.id ?? "guest";
    const next = createSeedLedger(ownerId);
    writeLedger(next);
    setLedgerState(next);
  }

  function saveAccount(account: AssetAccount) {
    setLedger((current) => {
      const normalized = normalizeAccount(account);
      const existing = current.accounts.find((item) => item.id === normalized.id);
      const delta = existing ? Number((normalized.balance - existing.balance).toFixed(2)) : normalized.balance;
      const transaction = Math.abs(delta) > 0
        ? createTx(normalized, delta, existing ? "更新账户余额" : "新增资产账户")
        : null;

      return {
        ...current,
        accounts: existing
          ? current.accounts.map((item) => (item.id === normalized.id ? normalized : item))
          : [normalized, ...current.accounts],
        transactions: transaction ? [transaction, ...current.transactions] : current.transactions
      };
    });
  }

  function deleteAccount(accountId: string) {
    setLedger((current) => ({
      ...current,
      accounts: current.accounts.filter((item) => item.id !== accountId),
      transactions: current.transactions.filter((item) => item.accountId !== accountId)
    }));
  }

  async function refreshMarketAccount(accountId: string, draft?: AssetAccount) {
    const account = draft ?? ledger.accounts.find((item) => item.id === accountId);
    if (!account?.market?.enabled || !account.market.symbol.trim()) throw new Error("请先配置行情代码");
    const quote = await fetchYahooQuote(account.market.symbol);
    setLedger((current) => {
      const currentAccount = current.accounts.find((item) => item.id === accountId) ?? draft;
      if (!currentAccount?.market) return current;
      const units = Number(currentAccount.market.units) || 0;
      const nextValue = Number((quote.price * units).toFixed(2));
      const cost = Number(((Number(currentAccount.market.averageCost) || 0) * units).toFixed(2));
      const profit = Number((nextValue - cost).toFixed(2));
      const nextAccount: AssetAccount = {
        ...currentAccount,
        currency: quote.currency,
        balance: nextValue,
        market: {
          ...currentAccount.market,
          marketCurrency: quote.currency,
          lastPrice: quote.price,
          lastValue: nextValue,
          lastProfit: profit,
          lastUpdatedAt: quote.time,
          status: "ok",
          message: "免费行情源估算，仅供参考"
        }
      };
      const delta = Number((nextValue - currentAccount.balance).toFixed(2));
      const exists = current.accounts.some((item) => item.id === accountId);
      return {
        ...current,
        accounts: exists
          ? current.accounts.map((item) => (item.id === accountId ? nextAccount : item))
          : [nextAccount, ...current.accounts],
        transactions: Math.abs(delta) > 0
          ? [createTx(nextAccount, delta, `${nextAccount.name} 行情估值刷新`), ...current.transactions]
          : current.transactions
      };
    });
  }

  function saveCategory(category: AssetCategory) {
    setLedger((current) => {
      const exists = current.categories.some((item) => item.id === category.id);
      return {
        ...current,
        categories: exists
          ? current.categories.map((item) => (item.id === category.id ? category : item))
          : [...current.categories, category]
      };
    });
  }

  function saveGoal(goal: UserGoal) {
    setLedger((current) => {
      const exists = current.goals.some((item) => item.id === goal.id);
      return {
        ...current,
        goals: exists ? current.goals.map((item) => (item.id === goal.id ? goal : item)) : [...current.goals, goal]
      };
    });
  }

  function deleteGoal(goalId: string) {
    setLedger((current) => ({
      ...current,
      goals: current.goals.filter((item) => item.id !== goalId)
    }));
  }

  return {
    authMode,
    user,
    ledger,
    exportText,
    register,
    login,
    logout,
    resetLedger,
    saveAccount,
    deleteAccount,
    refreshMarketAccount,
    saveCategory,
    saveGoal,
    deleteGoal
  };
}
