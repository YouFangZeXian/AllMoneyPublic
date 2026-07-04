import { useMemo, useState } from "react";
import {
  HomeIcon,
  MoonIcon,
  PlusIcon,
  SunIcon,
  TargetIcon,
  TrashIcon,
  TrendIcon,
  UploadIcon,
  UserIcon,
  WalletIcon
} from "./components/Icons";
import { uid, usePublicLedger } from "./hooks/usePublicLedger";
import type { AssetAccount, AssetCategory, Currency, LedgerState, PublicUser, Transaction, UserGoal } from "./types";
import {
  convertFromCny,
  formatMoney,
  getCategoryTotals,
  getGoalProgress,
  getTotalCny,
  goalToCny
} from "./utils/money";

type PageKey = "home" | "assets" | "goals" | "trend";
type ThemeKey = "light" | "dark";

const navItems: Array<{ key: PageKey; label: string; icon: typeof HomeIcon }> = [
  { key: "home", label: "总览", icon: HomeIcon },
  { key: "assets", label: "资产", icon: WalletIcon },
  { key: "goals", label: "目标", icon: TargetIcon },
  { key: "trend", label: "趋势", icon: TrendIcon }
];

const currencyOptions: Currency[] = ["CNY", "HKD", "USD"];
const goalColors = ["#9fe870", "#81c7ff", "#cdbdff", "#ffd96a", "#ff9b9b"];

function App() {
  const {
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
    saveCategory,
    saveGoal,
    deleteGoal
  } = usePublicLedger();
  const [theme, setTheme] = useState<ThemeKey>("light");
  const [page, setPage] = useState<PageKey>("home");
  const [displayCurrency, setDisplayCurrency] = useState<"CNY" | "USD">(ledger.config.displayCurrency);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [accountSheet, setAccountSheet] = useState<AssetAccount | "new" | null>(null);
  const [goalSheet, setGoalSheet] = useState<UserGoal | "new" | null>(null);

  const totalCny = useMemo(() => getTotalCny(ledger), [ledger]);
  const goalProgress = useMemo(() => getGoalProgress(ledger), [ledger]);
  const categories = useMemo(() => getCategoryTotals(ledger), [ledger]);
  const recentTransactions = useMemo(() => getRecentTransactions(ledger), [ledger]);
  const displayTotal = convertFromCny(totalCny, displayCurrency, ledger.config);
  const navIndex = navItems.findIndex((item) => item.key === page);
  const lastUpdated = new Date(ledger.updatedAt).toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div className={`app ${theme === "dark" ? "dark-fintech" : "swiss-fintech"}`}>
      <div className="desktop-stage">
        <div className="phone-shell">
          <main className="screen">
            <header className="topbar">
              <div className="brand">
                <PublicMark />
                <span className="brand-wordmark">
                  <span className="brand-all">All</span>
                  <span className="brand-money">Money</span>
                </span>
              </div>
              <div className="top-actions">
                <button className="icon-button user-button" type="button" onClick={() => setAuthOpen(true)} aria-label="账户">
                  <UserIcon />
                </button>
                <button
                  className="icon-button theme-button"
                  type="button"
                  onClick={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
                  aria-label="切换深浅模式"
                >
                  <span className="theme-glyph" key={theme}>{theme === "dark" ? <SunIcon /> : <MoonIcon />}</span>
                </button>
              </div>
            </header>

            <section className="content-stack">
              {page === "home" && (
                <HomePage
                  authMode={authMode}
                  displayCurrency={displayCurrency}
                  displayTotal={displayTotal}
                  goalProgress={goalProgress}
                  ledger={ledger}
                  privacyMode={privacyMode}
                  recentTransactions={recentTransactions}
                  totalCny={totalCny}
                  onCurrencyChange={setDisplayCurrency}
                  onTogglePrivacy={() => setPrivacyMode((current) => !current)}
                  onNewAccount={() => setAccountSheet("new")}
                  onNewGoal={() => setGoalSheet("new")}
                />
              )}
              {page === "assets" && (
                <AssetsPage
                  categories={categories}
                  ledger={ledger}
                  privacyMode={privacyMode}
                  onEditAccount={setAccountSheet}
                  onNewAccount={() => setAccountSheet("new")}
                />
              )}
              {page === "goals" && (
                <GoalsPage
                  ledger={ledger}
                  privacyMode={privacyMode}
                  totalCny={totalCny}
                  onEditGoal={setGoalSheet}
                  onNewGoal={() => setGoalSheet("new")}
                />
              )}
              {page === "trend" && (
                <TrendPage ledger={ledger} privacyMode={privacyMode} recentTransactions={recentTransactions} />
              )}
              <footer className="ledger-footer">LOCAL LEDGER · LAST UPDATED {lastUpdated}</footer>
            </section>

            <nav className="tabbar" style={{ "--active-index": navIndex } as React.CSSProperties} aria-label="主导航">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    className={`nav-item ${page === item.key ? "active" : ""}`}
                    onClick={() => setPage(item.key)}
                  >
                    <Icon />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </main>
        </div>
      </div>

      {authOpen && (
        <AuthSheet
          exportText={exportText}
          user={user}
          onClose={() => setAuthOpen(false)}
          onLogin={login}
          onLogout={logout}
          onRegister={register}
          onReset={resetLedger}
        />
      )}
      {accountSheet && (
        <AccountSheet
          account={accountSheet === "new" ? null : accountSheet}
          ledger={ledger}
          onClose={() => setAccountSheet(null)}
          onDelete={deleteAccount}
          onSaveAccount={saveAccount}
          onSaveCategory={saveCategory}
        />
      )}
      {goalSheet && (
        <GoalSheet
          goal={goalSheet === "new" ? null : goalSheet}
          onClose={() => setGoalSheet(null)}
          onDelete={deleteGoal}
          onSave={saveGoal}
        />
      )}
    </div>
  );
}

