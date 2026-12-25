/* 小盐账本 — a tiny, local-first ledger for little days. */

const STORAGE_KEY = 'xiaoyan-ledger-v1';

const EXPENSE_CATEGORIES = [
  { id: 'food', name: '餐饮', short: '餐饮', emoji: '🍜', color: '#E3815B' },
  { id: 'drink', name: '奶茶饮品', short: '奶茶', emoji: '🧋', color: '#D5A15A' },
  { id: 'transport', name: '交通', short: '交通', emoji: '🚇', color: '#5E9A84' },
  { id: 'shopping', name: '购物', short: '购物', emoji: '🛍️', color: '#C97C8F' },
  { id: 'daily', name: '日用', short: '日用', emoji: '🧴', color: '#7F94C6' },
  { id: 'home', name: '住房', short: '住房', emoji: '🏠', color: '#B9855F' },
  { id: 'utility', name: '水电', short: '水电', emoji: '💡', color: '#D2B45E' },
  { id: 'fun', name: '娱乐', short: '娱乐', emoji: '🎬', color: '#9983C4' },
  { id: 'health', name: '健康', short: '健康', emoji: '💊', color: '#6FA6B2' },
  { id: 'learn', name: '学习', short: '学习', emoji: '📚', color: '#5F83A4' },
  { id: 'beauty', name: '变美', short: '变美', emoji: '💄', color: '#CF7F9A' },
  { id: 'pet', name: '毛孩子', short: '宠物', emoji: '🐾', color: '#A88761' },
  { id: 'travel', name: '出行', short: '出行', emoji: '✈️', color: '#4F97A6' },
  { id: 'gift', name: '人情', short: '人情', emoji: '🎁', color: '#D48671' },
  { id: 'digital', name: '数码', short: '数码', emoji: '💻', color: '#7387A1' },
  { id: 'other', name: '其他', short: '其他', emoji: '✨', color: '#979A90' },
].map((category) => ({ ...category, type: 'expense' }));

const INCOME_CATEGORIES = [
  { id: 'salary', name: '工资', emoji: '💼', color: '#4A8A70' },
  { id: 'bonus', name: '奖金', emoji: '🏆', color: '#D5A449' },
  { id: 'side', name: '副业', emoji: '💻', color: '#7F94C6' },
  { id: 'invest', name: '理财', emoji: '📈', color: '#E3815B' },
  { id: 'redpacket', name: '红包', emoji: '🧧', color: '#D48671' },
  { id: 'refund', name: '报销退款', emoji: '🧾', color: '#9983C4' },
  { id: 'other_income', name: '其他收入', emoji: '✨', color: '#979A90' },
].map((category) => ({ ...category, type: 'income' }));

const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
const CATEGORY_MAP = Object.fromEntries(ALL_CATEGORIES.map((category) => [category.id, category]));
const CATEGORIES_BY_TYPE = { expense: EXPENSE_CATEGORIES, income: INCOME_CATEGORIES };

const ACCOUNTS = [
  { id: 'wechat', name: '微信', emoji: '💬' },
  { id: 'alipay', name: '支付宝', emoji: '💠' },
  { id: 'bank', name: '银行卡', emoji: '💳' },
  { id: 'cash', name: '现金', emoji: '💵' },
  { id: 'credit', name: '信用卡', emoji: '💳' },
];
const ACCOUNT_MAP = Object.fromEntries(ACCOUNTS.map((account) => [account.id, account]));

const QUICK_CATEGORY_IDS = ['food', 'drink', 'transport', 'shopping'];
const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const VIEWS = {
  home: { label: '首页', icon: 'home' },
  ledger: { label: '明细', icon: 'list' },
  insights: { label: '统计', icon: 'chart' },
  settings: { label: '我的', icon: 'user' },
};

const ICONS = {
  home: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.8 12 3.5l8.5 7.3"/><path d="M5.8 9.5v10h12.4v-10"/><path d="M9.7 19.5v-5.6h4.6v5.6"/></svg>`,
  list: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="4"/><path d="M8 9h8M8 12.5h8M8 16h5"/></svg>`,
  chart: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5h16"/><rect x="5" y="12" width="3" height="6" rx="1"/><rect x="10.5" y="8" width="3" height="10" rx="1"/><rect x="16" y="4.5" width="3" height="13.5" rx="1"/></svg>`,
  user: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M5.2 20c.7-3.5 3.2-5.4 6.8-5.4s6.1 1.9 6.8 5.4"/></svg>`,
  plus: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
  search: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="10.7" cy="10.7" r="6.6"/><path d="m15.6 15.6 4.4 4.4"/></svg>`,
  'chevron-left': `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>`,
  'chevron-right': `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>`,
  close: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>`,
  'arrow-right': `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12h14M13 6.5l5.5 5.5L13 17.5"/></svg>`,
  shield: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 19 6v5.4c0 4.2-2.6 7.4-7 9.1-4.4-1.7-7-4.9-7-9.1V6l7-2.5Z"/><path d="m9 12 2.1 2.1 4-4.1"/></svg>`,
  sprout: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-8"/><path d="M12 13c0-4.7-3.2-7-7.2-7 0 4.1 2.6 7 7.2 7Z"/><path d="M12 10c.2-3.7 2.8-6 7-6 0 3.6-2.4 6-7 6Z"/></svg>`,
  leaf: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 4.5C11 4.8 5.2 8.4 5.2 14.5c0 2.1 1.2 3.9 3.2 4.8 4.7-1.6 8.9-6.5 11.1-14.8Z"/><path d="M4.5 20c2.5-4.6 6.4-8.1 10.7-10.4"/></svg>`,
};

const svgIcon = (name, extraClass = '') =>
  (ICONS[name] || '').replace('class="icon"', `class="icon ${extraClass}"`);

let deferredInstallPrompt = null;
let toastTimer = null;
let data = loadData();
let ui = {
  view: 'home',
  month: currentMonthKey(),
  search: '',
  filter: 'all',
  insightType: 'expense',
  sheet: null,
};

/* ------------------------------------------------------------------
   Small utilities
   ------------------------------------------------------------------ */

function pad(number) {
  return String(number).padStart(2, '0');
}

function monthKeyOf(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

function currentMonthKey() {
  return monthKeyOf(new Date());
}

function todayStr() {
  const d = new Date();
  return `${monthKeyOf(d)}-${pad(d.getDate())}`;
}

function shiftMonth(key, delta) {
  const [year, month] = key.split('-').map(Number);
  return monthKeyOf(new Date(year, month - 1 + delta, 1));
}

function monthLabel(key) {
  const [year, month] = key.split('-');
  return `${year}年${Number(month)}月`;
}

function daysInMonth(key) {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month, 0).getDate();
}

function parseDateStr(value) {
  const [year, month, day] = String(value).split('-').map(Number);
  return new Date(year, month - 1, day);
}

function dateLabel(value) {
  const date = parseDateStr(value);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((today - date) / 86400000);
  let base;
  if (diff === 0) base = '今天';
  else if (diff === 1) base = '昨天';
  else {
    base = `${date.getMonth() + 1}月${date.getDate()}日`;
    if (date.getFullYear() !== now.getFullYear()) base = `${date.getFullYear()}年${base}`;
  }
  return `${base} · ${WEEKDAYS[date.getDay()]}`;
}

