import { useMemo, useState } from "react";
import { AUTH_STORAGE_KEY, GUEST_LEDGER_KEY, SESSION_STORAGE_KEY, createSeedLedger } from "../data/seed";
import type { AssetAccount, AssetCategory, LedgerState, PublicUser, StoredUser, Transaction, UserGoal } from "../types";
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

function readLedger(ownerId: string): LedgerState {
  try {
    const raw = window.localStorage.getItem(ledgerKey(ownerId));
    if (!raw) return createSeedLedger(ownerId);
    const parsed = JSON.parse(raw) as LedgerState;
    if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.accounts) || !Array.isArray(parsed.goals)) {
      return createSeedLedger(ownerId);
    }
    return parsed;
  } catch {
    return createSeedLedger(ownerId);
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
      const existing = current.accounts.find((item) => item.id === account.id);
      const delta = existing ? Number((account.balance - existing.balance).toFixed(2)) : account.balance;
      const transaction = Math.abs(delta) > 0
        ? createTx(account, delta, existing ? "更新账户余额" : "新增资产账户")
        : null;

      return {
        ...current,
        accounts: existing
          ? current.accounts.map((item) => (item.id === account.id ? account : item))
          : [account, ...current.accounts],
        transactions: transaction ? [transaction, ...current.transactions] : current.transactions
      };
    });
  }

  function adjustAccountBalance(accountId: string, balance: number, note = "手动调整余额") {
    setLedger((current) => {
      const account = current.accounts.find((item) => item.id === accountId);
      if (!account || !Number.isFinite(balance)) return current;
      const nextBalance = Number(balance.toFixed(2));
      const delta = Number((nextBalance - account.balance).toFixed(2));
      return {
        ...current,
        accounts: current.accounts.map((item) => (item.id === accountId ? { ...item, balance: nextBalance } : item)),
        transactions: delta === 0 ? current.transactions : [createTx(account, delta, note), ...current.transactions]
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
    adjustAccountBalance,
    deleteAccount,
    saveCategory,
    saveGoal,
    deleteGoal
  };
}