function PublicMark() {
  return (
    <span className="brand-logo public-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <path d="M9 9h19l11 15-11 15H9l11-15L9 9Z" />
        <path d="M28 9h11L28 39H17l11-30Z" />
      </svg>
    </span>
  );
}

function HomePage({
  authMode,
  displayCurrency,
  displayTotal,
  goalProgress,
  ledger,
  privacyMode,
  recentTransactions,
  onCurrencyChange,
  onNewAccount,
  onNewGoal,
  onTogglePrivacy
}: {
  authMode: "guest" | "signed-in";
  displayCurrency: "CNY" | "USD";
  displayTotal: number;
  goalProgress: ReturnType<typeof getGoalProgress>;
  ledger: LedgerState;
  privacyMode: boolean;
  recentTransactions: Transaction[];
  totalCny: number;
  onCurrencyChange: (currency: "CNY" | "USD") => void;
  onNewAccount: () => void;
  onNewGoal: () => void;
  onTogglePrivacy: () => void;
}) {
  return (
    <>
      <section className="bank-card">
        <div className="bank-card-top">
          <div>
            <div className="micro-label">ALLMONEY BALANCE</div>
            <div className="bank-card-name">资产总览</div>
          </div>
          <div className="currency-switch">
            {(["CNY", "USD"] as const).map((currency) => (
              <button
                key={currency}
                type="button"
                className={currency === displayCurrency ? "active" : ""}
                onClick={() => onCurrencyChange(currency)}
              >
                {currency}
              </button>
            ))}
          </div>
        </div>
        <h1 className="asset-number">{privacyMode ? "***" : formatMoney(displayTotal, displayCurrency)}</h1>
        <button
          className={`card-chip ${privacyMode ? "is-private" : ""}`}
          type="button"
          onClick={onTogglePrivacy}
          aria-label="隐藏或显示金额"
        >
          <span />
          <span />
          <span />
          <span />
        </button>
        <div className="bank-card-footer">
          <span>{authMode === "signed-in" ? "PUBLIC ACCOUNT" : "GUEST LEDGER"}</span>
          <span>LOCAL · {displayCurrency}</span>
        </div>
      </section>

      <section className="panel goal-mini">
        <ProgressRing percent={goalProgress.percent} />
        <div className="goal-copy">
          <strong>当前目标：{goalProgress.goal ? goalProgress.goal.name : "先添加一个目标"}</strong>
          <p>
            {goalProgress.goal
              ? <>还差 <em>{privacyMode ? "***" : formatMoney(goalProgress.remainingCny, "CNY")}</em>。每个用户都可以维护自己的阶段目标。</>
              : "注册或继续游客模式后，都可以新增自己的攒钱目标。"}
          </p>
        </div>
      </section>

      <section className="panel public-actions">
        <div className="section-head">
          <h2>快速开始</h2>
          <span>{ledger.accounts.length} ACCOUNTS</span>
        </div>
        <div className="quick-grid two">
          <button className="quick" type="button" onClick={onNewAccount}>
            <PlusIcon />
            <span>添加资产</span>
          </button>
          <button className="quick" type="button" onClick={onNewGoal}>
            <TargetIcon />
            <span>添加目标</span>
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2>最近变动</h2>
          <span>LOCAL</span>
        </div>
        <TransactionList ledger={ledger} privacyMode={privacyMode} transactions={recentTransactions.slice(0, 3)} />
      </section>
    </>
  );
}