function shortDateLabel(value) {
  const date = parseDateStr(value);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function inputDateForView() {
  if (ui.month === currentMonthKey()) return todayStr();
  return `${ui.month}-01`;
}

function fmt2(cents) {
  return (Math.abs(cents) / 100).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function fmtNoDec(cents) {
  return Math.round(Math.abs(cents) / 100).toLocaleString('zh-CN');
}

function fmtCompact(cents) {
  const yuan = Math.abs(cents) / 100;
  if (yuan >= 1000) return `¥${(yuan / 1000).toFixed(1)}k`;
  return `¥${Math.round(yuan)}`;
}

function parseAmountToCents(raw) {
  const value = String(raw ?? '').trim().replace(/,/g, '');
  if (!/^\d*(\.\d{0,2})?$/.test(value) || value === '' || value === '.') return null;
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return Math.round(amount * 100);
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

function makeId(prefix = 'tx') {
  try {
    if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  } catch {
    // Fall through to a portable id for plain HTTP and older browsers.
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function getInitial() {
  const nickname = String(data.settings.nickname || '').trim();
  if (!nickname) return '盐';
  const characters = Array.from(nickname);
  return characters.length === 2 ? characters[1] : characters[0];
}

function isStandalone() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function isIOSDevice() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isInAppBrowser() {
  return /MicroMessenger|QQ\/|MQQBrowser|DingTalk|Weibo|AlipayClient/i.test(navigator.userAgent);
}

function onboardingInstallTipHTML() {
  if (isStandalone()) return '';
  if (isInAppBrowser()) {
    return `
      <div class="install-tip install-tip--warn" role="note">
        <span class="install-tip-icon" aria-hidden="true">📲</span>
        <div>
          <b>先到 Safari 里打开小盐</b>
          <p>点右上角「···」→「在默认浏览器中打开」，再用 Safari 底部的「分享」→「添加到主屏幕」。</p>
        </div>
      </div>
    `;
  }
  if (isIOSDevice()) {
    return `
      <div class="install-tip" role="note">
        <span class="install-tip-icon" aria-hidden="true">📲</span>
        <div>
          <b>先装进 iPhone 桌面，再开始记</b>
          <p>点 Safari 底部「分享」→「添加到主屏幕」，再从桌面图标打开。断网也能记，账目会一直留在这台手机里。</p>
        </div>
      </div>
    `;
  }
  return '';
}

/* ------------------------------------------------------------------
   Persistence
   ------------------------------------------------------------------ */

function defaultData() {
  return {
    version: 1,
    transactions: [],
    settings: {
      budgetCents: 450000,
      nickname: '',
      onboarded: false,
      isDemo: false,
      lastAccount: 'wechat',
    },
  };
}

function normalizeStoredData(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.transactions)) return null;
  const props = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const seen = new Set();
  const transactions = [];
  for (const item of raw.transactions) {
    if (!item || typeof item !== 'object') continue;
    const type = item.type === 'income' ? 'income' : 'expense';
    const category = CATEGORY_MAP[item.categoryId];
    const amount = Number(item.amount);
    if (!category || category.type !== type || !Number.isFinite(amount) || amount <= 0) continue;
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(item.date)) ? item.date : todayStr();
    let id = String(item.id || makeId());
    if (seen.has(id)) id = makeId();
    seen.add(id);
    transactions.push({
      id,
      type,
      amount: Math.round(amount),
      categoryId: category.id,
      accountId: ACCOUNT_MAP[item.accountId] ? item.accountId : 'wechat',
      note: String(item.note || '').slice(0, 80),
      date,
      createdAt: Number(item.createdAt) || Date.now(),
      ...(item.demo === true ? { demo: true } : {}),
    });
  }
  const budget = Number(props.budgetCents);
  const cleanedBudget = Number.isFinite(budget) && budget > 0 ? Math.round(budget) : 450000;
  return {
    version: 1,
    transactions,
    settings: {
      budgetCents: cleanedBudget,
      nickname: String(props.nickname || '').slice(0, 8),
      onboarded: props.onboarded === true,
      isDemo: props.isDemo === true,
      lastAccount: ACCOUNT_MAP[props.lastAccount] ? props.lastAccount : 'wechat',
    },
  };
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    return normalizeStoredData(JSON.parse(raw)) || defaultData();
  } catch {
    return defaultData();
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    showToast('浏览器存储空间不可用，这次修改没能保存');
    return false;
  }
}

function requestPersistentStorage() {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      navigator.storage.persist().catch(() => {});
    }
  } catch {
    // Persistent-storage signalling is a best-effort enhancement.
  }
}

/* ------------------------------------------------------------------
   Sample ledger: intentionally warm and recognisable; all rows tagged demo.
   ------------------------------------------------------------------ */

function buildDemoTransactions() {
  const now = new Date();
  const key = currentMonthKey();
  const today = now.getDate();
  const dateAt = (offset) => `${key}-${pad(Math.max(1, today - offset))}`;
  const seed = [
    ['income', 'salary', 760000, 'bank', '发工资啦', 15],
    ['income', 'bonus', 80000, 'alipay', '小小季度奖', 8],
    ['income', 'side', 65000, 'wechat', '周末小副业', 11],
    ['income', 'redpacket', 20000, 'wechat', '妈妈发的小红包', 3],
    ['income', 'refund', 6850, 'alipay', '退货到账', 1],
    ['expense', 'home', 220000, 'bank', '这个月的小窝', 24],
    ['expense', 'shopping', 15600, 'alipay', '周末小采购', 2],
    ['expense', 'daily', 16850, 'wechat', '超市补货', 5],
    ['expense', 'drink', 1800, 'wechat', '少糖去冰', 0],
    ['expense', 'food', 3250, 'wechat', '和同事的午饭', 0],
    ['expense', 'transport', 600, 'alipay', '地铁通勤', 0],
    ['expense', 'drink', 2400, 'wechat', '生椰拿铁', 1],
    ['expense', 'food', 5800, 'wechat', '晚饭加个小菜', 3],
    ['expense', 'pet', 8900, 'alipay', '猫粮补货', 4],
    ['expense', 'fun', 7800, 'wechat', '周末电影', 6],
    ['expense', 'beauty', 12900, 'alipay', '换季小面霜', 8],
    ['expense', 'learn', 4980, 'wechat', '新买的一本书', 9],
    ['expense', 'food', 3150, 'wechat', '不想做饭的晚上', 11],
    ['expense', 'shopping', 3680, 'alipay', '水果摊', 12],
    ['expense', 'utility', 5000, 'alipay', '话费充值', 14],
    ['expense', 'gift', 6800, 'wechat', '给朋友的生日小花', 17],
  ];
  const result = seed.map(([type, categoryId, amount, accountId, note, offset], index) => ({
    id: `demo-${key}-${index}-${makeId('d')}`,
    type,
    amount,
    categoryId,
    accountId,
    note,
    date: dateAt(offset),
    createdAt: Date.now() - index * 1000,
    demo: true,
  }));

  // Five earlier months give the trend section a soft landscape to look at.
  const previousTotals = [263400, 318800, 287600, 342100, 296200];
  for (let back = 1; back <= 5; back += 1) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - back, 1);
    const keyForMonth = monthKeyOf(monthDate);
    const total = previousTotals[back - 1];
    result.push({
      id: `demo-${keyForMonth}-income`,
      type: 'income',
      amount: 760000,
      categoryId: 'salary',
      accountId: 'bank',
      note: '月薪（示例）',
      date: `${keyForMonth}-10`,
      createdAt: Date.now() - (100 + back) * 1000,
      demo: true,
    });
    result.push({
      id: `demo-${keyForMonth}-expense`,
      type: 'expense',
      amount: total,
      categoryId: 'daily',
      accountId: 'alipay',
      note: '上月生活小计（示例）',
      date: `${keyForMonth}-18`,
      createdAt: Date.now() - (110 + back) * 1000,
      demo: true,
    });
  }
  return result;
}

/* ------------------------------------------------------------------
   Derived data
   ------------------------------------------------------------------ */

function sortTransactions(transactions) {
  return [...transactions].sort((a, b) =>
    b.date.localeCompare(a.date) || (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0),
  );
}

function transactionsForMonth(key) {
  return data.transactions.filter((item) => item.date.startsWith(`${key}-`));
}

function summarize(transactions) {
  let income = 0;
  let expense = 0;
  for (const item of transactions) {
    if (item.type === 'income') income += item.amount;
    else expense += item.amount;
  }
  return { income, expense, balance: income - expense, count: transactions.length };
}

function groupTransactions(transactions) {
  const groups = new Map();
  for (const item of sortTransactions(transactions)) {
    if (!groups.has(item.date)) groups.set(item.date, []);
    groups.get(item.date).push(item);
  }
  return [...groups.entries()].map(([date, items]) => ({ date, items, summary: summarize(items) }));
}

function categoryStats(transactions, type) {
  const totals = new Map();
  let total = 0;
  for (const item of transactions) {
    if (item.type !== type) continue;
    total += item.amount;
    if (!totals.has(item.categoryId)) totals.set(item.categoryId, { amount: 0, count: 0 });
    const bucket = totals.get(item.categoryId);
    bucket.amount += item.amount;
    bucket.count += 1;
  }
  return [...totals.entries()]
    .map(([categoryId, bucket]) => {
      const category = CATEGORY_MAP[categoryId] || CATEGORY_MAP.other;
      return { ...category, ...bucket, pct: total > 0 ? (bucket.amount / total) * 100 : 0 };
    })
    .sort((a, b) => b.amount - a.amount);
}

function groupSmallSlices(stats) {
  if (stats.length <= 5) return stats;
  const top = stats.slice(0, 4);
  const rest = stats.slice(4);
  const amount = rest.reduce((sum, item) => sum + item.amount, 0);
  const count = rest.reduce((sum, item) => sum + item.count, 0);
  const pct = rest.reduce((sum, item) => sum + item.pct, 0);
  return [...top, { id: '__other__', name: '其他', emoji: '🫧', color: '#CFC6B7', amount, count, pct }];
}

function buildDonutStyle(slices) {
  const total = slices.reduce((sum, item) => sum + item.amount, 0) || 1;
  let cursor = 0;
  const stops = slices.map((item) => {
    const start = cursor;
    cursor += (item.amount / total) * 100;
    return `${item.color} ${start.toFixed(2)}% ${Math.min(100, cursor).toFixed(2)}%`;
  });
  return `conic-gradient(${stops.join(', ')})`;
}

function weeklySpending(transactions, type, key) {
  const totalDays = daysInMonth(key);
  const ranges = [
    [1, 7],
    [8, 14],
    [15, 21],
    [22, totalDays],
  ];
  const sums = [0, 0, 0, 0];
  for (const item of transactions) {
    if (item.type !== type) continue;
    const day = Number(item.date.slice(8, 10));
    const index = Math.min(3, Math.floor((day - 1) / 7));
    sums[index] += item.amount;
  }
  return ranges.map(([start, end], index) => ({
    start,
    end,
    label: `${start}–${end}日`,
    amount: sums[index],
  }));
}

function buildFinding(type, stats, total, key) {
  if (!stats.length || total <= 0) return '';
  const label = type === 'expense' ? '支出' : '收入';
  const top = stats[0];
  let copy = `这个月「${top.name}」${type === 'expense' ? '花得最多' : '收入最多'}，一共 ¥${fmt2(top.amount)}，占${label}的 ${Math.round(top.pct)}%。`;
  const previousKey = shiftMonth(key, -1);
  const previousTotal = transactionsForMonth(previousKey)
    .filter((item) => item.type === type)
    .reduce((sum, item) => sum + item.amount, 0);
  if (previousTotal > 0) {
    const diff = Math.round(((total - previousTotal) / previousTotal) * 100);
    if (Math.abs(diff) >= 1) {
      if (type === 'expense') copy += diff > 0 ? `比上个月多花了 ${diff}%，` : `比上个月少花了 ${Math.abs(diff)}%，`;
      else copy += diff > 0 ? `比上个月多了 ${diff}%，` : `比上个月少了 ${Math.abs(diff)}%，`;
    } else {
      copy += '和上个月差不多，';
    }
  }
  if (type === 'expense' && data.settings.budgetCents > 0) {
    const used = (total / data.settings.budgetCents) * 100;
    if (used > 100) copy += '预算小小超了一点，下个月再慢慢调整。';
    else if (used >= 80) copy += '离预算上限不远啦，接下来温柔一点花。';
    else copy += '节奏很稳，继续保持呀。';
  } else if (type === 'income') {
    copy += '每一份认真生活，都有回音。';
  }
  return copy;
}

function homeNote(summary) {
  const budget = data.settings.budgetCents;
  if (!summary.count) {
    return '账本还是空白的，先记下第一笔吧。哪怕只是一杯奶茶，也是生活的小证据。';
  }
  if (budget <= 0) return '这个月还没设预算。不用着急，先慢慢记，月底再回头看看。';
  const used = (summary.expense / budget) * 100;
  if (used > 100) return '预算小小超了一点，没关系的。回头看看，是不是有哪笔可以换成更轻一点的选择。';
  if (used >= 80) return '这个月预算只剩一点余量啦，接下来几天就对钱包温柔一点吧。';
  if (used >= 45) return '现在一切都刚刚好，继续保持这种不紧不慢的节奏。';
  return '这个月还很从容呀。记得偶尔也要奖励自己一点小开心。';
}

/* ------------------------------------------------------------------
   Shared view pieces
   ------------------------------------------------------------------ */

function headerHTML(title, eyebrow = '') {
  const now = new Date();
  const defaultEyebrow = `小盐账本 · ${now.getMonth() + 1}月${now.getDate()}日 ${WEEKDAYS[now.getDay()]}`;
  return `
    <header class="topbar">
      <div class="topbar-copy">
        <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span>${esc(eyebrow || defaultEyebrow)}</p>
        <h1 class="page-title">${esc(title)}</h1>
      </div>
      <button type="button" class="avatar-btn" data-action="nav" data-view="settings" aria-label="打开我的小账本">${esc(getInitial())}</button>
    </header>
  `;
}

function demoBannerHTML() {
  if (!data.settings.isDemo) return '';
  return `
    <div class="demo-banner">
      <span>🌱 这是示例账本，先逛逛看</span>
      <button type="button" data-action="clear-demo">清空示例</button>
    </div>
  `;
}

function monthRowHTML() {
  const current = currentMonthKey();
  const [year, month] = ui.month.split('-');
  const nextDisabled = ui.month >= current;
  return `
    <div class="month-row">
      <div class="month-nav" role="group" aria-label="选择月份">
        <button type="button" class="month-arrow" data-action="prev-month" aria-label="上个月">${svgIcon('chevron-left')}</button>
        <span class="month-current" aria-live="polite">${year}年${Number(month)}月</span>
        <button type="button" class="month-arrow" data-action="next-month" aria-label="下个月" ${nextDisabled ? 'disabled' : ''}>${svgIcon('chevron-right')}</button>
      </div>
      ${ui.month !== current
        ? '<button type="button" class="go-current" data-action="go-current">回到本月</button>'
        : '<span class="month-spacer" aria-hidden="true"></span>'}
    </div>
  `;
}

function navHTML() {
  const left = ['home', 'ledger'];
  const right = ['insights', 'settings'];
  const item = (view) => `
    <button type="button" class="nav-item" data-action="nav" data-view="${view}" ${ui.view === view ? 'aria-current="page"' : ''}>
      <span class="nav-icon">${svgIcon(VIEWS[view].icon)}</span>
      <span class="nav-label">${VIEWS[view].label}</span>
    </button>
  `;
  return `
    ${left.map(item).join('')}
    <button type="button" class="nav-add" data-action="open-add" aria-label="记一笔" title="记一笔">${svgIcon('plus')}</button>
    ${right.map(item).join('')}
  `;
}

function txRowHTML(item) {
  const category = CATEGORY_MAP[item.categoryId] || CATEGORY_MAP.other;
  const account = ACCOUNT_MAP[item.accountId] || ACCOUNTS[0];
  const isIncome = item.type === 'income';
  const note = item.note ? ` <span class="tx-note">· ${esc(item.note)}</span>` : '';
  const signedMoney = `${isIncome ? '+' : '−'}¥${fmt2(item.amount)}`;
  const aria = `${category.name}${item.note ? `，${item.note}` : ''}，${isIncome ? '收入' : '支出'} ${fmt2(item.amount)} 元，点击编辑`;
  return `
    <button type="button" class="tx-row" data-action="edit-tx" data-id="${esc(item.id)}" aria-label="${esc(aria)}">
      <span class="cat-badge" style="background:${category.color}24" aria-hidden="true">${category.emoji}</span>
      <span class="tx-main">
        <span class="tx-title">${esc(category.name)}${note}</span>
        <span class="tx-meta">${account.emoji} ${esc(account.name)}</span>
      </span>
      <span class="tx-amount ${isIncome ? 'income' : ''}">${signedMoney}</span>
    </button>
  `;
}

function groupedHTML(transactions, { limit = Infinity } = {}) {
  if (!transactions.length) return '';
  const groups = groupTransactions(transactions);
  let remaining = limit;
  const out = [];
  for (const group of groups) {
    if (remaining <= 0) break;
    const visible = group.items.slice(0, remaining);
    remaining -= visible.length;
    const dayBits = [];
    if (group.summary.expense > 0) dayBits.push(`支 ¥${fmt2(group.summary.expense)}`);
    if (group.summary.income > 0) dayBits.push(`<span class="income-copy">收 ¥${fmt2(group.summary.income)}</span>`);
    out.push(`
      <div class="day-group">
        <div class="day-head">
          <span class="day-title">${dateLabel(group.date)}</span>
          <span class="day-total">${dayBits.join(' · ')}</span>
        </div>
        ${visible.map(txRowHTML).join('')}
      </div>
    `);
  }
  return out.join('');
}

function heroAmountHTML(cents) {
  const negative = cents < 0;
  const [integer, decimal] = (Math.abs(cents) / 100).toFixed(2).split('.');
  return `
    <div class="hero-amount">
      <span class="currency">${negative ? '−' : ''}¥</span>
      <strong>${Number(integer).toLocaleString('zh-CN')}</strong>
      <span class="cents">.${decimal}</span>
    </div>
  `;
}