function AssetsPage({
  categories,
  ledger,
  privacyMode,
  onEditAccount,
  onNewAccount
}: {
  categories: ReturnType<typeof getCategoryTotals>;
  ledger: LedgerState;
  privacyMode: boolean;
  onEditAccount: (account: AssetAccount) => void;
  onNewAccount: () => void;
}) {
  const total = getTotalCny(ledger);

  return (
    <>
      <section className="panel">
        <div className="section-head">
          <h2>资产分布</h2>
          <span>CNY</span>
        </div>
        <div className="allocation">
          <Donut categories={categories} />
          <div className="legend">
            {categories.map((item) => (
              <div key={item.id}>
                <span className="legend-label"><i style={{ background: item.color }} />{item.label}</span>
                <b>{total > 0 ? `${((item.value / total) * 100).toFixed(1)}%` : "0.0%"}</b>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2>资产池</h2>
          <button className="mini-button" type="button" onClick={onNewAccount}><PlusIcon />新增</button>
        </div>
        <div className="accounts">
          {ledger.accounts.map((account) => (
            <button key={account.id} className="account-row" type="button" onClick={() => onEditAccount(account)}>
              <AccountLogo account={account} ledger={ledger} />
              <div className="account-main">
                <strong>{account.name}</strong>
                <span>{account.provider} · {ledger.categories.find((item) => item.id === account.categoryId)?.name ?? "未分类"}</span>
              </div>
              <div className="account-amount">
                <b>{privacyMode ? "***" : formatMoney(account.balance, account.currency)}</b>
                <span>{account.currency}</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function GoalsPage({
  ledger,
  privacyMode,
  totalCny,
  onEditGoal,
  onNewGoal
}: {
  ledger: LedgerState;
  privacyMode: boolean;
  totalCny: number;
  onEditGoal: (goal: UserGoal) => void;
  onNewGoal: () => void;
}) {
  const goals = [...ledger.goals].sort((a, b) => goalToCny(a, ledger.config) - goalToCny(b, ledger.config));

  return (
    <section className="target-list">
      <div className="section-head floating-head">
        <h2>目标计划</h2>
        <button className="mini-button" type="button" onClick={onNewGoal}><PlusIcon />新增</button>
      </div>
      {goals.map((goal, index) => {
        const targetCny = goalToCny(goal, ledger.config);
        const percent = targetCny > 0 ? Math.min(100, (totalCny / targetCny) * 100) : 0;
        const remaining = Math.max(0, targetCny - totalCny);
        return (
          <button key={goal.id} className="panel target-card editable-card" type="button" onClick={() => onEditGoal(goal)}>
            <span className="stage-badge">Stage {index + 1}</span>
            <ProgressRing percent={percent} large />
            <div className="target-copy">
              <span className="micro-label">GOAL STAGE</span>
              <h2>{goal.name}</h2>
              <p>当前资产 {privacyMode ? "***" : formatMoney(totalCny, "CNY")}，距离该阶段还差 {privacyMode ? "***" : formatMoney(remaining, "CNY")}。</p>
            </div>
          </button>
        );
      })}
    </section>
  );
}

function TrendPage({
  ledger,
  privacyMode,
  recentTransactions
}: {
  ledger: LedgerState;
  privacyMode: boolean;
  recentTransactions: Transaction[];
}) {
  return (
    <>
      <section className="panel">
        <div className="section-head">
          <h2>资产趋势</h2>
          <span>近 7 天</span>
        </div>
        <TrendChart ledger={ledger} privacyMode={privacyMode} />
      </section>
      <section className="panel">
        <div className="section-head">
          <h2>余额变动路径</h2>
          <span>{recentTransactions.length} ITEMS</span>
        </div>
        <TransactionList ledger={ledger} privacyMode={privacyMode} transactions={recentTransactions} />
      </section>
    </>
  );
}

function AuthSheet({
  exportText,
  user,
  onClose,
  onLogin,
  onLogout,
  onRegister,
  onReset
}: {
  exportText: string;
  user: PublicUser | null;
  onClose: () => void;
  onLogin: (email: string, password: string) => void;
  onLogout: () => void;
  onRegister: (name: string, email: string, password: string) => void;
  onReset: () => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      if (mode === "login") onLogin(email, password);
      else onRegister(name, email, password);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "操作失败");
    }
  }

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true">
      <section className="settings-sheet">
        <div className="sheet-title">
          <div>
            <span className="micro-label">ALLMONEY ACCOUNT</span>
            <h2>{user ? user.name : "登录或注册"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="关闭">×</button>
        </div>

        {user ? (
          <div className="form-stack">
            <p className="sheet-copy">{user.email} · 当前版本为浏览器本地账号，适合公开模板和单设备使用。</p>
            <textarea className="json-box" readOnly value={exportText} />
            <button className="secondary-button" type="button" onClick={onReset}>重置演示账本</button>
            <button className="danger-button" type="button" onClick={() => { onLogout(); onClose(); }}>退出登录</button>
          </div>
        ) : (
          <form className="asset-edit-form" onSubmit={submit}>
            <div className="auth-tabs">
              <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>登录</button>
              <button type="button" className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>注册</button>
            </div>
            {mode === "register" && (
              <label>
                昵称
                <input value={name} onChange={(event) => setName(event.target.value)} placeholder="例如 Alex" />
              </label>
            )}
            <label>
              邮箱
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
            </label>
            <label>
              密码
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="至少 6 位" />
            </label>
            {error && <p className="form-error">{error}</p>}
            <button className="primary-button" type="submit">{mode === "login" ? "登录" : "创建账号"}</button>
            <p className="sheet-copy">公开静态版不会上传数据；账号和账本暂时保存在当前浏览器 localStorage。</p>
          </form>
        )}
      </section>
    </div>
  );
}

function AccountSheet({
  account,
  ledger,
  onClose,
  onDelete,
  onSaveAccount,
  onSaveCategory
}: {
  account: AssetAccount | null;
  ledger: LedgerState;
  onClose: () => void;
  onDelete: (id: string) => void;
  onSaveAccount: (account: AssetAccount) => void;
  onSaveCategory: (category: AssetCategory) => void;
}) {
  const [name, setName] = useState(account?.name ?? "");
  const [provider, setProvider] = useState(account?.provider ?? "");
  const [balance, setBalance] = useState(String(account?.balance ?? ""));
  const [currency, setCurrency] = useState<Currency>(account?.currency ?? "CNY");
  const [categoryId, setCategoryId] = useState(account?.categoryId ?? ledger.categories[0]?.id ?? "cash");
  const [note, setNote] = useState(account?.note ?? "");
  const [mark, setMark] = useState(account?.mark ?? "");
  const [iconDataUrl, setIconDataUrl] = useState(account?.iconDataUrl ?? "");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState("#9fe870");

  function readIcon(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setIconDataUrl(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim() || "未命名资产";
    let nextCategoryId = categoryId;
    if (newCategoryName.trim()) {
      nextCategoryId = uid("cat");
      onSaveCategory({ id: nextCategoryId, name: newCategoryName.trim(), color: newCategoryColor });
    }
    onSaveAccount({
      id: account?.id ?? uid("acct"),
      name: trimmedName,
      provider: provider.trim() || "自定义账户",
      currency,
      categoryId: nextCategoryId,
      balance: Number(balance) || 0,
      note: note.trim(),
      mark: (mark.trim() || trimmedName.slice(0, 1)).slice(0, 2),
      iconDataUrl: iconDataUrl || undefined
    });
    onClose();
  }

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true">
      <section className="asset-edit-sheet">
        <div className="sheet-title">
          <div>
            <span className="micro-label">ASSET ACCOUNT</span>
            <h2>{account ? "编辑资产" : "添加资产"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="关闭">×</button>
        </div>
        <form className="asset-edit-form" onSubmit={submit}>
          <div className="icon-upload">
            <AccountLogo account={{ id: "preview", name, provider, balance: 0, currency, categoryId, note, mark, iconDataUrl }} ledger={ledger} />
            <label className="upload-button">
              <UploadIcon />
              上传图标
              <input type="file" accept="image/*" onChange={(event) => readIcon(event.target.files?.[0])} />
            </label>
          </div>
          <label>资产名称<input value={name} onChange={(event) => setName(event.target.value)} placeholder="例如 支付宝余额宝" /></label>
          <label>机构/来源<input value={provider} onChange={(event) => setProvider(event.target.value)} placeholder="例如 支付宝、银行卡、券商" /></label>
          <div className="form-grid">
            <label>余额<input inputMode="decimal" value={balance} onChange={(event) => setBalance(event.target.value)} placeholder="0.00" /></label>
            <label>货币
              <select value={currency} onChange={(event) => setCurrency(event.target.value as Currency)}>
                {currencyOptions.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>
          <label>资产类别
            <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              {ledger.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <div className="new-category-box">
            <label>新增类别<input value={newCategoryName} onChange={(event) => setNewCategoryName(event.target.value)} placeholder="不填则使用上方类别" /></label>
            <label>颜色<input type="color" value={newCategoryColor} onChange={(event) => setNewCategoryColor(event.target.value)} /></label>
          </div>
          <label>图标文字<input value={mark} onChange={(event) => setMark(event.target.value)} placeholder="没有图片时显示" maxLength={2} /></label>
          <label>备注<textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="可记录用途、规则或来源" /></label>
          <button className="primary-button" type="submit">保存资产</button>
          {account && (
            <button className="danger-button" type="button" onClick={() => { onDelete(account.id); onClose(); }}>
              <TrashIcon />删除资产
            </button>
          )}
        </form>
      </section>
    </div>
  );
}

function GoalSheet({
  goal,
  onClose,
  onDelete,
  onSave
}: {
  goal: UserGoal | null;
  onClose: () => void;
  onDelete: (id: string) => void;
  onSave: (goal: UserGoal) => void;
}) {
  const [name, setName] = useState(goal?.name ?? "");
  const [target, setTarget] = useState(String(goal?.target ?? ""));
  const [currency, setCurrency] = useState<Currency>(goal?.currency ?? "CNY");
  const [note, setNote] = useState(goal?.note ?? "");
  const [color, setColor] = useState(goal?.color ?? "#9fe870");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    onSave({
      id: goal?.id ?? uid("goal"),
      name: name.trim() || "新的目标",
      target: Number(target) || 0,
      currency,
      note: note.trim(),
      color
    });
    onClose();
  }

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true">
      <section className="asset-edit-sheet">
        <div className="sheet-title">
          <div>
            <span className="micro-label">SAVING GOAL</span>
            <h2>{goal ? "编辑目标" : "添加目标"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="关闭">×</button>
        </div>
        <form className="asset-edit-form" onSubmit={submit}>
          <label>目标名称<input value={name} onChange={(event) => setName(event.target.value)} placeholder="例如 应急资金" /></label>
          <div className="form-grid">
            <label>目标金额<input inputMode="decimal" value={target} onChange={(event) => setTarget(event.target.value)} placeholder="50000" /></label>
            <label>货币
              <select value={currency} onChange={(event) => setCurrency(event.target.value as Currency)}>
                {currencyOptions.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>
          <div className="color-row">
            {goalColors.map((item) => (
              <button
                key={item}
                type="button"
                className={color === item ? "active" : ""}
                style={{ background: item }}
                onClick={() => setColor(item)}
                aria-label={`选择颜色 ${item}`}
              />
            ))}
          </div>
          <label>备注<textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="记录目标说明" /></label>
          <button className="primary-button" type="submit">保存目标</button>
          {goal && (
            <button className="danger-button" type="button" onClick={() => { onDelete(goal.id); onClose(); }}>
              <TrashIcon />删除目标
            </button>
          )}
        </form>
      </section>
    </div>
  );
}

function AccountLogo({ account, ledger }: { account: AssetAccount; ledger: LedgerState }) {
  const category = ledger.categories.find((item) => item.id === account.categoryId);
  if (account.iconDataUrl) {
    return (
      <span className="account-logo-slot">
        <img className="account-logo" src={account.iconDataUrl} alt="" />
      </span>
    );
  }
  return (
    <span className="account-logo-slot">
      <span className="account-fallback-logo" style={{ background: category?.color ?? "#9fe870" }}>
        {account.mark || account.name.slice(0, 1)}
      </span>
    </span>
  );
}

function Donut({ categories }: { categories: ReturnType<typeof getCategoryTotals> }) {
  const total = categories.reduce((sum, item) => sum + item.value, 0);
  let cursor = 0;
  const gradient = categories.length
    ? categories.map((item) => {
      const start = cursor;
      const end = cursor + (item.value / total) * 100;
      cursor = end;
      return `${item.color} ${start}% ${end}%`;
    }).join(", ")
    : "#9fe870 0 100%";

  return <div className="donut" style={{ background: `radial-gradient(circle at center, var(--surface) 0 56%, transparent 57%), conic-gradient(${gradient})` }} />;
}

function ProgressRing({ percent, large = false }: { percent: number; large?: boolean }) {
  return (
    <div className={`goal-ring ${large ? "large" : ""}`} style={{ "--progress": Math.max(0, Math.min(100, percent)) } as React.CSSProperties}>
      <strong>{percent.toFixed(1)}%</strong>
    </div>
  );
}

function TrendChart({ ledger, privacyMode }: { ledger: LedgerState; privacyMode: boolean }) {
  const points = ledger.snapshots.slice(-7);
  if (points.length < 2) return <p className="empty-state">暂无足够快照，更新几次资产后会自动形成趋势。</p>;

  const width = 360;
  const height = 210;
  const pad = { left: 58, right: 18, top: 20, bottom: 36 };
  const values = points.map((point) => point.totalCny);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);
  const stepX = (width - pad.left - pad.right) / (points.length - 1);
  const coords = points.map((point, index) => {
    const x = pad.left + index * stepX;
    const y = pad.top + (1 - (point.totalCny - min) / range) * (height - pad.top - pad.bottom);
    return { x, y, point };
  });
  const line = coords.map((item, index) => `${index === 0 ? "M" : "L"} ${item.x.toFixed(1)} ${item.y.toFixed(1)}`).join(" ");
  const lastCoord = coords[coords.length - 1];
  const area = `${line} L ${lastCoord.x.toFixed(1)} ${height - pad.bottom} L ${coords[0].x.toFixed(1)} ${height - pad.bottom} Z`;
  const gridValues = [max, min + range / 2, min];

  return (
    <div className="trend-chart-wrap">
      <svg className="trend-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="资产趋势图">
        {gridValues.map((value) => {
          const y = pad.top + (1 - (value - min) / range) * (height - pad.top - pad.bottom);
          return (
            <g key={value}>
              <line className="axis-grid" x1={pad.left} x2={width - pad.right} y1={y} y2={y} />
              <text className="axis-label y-label" x={pad.left - 10} y={y + 4}>{privacyMode ? "***" : `${(value / 10000).toFixed(1)}w`}</text>
            </g>
          );
        })}
        <line className="axis-line" x1={pad.left} x2={pad.left} y1={pad.top} y2={height - pad.bottom} />
        <line className="axis-line" x1={pad.left} x2={width - pad.right} y1={height - pad.bottom} y2={height - pad.bottom} />
        <path className="trend-area" d={area} />
        <path className="trend-line" d={line} />
        {coords.map((item) => (
          <circle key={item.point.date} className="trend-dot" cx={item.x} cy={item.y} r="4" />
        ))}
        {coords.map((item, index) => (
          <text key={item.point.date} className="axis-label x-label" x={item.x} y={height - 10}>
            {index === 0 || index === coords.length - 1 || index === Math.floor(coords.length / 2) ? formatShortDate(item.point.date) : ""}
          </text>
        ))}
      </svg>
    </div>
  );
}

function TransactionList({
  ledger,
  privacyMode,
  transactions
}: {
  ledger: LedgerState;
  privacyMode: boolean;
  transactions: Transaction[];
}) {
  if (!transactions.length) return <p className="empty-state">还没有余额变动记录。</p>;
  return (
    <div className="transactions">
      {transactions.map((tx) => {
        const account = ledger.accounts.find((item) => item.id === tx.accountId);
        const positive = tx.amount >= 0;
        return (
          <div key={tx.id} className="tx">
            <span className="tx-icon">{positive ? "+" : "-"}</span>
            <span className="tx-copy">
              <strong>{tx.note}</strong>
              <span>{formatDateTime(tx.createdAt)} · {account?.name ?? "已删除账户"}</span>
            </span>
            <span className={`tx-amount ${positive ? "good" : "danger"}`}>
              {privacyMode ? "***" : `${positive ? "+" : ""}${formatMoney(tx.amount, tx.currency)}`}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function getRecentTransactions(ledger: LedgerState) {
  return [...ledger.transactions]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 12);
}

function formatShortDate(date: string) {
  const [, month, day] = date.split("-");
  return `${Number(month)}/${Number(day)}`;
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default App;