function heroHTML(transactions) {
  const summary = summarize(transactions);
  const budget = data.settings.budgetCents;
  let budgetBlock = '';
  if (budget > 0) {
    const percent = Math.round((summary.expense / budget) * 100);
    const width = Math.min(100, Math.max(0, percent));
    const remaining = budget - summary.expense;
    const isCurrent = ui.month === currentMonthKey();
    let footLeft;
    let footRight;
    if (isCurrent) {
      if (remaining >= 0) {
        const leftDays = Math.max(1, daysInMonth(ui.month) - new Date().getDate() + 1);
        footLeft = `还剩 <strong>¥${fmt2(remaining)}</strong>`;
        footRight = `每天可用 ¥${fmt2(Math.round(remaining / leftDays))}`;
      } else {
        footLeft = `已超出 <strong>¥${fmt2(Math.abs(remaining))}</strong>`;
        footRight = '下个月温柔一点';
      }
    } else {
      footLeft = remaining >= 0 ? `结余 <strong>¥${fmt2(remaining)}</strong>` : `超出 <strong>¥${fmt2(Math.abs(remaining))}</strong>`;
      footRight = `当月预算 ¥${fmtNoDec(budget)}`;
    }
    budgetBlock = `
      <div class="hero-budget">
        <div class="budget-head">
          <span>本月预算</span>
          <strong>${percent > 999 ? '999+' : percent}%</strong>
        </div>
        <div class="budget-track ${remaining < 0 ? 'is-over' : ''}" role="progressbar" aria-label="本月预算使用进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, percent)}">
          <span style="width:${width}%"></span>
        </div>
        <div class="budget-foot">
          <span>${footLeft}</span>
          <span>${footRight}</span>
        </div>
      </div>
    `;
  }

  return `
    <section class="hero" aria-label="本月收支概览">
      <span class="hero-orb" aria-hidden="true"></span>
      <span class="hero-orb-two" aria-hidden="true"></span>
      <span class="hero-sprig" aria-hidden="true">${svgIcon('sprout')}</span>
      <div class="hero-top">
        <span class="hero-label">本月结余</span>
        <span class="hero-month-tag">${Number(ui.month.split('-')[1])}月小账本</span>
      </div>
      ${heroAmountHTML(summary.balance)}
      <div class="hero-flow">
        <div class="flow-item">
          <span class="flow-label"><i class="income-dot" aria-hidden="true"></i>收入</span>
          <strong>+¥${fmt2(summary.income)}</strong>
        </div>
        <div class="flow-item">
          <span class="flow-label"><i class="expense-dot" aria-hidden="true"></i>支出</span>
          <strong>−¥${fmt2(summary.expense)}</strong>
        </div>
      </div>
      ${budgetBlock}
    </section>
  `;
}

/* ------------------------------------------------------------------
   Home
   ------------------------------------------------------------------ */

function greetingTitle() {
  const hour = new Date().getHours();
  let greeting;
  if (hour < 5) greeting = '夜深了';
  else if (hour < 11) greeting = '早上好呀';
  else if (hour < 14) greeting = '中午好呀';
  else if (hour < 18) greeting = '下午好呀';
  else greeting = '晚上好呀';
  const nickname = String(data.settings.nickname || '').trim();
  return nickname ? `${greeting}，${nickname}` : greeting;
}

function renderHome() {
  const monthTransactions = transactionsForMonth(ui.month);
  const summary = summarize(monthTransactions);
  const quick = QUICK_CATEGORY_IDS.map((id) => CATEGORY_MAP[id]);
  const recent = groupedHTML(monthTransactions, { limit: 5 });
  const now = new Date();
  const eyebrow = `小盐账本 · ${now.getMonth() + 1}月${now.getDate()}日 ${WEEKDAYS[now.getDay()]}`;

  return `
    <div class="page page-home">
      ${headerHTML(greetingTitle(), eyebrow)}
      ${demoBannerHTML()}
      ${monthRowHTML()}
      ${heroHTML(monthTransactions)}

      <div class="section-head">
        <h2>常用的，点一下就好</h2>
        <span class="text-link" aria-hidden="true">${svgIcon('leaf')}</span>
      </div>
      <div class="quick-grid">
        ${quick.map((category) => `
          <button type="button" class="quick-chip" data-action="quick-add" data-category="${category.id}" aria-label="快速记一笔${category.name}">
            <span class="quick-emoji" style="background:${category.color}20" aria-hidden="true">${category.emoji}</span>
            <span>${esc(category.short || category.name)}</span>
          </button>
        `).join('')}
      </div>

      <div class="section-head">
        <div>
          <h2>最近的小日子</h2>
          <p>${monthTransactions.length ? `这个月已经记下 ${monthTransactions.length} 笔` : '每一笔，都是认真生活的证据'}</p>
        </div>
        ${monthTransactions.length ? `<button type="button" class="text-link" data-action="nav" data-view="ledger">全部${svgIcon('chevron-right')}</button>` : ''}
      </div>
      ${recent || `
        <div class="empty-state">
          <div class="empty-illus" aria-hidden="true">盐</div>
          <h3>这个月还没有记录</h3>
          <p>从一杯奶茶、一顿午饭开始，慢慢就看清钱都去哪儿了。</p>
          <button type="button" class="btn-primary" data-action="open-add">记下第一笔</button>
        </div>
      `}

      <aside class="little-note" aria-label="小盐说">
        <span class="note-mark" aria-hidden="true">盐</span>
        <div class="note-copy">
          <b>小盐说</b>
          <p>${esc(homeNote(summary))}</p>
        </div>
      </aside>
    </div>
  `;
}

/* ------------------------------------------------------------------
   Ledger
   ------------------------------------------------------------------ */

function ledgerFilteredTransactions() {
  const q = ui.search.trim().toLowerCase();
  return transactionsForMonth(ui.month).filter((item) => {
    if (ui.filter !== 'all' && item.type !== ui.filter) return false;
    if (!q) return true;
    const category = CATEGORY_MAP[item.categoryId] || CATEGORY_MAP.other;
    const account = ACCOUNT_MAP[item.accountId] || ACCOUNTS[0];
    return [category.name, item.note, account.name, fmt2(item.amount), fmtNoDec(item.amount)]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}

function ledgerResultsHTML() {
  const list = ledgerFilteredTransactions();
  if (!transactionsForMonth(ui.month).length) {
    return `
      <div class="empty-state">
        <div class="empty-illus" aria-hidden="true">盐</div>
        <h3>还没有可整理的账</h3>
        <p>先记下这个月的第一笔，明细会在这里乖乖排好队。</p>
        <button type="button" class="btn-primary" data-action="open-add">记一笔</button>
      </div>
    `;
  }
  if (!list.length) {
    return `
      <div class="empty-state">
        <div class="empty-illus" aria-hidden="true">＋</div>
        <h3>没有找到匹配的记录</h3>
        <p>换个关键词，或者把筛选条件放宽一点点吧。</p>
        <button type="button" class="btn-primary" data-action="reset-ledger-filters">清除筛选</button>
      </div>
    `;
  }
  return groupedHTML(list);
}

function ledgerCountText() {
  const list = ledgerFilteredTransactions();
  const all = transactionsForMonth(ui.month);
  if (ui.search.trim() || ui.filter !== 'all') return `找到 ${list.length} 笔`;
  return `这个月共 ${all.length} 笔 · 点一笔就可以修改`;
}

function updateLedgerResults() {
  const results = document.getElementById('ledger-results');
  const count = document.getElementById('ledger-count');
  const clear = document.getElementById('search-clear-btn');
  if (results) results.innerHTML = ledgerResultsHTML();
  if (count) count.textContent = ledgerCountText();
  if (clear) clear.hidden = ui.search.length === 0;
}

function renderLedger() {
  const monthTransactions = transactionsForMonth(ui.month);
  const summary = summarize(monthTransactions);
  return `
    <div class="page page-ledger">
      ${headerHTML('每一笔，都算数', '小盐账本 · 把日子看清楚')}
      ${demoBannerHTML()}
      ${monthRowHTML()}
      <div class="ledger-summary">
        <span>支出 <b>¥${fmt2(summary.expense)}</b></span>
        <span>收入 <b>¥${fmt2(summary.income)}</b></span>
        <span><b>${monthTransactions.length}</b> 笔</span>
      </div>
      <div class="search-box">
        ${svgIcon('search')}
        <input id="ledger-search" class="search-input" type="text" inputmode="search" autocomplete="off"
          placeholder="搜索备注、分类或金额" aria-label="搜索明细" value="${esc(ui.search)}">
        <button type="button" id="search-clear-btn" class="search-clear" data-action="clear-search" aria-label="清空搜索" ${ui.search ? '' : 'hidden'}>${svgIcon('close')}</button>
      </div>
      <div class="filter-row" role="group" aria-label="筛选收支类型">
        <button type="button" class="filter-chip" data-action="filter" data-filter="all" aria-pressed="${ui.filter === 'all'}">全部</button>
        <button type="button" class="filter-chip" data-action="filter" data-filter="expense" aria-pressed="${ui.filter === 'expense'}">支出</button>
        <button type="button" class="filter-chip" data-action="filter" data-filter="income" aria-pressed="${ui.filter === 'income'}">收入</button>
      </div>
      <p class="ledger-result-count" id="ledger-count">${ledgerCountText()}</p>
      <div class="tx-list" id="ledger-results">${ledgerResultsHTML()}</div>
    </div>
  `;
}

/* ------------------------------------------------------------------
   Insights
   ------------------------------------------------------------------ */

function renderInsights() {
  const monthTransactions = transactionsForMonth(ui.month);
  const summary = summarize(monthTransactions);
  const type = ui.insightType;
  const typeLabel = type === 'expense' ? '支出' : '收入';
  const chosen = monthTransactions.filter((item) => item.type === type);
  const stats = categoryStats(monthTransactions, type);
  const totalChosen = type === 'expense' ? summary.expense : summary.income;
  const monthDays = ui.month === currentMonthKey()
    ? Math.min(new Date().getDate(), daysInMonth(ui.month))
    : daysInMonth(ui.month);
  const avgChosen = Math.round(totalChosen / Math.max(1, monthDays));

  let details = '';
  if (!chosen.length) {
    details = `
      <div class="empty-state">
        <div class="empty-illus" aria-hidden="true">${type === 'expense' ? '🍃' : '🌼'}</div>
        <h3>还没有${typeLabel}记录</h3>
        <p>记下一笔${typeLabel}，小盐就能帮你看清${type === 'expense' ? '钱都去哪儿了' : '收入从哪里来'}。</p>
        <button type="button" class="btn-primary" data-action="open-add" data-type="${type}">记一笔${typeLabel}</button>
      </div>
    `;
  } else {
    const slices = groupSmallSlices(stats);
    const weeks = weeklySpending(monthTransactions, type, ui.month);
    const maxWeek = Math.max(...weeks.map((item) => item.amount), 1);
    const finding = buildFinding(type, stats, totalChosen, ui.month);
    details = `
      <section class="insight-card" aria-label="${typeLabel}分类构成">
        <div class="insight-card-head">
          <div>
            <h3>${type === 'expense' ? '钱都去哪儿了' : '收入从哪里来'}</h3>
            <p>${type === 'expense' ? '看看大头的去向，心里更有数。' : '每一份进账，都值得被好好看见。'}</p>
          </div>
          <span class="insight-total-pill">${chosen.length} 笔</span>
        </div>
        <div class="donut-layout">
          <div class="donut" style="background:${buildDonutStyle(slices)}" role="img" aria-label="${typeLabel}分类占比图">
            <div class="donut-center">
              <span>${typeLabel}合计</span>
              <strong>¥${fmtNoDec(totalChosen)}</strong>
            </div>
          </div>
          <div class="donut-legend">
            ${slices.map((item) => `
              <div class="legend-row">
                <i style="background:${item.color}"></i>
                <span class="legend-name">${esc(item.name)}</span>
                <span class="legend-pct">${Math.round(item.pct)}%</span>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="insight-card" aria-label="分类排行">
        <div class="insight-card-head">
          <div>
            <h3>${typeLabel}小排行</h3>
            <p>按金额从多到少排排队。</p>
          </div>
        </div>
        <div class="rank-list">
          ${slices.map((item) => `
            <div class="rank-item">
              <div class="rank-top">
                <span class="rank-name">
                  <span class="rank-dot" style="background:${item.color}"></span>
                  <span>${item.emoji} ${esc(item.name)}</span>
                  <span class="rank-count">${item.count} 笔</span>
                </span>
                <strong>¥${fmt2(item.amount)}</strong>
              </div>
              <div class="rank-bar"><span style="width:${Math.max(3, (item.amount / stats[0].amount) * 100)}%;background:${item.color}"></span></div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="insight-card" aria-label="本月${typeLabel}节奏">
        <div class="insight-card-head">
          <div>
            <h3>${typeLabel}节奏</h3>
            <p>这个月的${typeLabel}，按周来看更有感觉。</p>
          </div>
        </div>
        <div class="week-bars" role="img" aria-label="本月${typeLabel}每周金额柱状图">
          ${weeks.map((week) => {
            const height = week.amount > 0 ? Math.max(8, Math.round((week.amount / maxWeek) * 100)) : 0;
            const peak = week.amount > 0 && week.amount === Math.max(...weeks.map((item) => item.amount));
            return `
              <div class="week-col ${peak ? 'is-peak' : ''}">
                <div class="week-bar-wrap">
                  <div class="week-bar" style="height:${height}%">
                    ${week.amount > 0 ? `<span class="week-value">${fmtCompact(week.amount)}</span>` : ''}
                  </div>
                </div>
                <span class="week-label">${week.label}</span>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <aside class="finding-card" aria-label="小盐的发现">
        <h3>小盐的小发现</h3>
        <p>${esc(finding)}</p>
      </aside>
    `;
  }

  return `
    <div class="page page-insights">
      ${headerHTML('看懂你的小日子', '小盐账本 · 数字也会说话')}
      ${demoBannerHTML()}
      ${monthRowHTML()}
      <div class="stat-cards">
        <div class="stat-card soft-coral">
          <span class="stat-label"><i aria-hidden="true"></i>本月支出</span>
          <strong>¥${fmt2(summary.expense)}</strong>
          <small>共 ${monthTransactions.filter((item) => item.type === 'expense').length} 笔</small>
        </div>
        <div class="stat-card">
          <span class="stat-label"><i aria-hidden="true"></i>本月收入</span>
          <strong>¥${fmt2(summary.income)}</strong>
          <small>共 ${monthTransactions.filter((item) => item.type === 'income').length} 笔</small>
        </div>
      </div>
      <div class="insight-switch" role="group" aria-label="选择支出或收入">
        <button type="button" data-action="insight-type" data-type="expense" aria-pressed="${type === 'expense'}">支出分析</button>
        <button type="button" data-action="insight-type" data-type="income" aria-pressed="${type === 'income'}">收入分析</button>
      </div>
      <div class="ledger-summary" style="margin-top:-4px;margin-bottom:12px">
        <span>${typeLabel}合计 <b>¥${fmt2(totalChosen)}</b></span>
        <span>日均 <b>¥${fmt2(avgChosen)}</b></span>
      </div>
      ${details}
    </div>
  `;
}

/* ------------------------------------------------------------------
   Settings
   ------------------------------------------------------------------ */

function installCopy() {
  const standalone = isStandalone();
  if (standalone) {
    return {
      title: '你已经在小盐的 App 里啦',
      copy: '小盐已经住进你的手机桌面，像一个小秘密基地。',
      button: '已经安装好了',
      disabled: 'disabled',
    };
  }
  if (isInAppBrowser()) {
    return {
      title: '请先用 Safari 打开小盐',
      copy: '点右上角「···」→「在默认浏览器中打开」，再在 Safari 里点「分享」→「添加到主屏幕」。',
      button: '查看怎么转到 Safari',
      disabled: '',
    };
  }
  if (deferredInstallPrompt) {
    return {
      title: '把“小盐”放到手机桌面',
      copy: '点一下安装，以后像 App 一样打开，记账更顺手。',
      button: '安装到手机桌面',
      disabled: '',
    };
  }
  if (isIOSDevice()) {
    return {
      title: '把“小盐”放到手机桌面',
      copy: '在 Safari 里点底部的「分享」→「添加到主屏幕」，再从桌面图标打开。之后断网也能记，账目会一直留在手机里。',
      button: '查看 iPhone 安装方法',
      disabled: '',
    };
  }
  return {
    title: '把“小盐”放到手机桌面',
    copy: '在浏览器菜单里选择「安装应用」或「添加到主屏幕」，小盐就会变成桌面图标。',
    button: '看看怎么安装',
    disabled: '',
  };
}

function renderSettings() {
  const transactions = sortTransactions(data.transactions);
  const first = transactions[transactions.length - 1];
  const count = data.transactions.length;
  const since = first ? shortDateLabel(first.date) : '今天';
  const install = installCopy();
  const nickname = data.settings.nickname || '';
  return `
    <div class="page page-settings">
      ${headerHTML('我的小账本', '小盐账本 · 只属于你')}
      ${demoBannerHTML()}

      <section class="profile-panel" aria-label="小盐账本个人资料">
        <div class="profile-avatar" aria-hidden="true">${esc(getInitial())}</div>
        <div class="profile-copy">
          <p class="eyebrow">MY LITTLE LEDGER</p>
          <h2>认真生活的证据</h2>
          <p>${count ? `从 ${since} 开始，已经记下 ${count} 笔小日子` : '从今天开始，把每一笔小日子记下来'}</p>
        </div>
      </section>

      <div class="install-banner">
        <h3>${esc(install.title)}</h3>
        <p>${esc(install.copy)}</p>
        <button type="button" class="btn-soft" data-action="install" ${install.disabled}>${esc(install.button)}</button>
      </div>

      <h2 class="settings-label">我的小习惯</h2>
      <div class="settings-card">
        <button type="button" class="setting-row" data-action="edit-budget">
          <span class="setting-icon" aria-hidden="true">🎯</span>
          <span class="setting-copy">
            <b>本月预算</b>
            <small>给花钱一个温柔的范围</small>
          </span>
          <span class="setting-value">¥${fmtNoDec(data.settings.budgetCents)}</span>
          ${svgIcon('chevron-right', 'setting-chevron')}
        </button>
        <div class="setting-row">
          <span class="setting-icon" aria-hidden="true">🌷</span>
          <label class="setting-copy" for="nickname-input">
            <b>专属称呼</b>
            <small>会出现在首页的问候里</small>
          </label>
          <input id="nickname-input" class="inline-input" type="text" maxlength="8" autocomplete="off"
            placeholder="比如：小盐" value="${esc(nickname)}" aria-label="专属称呼">
        </div>
      </div>

      <h2 class="settings-label">数据与备份</h2>
      <div class="settings-card">
        <button type="button" class="setting-row" data-action="export-json">
          <span class="setting-icon" aria-hidden="true">📦</span>
          <span class="setting-copy">
            <b>导出备份</b>
            <small>把整本账本收进一个文件里</small>
          </span>
          ${svgIcon('chevron-right', 'setting-chevron')}
        </button>
        <button type="button" class="setting-row" data-action="export-csv">
          <span class="setting-icon" aria-hidden="true">📄</span>
          <span class="setting-copy">
            <b>导出表格</b>
            <small>CSV 格式，可以用 Excel 打开</small>
          </span>
          ${svgIcon('chevron-right', 'setting-chevron')}
        </button>
        <button type="button" class="setting-row" data-action="import-json">
          <span class="setting-icon" aria-hidden="true">📥</span>
          <span class="setting-copy">
            <b>导入备份</b>
            <small>换手机或重装后，把账本接回来</small>
          </span>
          ${svgIcon('chevron-right', 'setting-chevron')}
        </button>
        <button type="button" class="setting-row danger" data-action="clear-all">
          <span class="setting-icon" aria-hidden="true">🧹</span>
          <span class="setting-copy">
            <b>清空所有记录</b>
            <small>从头开始，请先做好备份</small>
          </span>
          ${svgIcon('chevron-right', 'setting-chevron')}
        </button>
      </div>

      <div class="privacy-card">
        ${svgIcon('shield')}
        <p><b>你的账，只在这台手机里</b>不需要注册，没有云端账号。断网也能记，所有记录会自动保存在这台设备上；小盐不会把它们发到任何地方。</p>
      </div>

      <p class="app-foot">小盐账本 1.0 · 离线可用 · 自动保存 <span>♥</span><br>生活有盐，日子有味。</p>
    </div>
  `;
}

/* ------------------------------------------------------------------
   Onboarding
   ------------------------------------------------------------------ */

function renderOnboarding() {
  return `
    <div class="onboarding page">
      <div class="onboarding-art" aria-hidden="true">
        <span class="art-sun"></span>
        <span class="art-leaf">🌿</span>
        <span class="art-card art-card-back"></span>
        <span class="art-card art-card-front">
          <span class="art-card-label">DECEMBER · MY LITTLE DAYS</span>
          <span class="art-card-amount">¥ 3,195.10</span>
          <span class="art-lines"><i></i><i></i><i></i></span>
        </span>
        <span class="art-heart">♥</span>
      </div>
      <p class="onboarding-eyebrow">HELLO, LITTLE DAYS</p>
      <h1>你好呀，<br>我是<em>小盐</em>。</h1>
      ${onboardingInstallTipHTML()}
      <p class="onboarding-copy">一个只装在手机里的小账本。<br>不比较，不焦虑，断网也能记，每一笔都会自动留在这台手机里。</p>
      <ul class="onboarding-points" aria-label="小盐账本的特点">
        <li>🌿 一键记一笔</li>
        <li>🔒 不上传云端</li>
        <li>📶 离线也能用</li>
      </ul>
      <div class="onboarding-actions">
        <button type="button" class="btn-primary" data-action="onboard-demo">先看看示例账本</button>
        <button type="button" class="btn-text" data-action="onboard-empty">从第一笔开始记</button>
      </div>
      <p class="onboarding-private">数据只保存在这台设备上 · 无需注册</p>
    </div>
  `;
}

/* ------------------------------------------------------------------
   Transaction sheet
   ------------------------------------------------------------------ */

function categoriesForSheet(type) {
  return CATEGORIES_BY_TYPE[type] || EXPENSE_CATEGORIES;
}

function defaultCategoryForType(type) {
  return type === 'income' ? 'salary' : 'food';
}

function openTxSheet({ type = 'expense', categoryId = null, transaction = null } = {}) {
  if (transaction) {
    ui.sheet = {
      kind: 'tx',
      editingId: transaction.id,
      type: transaction.type,
      amountStr: (transaction.amount / 100).toFixed(2),
      categoryId: transaction.categoryId,
      accountId: transaction.accountId,
      date: transaction.date,
      note: transaction.note || '',
    };
  } else {
    const safeType = type === 'income' ? 'income' : 'expense';
    const safeCategory = categoryId && CATEGORY_MAP[categoryId]?.type === safeType
      ? categoryId
      : defaultCategoryForType(safeType);
    ui.sheet = {
      kind: 'tx',
      editingId: null,
      type: safeType,
      amountStr: '',
      categoryId: safeCategory,
      accountId: ACCOUNTS[data.settings.lastAccount] ? data.settings.lastAccount : 'wechat',
      date: inputDateForView(),
      note: '',
    };
  }
  renderOverlay(true);
}

function openBudgetSheet() {
  ui.sheet = {
    kind: 'budget',
    amountStr: String(data.settings.budgetCents / 100),
  };
  renderOverlay(true);
}

function closeSheet() {
  ui.sheet = null;
  renderOverlay();
}

function txSheetHTML() {
  const sheet = ui.sheet;
  const categories = categoriesForSheet(sheet.type);
  const isIncome = sheet.type === 'income';
  const isEditing = Boolean(sheet.editingId);
  return `
    <div class="sheet-backdrop" data-sheet-backdrop>
      <section class="sheet ${isIncome ? 'is-income' : 'is-expense'}" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div class="sheet-grip" aria-hidden="true"></div>
        <header class="sheet-header">
          <div>
            <p class="sheet-eyebrow">${isEditing ? 'EDIT THIS MOMENT' : 'A LITTLE MOMENT'}</p>
            <h2 class="sheet-title" id="sheet-title">${isEditing ? '编辑这一笔' : '记下一笔小日子'}</h2>
          </div>
          <button type="button" class="sheet-close" data-action="close-sheet" aria-label="关闭">${svgIcon('close')}</button>
        </header>

        <div class="type-toggle" role="group" aria-label="收支类型">
          <button type="button" class="type-option is-expense ${!isIncome ? 'is-selected' : ''}" data-action="sheet-type" data-type="expense" aria-pressed="${!isIncome}">支出</button>
          <button type="button" class="type-option is-income ${isIncome ? 'is-selected' : ''}" data-action="sheet-type" data-type="income" aria-pressed="${isIncome}">收入</button>
        </div>

        <div class="amount-display">
          <span class="amount-currency" aria-hidden="true">¥</span>
          <input id="tx-amount" class="amount-input" type="text" inputmode="decimal" autocomplete="off"
            enterkeyhint="done" placeholder="0.00" aria-label="金额" value="${esc(sheet.amountStr)}">
        </div>

        <div class="block-label">
          <span>${isIncome ? '这笔收入来自' : '这笔钱花在哪儿'}</span>
          <small>点一下选分类</small>
        </div>
        <div class="cat-grid" id="sheet-cat-grid" role="group" aria-label="${isIncome ? '收入分类' : '支出分类'}">
          ${categories.map((category) => `
            <button type="button" class="cat-option ${category.id === sheet.categoryId ? 'is-selected' : ''}"
              data-action="sheet-cat" data-category-id="${category.id}" aria-pressed="${category.id === sheet.categoryId}">
              <span aria-hidden="true">${category.emoji}</span>
              <span>${esc(category.name)}</span>
            </button>
          `).join('')}
        </div>

        <div class="details-grid">
          <div class="input-shell">
            <label for="tx-date">日期</label>
            <input id="tx-date" type="date" value="${esc(sheet.date)}" required>
          </div>
          <div class="input-shell select-shell">
            <label for="tx-account">账户</label>
            <select id="tx-account">
              ${ACCOUNTS.map((account) => `<option value="${account.id}" ${account.id === sheet.accountId ? 'selected' : ''}>${account.emoji} ${esc(account.name)}</option>`).join('')}
            </select>
          </div>
          <div class="input-shell note-shell">
            <label for="tx-note">备注 <span aria-hidden="true">（可不填）</span></label>
            <input id="tx-note" type="text" maxlength="80" autocomplete="off" placeholder="写一句当时的小心情…" value="${esc(sheet.note)}">
          </div>
        </div>

        <button type="button" class="btn-primary ${isIncome ? '' : 'coral'} sheet-submit" data-action="save-tx">${isEditing ? '保存这一笔' : isIncome ? '收下这笔收入' : '记下这笔支出'}</button>
        ${isEditing ? `<button type="button" class="sheet-delete" data-action="delete-tx">删掉这一笔</button>` : ''}
      </section>
    </div>
  `;
}

function budgetSheetHTML() {
  const sheet = ui.sheet;
  return `
    <div class="sheet-backdrop" data-sheet-backdrop>
      <section class="sheet budget-sheet" role="dialog" aria-modal="true" aria-labelledby="budget-title">
        <div class="sheet-grip" aria-hidden="true"></div>
        <header class="sheet-header">
          <div>
            <p class="sheet-eyebrow">A GENTLE LIMIT</p>
            <h2 class="sheet-title" id="budget-title">这个月，想花多少？</h2>
          </div>
          <button type="button" class="sheet-close" data-action="close-sheet" aria-label="关闭">${svgIcon('close')}</button>
        </header>
        <p class="budget-sheet-copy">预算不用很精确，先给自己一个温柔的范围。<br>花得心里有数，比完美更重要。</p>
        <div class="amount-display">
          <span class="amount-currency" aria-hidden="true">¥</span>
          <input id="budget-amount" class="amount-input" type="text" inputmode="decimal" autocomplete="off"
            enterkeyhint="done" aria-label="每月预算金额" value="${esc(sheet.amountStr)}">
        </div>
        <div class="budget-presets" aria-label="快捷预算金额">
          ${[3000, 4000, 5000, 6000].map((value) => `<button type="button" class="budget-preset" data-action="budget-preset" data-value="${value}">¥${value.toLocaleString('zh-CN')}</button>`).join('')}
        </div>
        <button type="button" class="btn-primary sheet-submit" data-action="save-budget">保存这个月的小目标</button>
      </section>
    </div>
  `;
}

function renderOverlay(focus = false) {
  const root = document.getElementById('overlay-root');
  const app = document.getElementById('app-shell');
  if (!root || !app) return;
  if (!ui.sheet || !data.settings.onboarded) {
    root.innerHTML = '';
    app.inert = false;
    return;
  }
  app.inert = true;
  root.innerHTML = ui.sheet.kind === 'budget' ? budgetSheetHTML() : txSheetHTML();
  if (focus) {
    requestAnimationFrame(() => {
      const input = document.getElementById(ui.sheet?.kind === 'budget' ? 'budget-amount' : 'tx-amount');
      if (!input) return;
      input.focus({ preventScroll: true });
      const length = input.value.length;
      try {
        input.setSelectionRange(length, length);
      } catch {
        // Some input types do not support selection in all browsers.
      }
    });
  }
}

/* ------------------------------------------------------------------
   Actions
   ------------------------------------------------------------------ */

function switchView(view) {
  if (!VIEWS[view]) return;
  ui.view = view;
  if (view === 'ledger') {
    ui.search = '';
    ui.filter = 'all';
  }
  ui.sheet = null;
  renderOverlay();
  renderApp(0);
}

function saveTxFromSheet() {
  if (!ui.sheet || ui.sheet.kind !== 'tx') return;
  const amountInput = document.getElementById('tx-amount');
  const dateInput = document.getElementById('tx-date');
  const noteInput = document.getElementById('tx-note');
  const accountSelect = document.getElementById('tx-account');
  const amountStr = amountInput?.value ?? ui.sheet.amountStr;
  const cents = parseAmountToCents(amountStr);
  if (!cents) {
    showToast('先填一个大于 0 的金额吧');
    amountInput?.focus();
    return;
  }
  const date = dateInput?.value || ui.sheet.date;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    showToast('日期好像不太对，换一个吧');
    return;
  }
  const category = CATEGORY_MAP[ui.sheet.categoryId];
  if (!category || category.type !== ui.sheet.type) {
    showToast('先选一个分类吧');
    return;
  }
  const accountId = ACCOUNT_MAP[accountSelect?.value] ? accountSelect.value : 'wechat';
  const note = String(noteInput?.value ?? ui.sheet.note).trim().slice(0, 80);
  const editing = ui.sheet.editingId
    ? data.transactions.find((item) => item.id === ui.sheet.editingId)
    : null;

  if (editing) {
    editing.type = ui.sheet.type;
    editing.amount = cents;
    editing.categoryId = category.id;
    editing.accountId = accountId;
    editing.note = note;
    editing.date = date;
    delete editing.demo;
    showToast('这一笔已经更新并保存好啦');
  } else {
    data.transactions.push({
      id: makeId(),
      type: ui.sheet.type,
      amount: cents,
      categoryId: category.id,
      accountId,
      note,
      date,
      createdAt: Date.now(),
    });
    showToast(ui.sheet.type === 'income' ? '收下啦，已经自动保存 💛' : '已记下并自动保存在这台手机 ✨');
  }
  data.settings.lastAccount = accountId;
  persist();
  ui.month = date.slice(0, 7);
  ui.sheet = null;
  renderOverlay();
  renderApp(0);
}

function deleteEditingTransaction() {
  if (!ui.sheet || ui.sheet.kind !== 'tx' || !ui.sheet.editingId) return;
  const target = data.transactions.find((item) => item.id === ui.sheet.editingId);
  if (!target) {
    closeSheet();
    return;
  }
  if (!window.confirm('要把这一笔删掉吗？删掉之后可就找不回来了。')) return;
  data.transactions = data.transactions.filter((item) => item.id !== target.id);
  persist();
  ui.sheet = null;
  renderOverlay();
  renderApp();
  showToast('这一笔已经轻轻删掉，也保存好啦');
}

function saveBudget() {
  const input = document.getElementById('budget-amount');
  const cents = parseAmountToCents(input?.value ?? ui.sheet?.amountStr ?? '');
  if (!cents) {
    showToast('预算得是一个大于 0 的数字哦');
    input?.focus();
    return;
  }
  data.settings.budgetCents = cents;
  persist();
  ui.sheet = null;
  renderOverlay();
  renderApp();
  showToast('本月的小目标已经保存好啦');
}

function downloadFile(name, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.style.display = 'none';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function exportJSON() {
  const payload = {
    app: 'xiaoyan-ledger',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: {
      budgetCents: data.settings.budgetCents,
      nickname: data.settings.nickname,
    },
    transactions: data.transactions,
  };
  downloadFile(
    `小盐账本-备份-${todayStr()}.json`,
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8',
  );
  showToast('备份已经下载好啦，记得收好');
}

function csvCell(value) {
  const text = String(value ?? '');
  return `"${text.replace(/"/g, '""')}"`;
}

function exportCSV() {
  const rows = [['日期', '类型', '分类', '金额（元）', '账户', '备注']];
  for (const item of sortTransactions(data.transactions)) {
    const category = CATEGORY_MAP[item.categoryId] || CATEGORY_MAP.other;
    const account = ACCOUNT_MAP[item.accountId] || ACCOUNTS[0];
    rows.push([
      item.date,
      item.type === 'income' ? '收入' : '支出',
      category.name,
      (item.amount / 100).toFixed(2),
      account.name,
      item.note || '',
    ]);
  }
  const csv = `\ufeff${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`;
  downloadFile(`小盐账本-明细-${todayStr()}.csv`, csv, 'text/csv;charset=utf-8');
  showToast('表格已经下载好啦');
}

async function importBackupFile(file) {
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast('这个备份文件有点太大了');
    return;
  }
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || parsed.app !== 'xiaoyan-ledger' || !Array.isArray(parsed.transactions)) {
      showToast('这好像不是小盐的备份文件');
      return;
    }
    const imported = normalizeStoredData({
      ...parsed,
      settings: { ...(parsed.settings || {}), onboarded: true, isDemo: false },
    });
    if (!imported) {
      showToast('备份文件好像少了一点内容');
      return;
    }
    imported.transactions.forEach((item) => delete item.demo);
    if (!window.confirm(`备份里有 ${imported.transactions.length} 笔记录。导入会替换当前账本，继续吗？`)) return;
    data = imported;
    persist();
    ui = { ...ui, view: 'home', month: currentMonthKey(), search: '', filter: 'all', sheet: null };
    renderOverlay();
    renderApp(0);
    showToast('账本已经接回来啦');
  } catch {
    showToast('这个文件读不出来，换一个备份试试吧');
  }
}

function clearDemoData() {
  if (!data.transactions.some((item) => item.demo)) return;
  if (!window.confirm('清空示例账本之后，就可以开始记自己的小日子啦。继续吗？')) return;
  data.transactions = data.transactions.filter((item) => !item.demo);
  data.settings.isDemo = false;
  persist();
  renderApp();
  showToast('示例已经清空，接下来都是你的小日子啦');
}

function clearAllData() {
  if (!data.transactions.length && !data.settings.isDemo) {
    showToast('账本本来就是空空的呀');
    return;
  }
  if (!window.confirm('这会清空所有记账记录，而且无法恢复。确定要清空吗？')) return;
  data.transactions = [];
  data.settings.isDemo = false;
  persist();
  ui.sheet = null;
  renderOverlay();
  renderApp(0);
  showToast('账本已经清空，从头开始也很好');
}

async function installApp() {
  if (isStandalone()) return;
  if (deferredInstallPrompt) {
    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    promptEvent.prompt();
    try {
      const choice = await promptEvent.userChoice;
      if (choice?.outcome === 'accepted') showToast('小盐已经住进桌面啦 🌱');
      else showToast('没关系，想装的时候再点一次就好');
    } catch {
      showToast('这次没有装上，可以稍后再试试');
    }
    renderApp();
    return;
  }
  if (isInAppBrowser()) {
    showToast('请点右上角「···」→「在默认浏览器中打开」，再到 Safari 分享 → 添加到主屏幕');
    return;
  }
  if (isIOSDevice()) showToast('在 Safari 底部点「分享」→「添加到主屏幕」就可以啦');
  else showToast('打开浏览器菜单，选择「安装应用」或「添加到主屏幕」就可以啦');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

/* ------------------------------------------------------------------
   Events
   ------------------------------------------------------------------ */

function handleAction(action, element) {
  switch (action) {
    case 'nav':
      switchView(element.dataset.view);
      break;
    case 'prev-month':
      ui.month = shiftMonth(ui.month, -1);
      renderApp(0);
      break;
    case 'next-month':
      if (ui.month < currentMonthKey()) {
        ui.month = shiftMonth(ui.month, 1);
        renderApp(0);
      }
      break;
    case 'go-current':
      ui.month = currentMonthKey();
      renderApp(0);
      break;
    case 'onboard-demo':
      data.transactions = buildDemoTransactions();
      data.settings.onboarded = true;
      data.settings.isDemo = true;
      persist();
      ui.month = currentMonthKey();
      renderApp(0);
      showToast('示例账本已经准备好啦');
      break;
    case 'onboard-empty':
      data.settings.onboarded = true;
      data.settings.isDemo = false;
      persist();
      renderApp(0);
      break;
    case 'quick-add':
      openTxSheet({ type: 'expense', categoryId: element.dataset.category });
      break;
    case 'open-add':
      openTxSheet({ type: element.dataset.type === 'income' ? 'income' : 'expense' });
      break;
    case 'edit-tx': {
      const item = data.transactions.find((transaction) => transaction.id === element.dataset.id);
      if (item) openTxSheet({ transaction: item });
      break;
    }
    case 'close-sheet':
      closeSheet();
      break;
    case 'sheet-type': {
      if (!ui.sheet || ui.sheet.kind !== 'tx') break;
      const nextType = element.dataset.type === 'income' ? 'income' : 'expense';
      if (ui.sheet.type === nextType) break;
      ui.sheet.type = nextType;
      if (CATEGORY_MAP[ui.sheet.categoryId]?.type !== nextType) {
        ui.sheet.categoryId = defaultCategoryForType(nextType);
      }
      renderOverlay();
      break;
    }
    case 'sheet-cat': {
      if (!ui.sheet || ui.sheet.kind !== 'tx') break;
      const categoryId = element.dataset.categoryId;
      if (!CATEGORY_MAP[categoryId] || CATEGORY_MAP[categoryId].type !== ui.sheet.type) break;
      ui.sheet.categoryId = categoryId;
      document.querySelectorAll('.cat-option').forEach((button) => {
        const selected = button.dataset.categoryId === categoryId;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      break;
    }
    case 'save-tx':
      saveTxFromSheet();
      break;
    case 'delete-tx':
      deleteEditingTransaction();
      break;
    case 'edit-budget':
      openBudgetSheet();
      break;
    case 'save-budget':
      saveBudget();
      break;
    case 'budget-preset': {
      if (!ui.sheet || ui.sheet.kind !== 'budget') break;
      ui.sheet.amountStr = element.dataset.value || '';
      const input = document.getElementById('budget-amount');
      if (input) input.value = ui.sheet.amountStr;
      break;
    }
    case 'filter':
      ui.filter = ['all', 'expense', 'income'].includes(element.dataset.filter) ? element.dataset.filter : 'all';
      renderApp();
      break;
    case 'clear-search':
      ui.search = '';
      renderApp();
      requestAnimationFrame(() => document.getElementById('ledger-search')?.focus());
      break;
    case 'reset-ledger-filters':
      ui.search = '';
      ui.filter = 'all';
      renderApp();
      break;
    case 'insight-type':
      ui.insightType = element.dataset.type === 'income' ? 'income' : 'expense';
      renderApp();
      break;
    case 'export-json':
      exportJSON();
      break;
    case 'export-csv':
      exportCSV();
      break;
    case 'import-json':
      document.getElementById('import-file')?.click();
      break;
    case 'clear-demo':
      clearDemoData();
      break;
    case 'clear-all':
      clearAllData();
      break;
    case 'install':
      installApp();
      break;
    default:
      break;
  }
}

function bindEvents() {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.classList.contains('sheet-backdrop')) {
      closeSheet();
      return;
    }
    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    handleAction(actionEl.dataset.action, actionEl);
  });

  document.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.id === 'tx-amount' && ui.sheet?.kind === 'tx') {
      ui.sheet.amountStr = target.value;
    } else if (target.id === 'tx-note' && ui.sheet?.kind === 'tx') {
      ui.sheet.note = target.value;
    } else if (target.id === 'tx-date' && ui.sheet?.kind === 'tx') {
      ui.sheet.date = target.value;
    } else if (target.id === 'budget-amount' && ui.sheet?.kind === 'budget') {
      ui.sheet.amountStr = target.value;
    } else if (target.id === 'ledger-search') {
      ui.search = target.value;
      const clear = document.getElementById('search-clear-btn');
      if (clear) clear.hidden = ui.search.length === 0;
      updateLedgerResults();
    } else if (target.id === 'nickname-input') {
      data.settings.nickname = target.value.slice(0, 8);
      persist();
    }
  });

  document.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.id === 'tx-account' && ui.sheet?.kind === 'tx') {
      ui.sheet.accountId = target.value;
    } else if (target.id === 'tx-date' && ui.sheet?.kind === 'tx') {
      ui.sheet.date = target.value;
    } else if (target.id === 'tx-note' && ui.sheet?.kind === 'tx') {
      ui.sheet.note = target.value;
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && ui.sheet) {
      event.preventDefault();
      closeSheet();
    }
    if (event.key === 'Enter' && ui.sheet?.kind === 'tx' && event.target?.id === 'tx-amount') {
      event.preventDefault();
      saveTxFromSheet();
    }
    if (event.key === 'Enter' && ui.sheet?.kind === 'budget' && event.target?.id === 'budget-amount') {
      event.preventDefault();
      saveBudget();
    }
  });

  const importFile = document.getElementById('import-file');
  importFile?.addEventListener('change', async () => {
    const file = importFile.files?.[0];
    importFile.value = '';
    await importBackupFile(file);
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (ui.view === 'settings' && data.settings.onboarded && !ui.sheet) renderApp();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    showToast('小盐已经住进桌面啦 🌱');
    if (data.settings.onboarded && !ui.sheet) renderApp();
  });
}

/* ------------------------------------------------------------------
   Root
   ------------------------------------------------------------------ */

function renderApp(scrollTop) {
  const screen = document.getElementById('screen');
  const nav = document.getElementById('bottom-nav');
  if (!screen || !nav) return;
  const previousScroll = screen.scrollTop;
  if (!data.settings.onboarded) {
    nav.style.display = 'none';
    nav.innerHTML = '';
    screen.innerHTML = renderOnboarding();
  } else {
    nav.style.display = 'grid';
    nav.innerHTML = navHTML();
    let html;
    if (ui.view === 'ledger') html = renderLedger();
    else if (ui.view === 'insights') html = renderInsights();
    else if (ui.view === 'settings') html = renderSettings();
    else html = renderHome();
    screen.innerHTML = html;
  }
  screen.scrollTop = typeof scrollTop === 'number' ? scrollTop : previousScroll;
  renderOverlay();
}

function init() {
  bindEvents();
  requestPersistentStorage();
  if (document.querySelector('a[data-deed-badge]')) {
    document.documentElement.classList.add('deed-hosted');
  }
  renderApp(0);

  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'add' && data.settings.onboarded) {
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    setTimeout(() => openTxSheet({ type: 'expense' }), 150);
  }

  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' ||
    ['localhost', '127.0.0.1'].includes(window.location.hostname))) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline caching is a progressive enhancement; the ledger works without it.
    });
  }
}

init();
