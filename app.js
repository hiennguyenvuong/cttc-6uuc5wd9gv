/* Chi Tiêu Gia Đình — chạy hoàn toàn trên máy, dữ liệu lưu trong localStorage. Không gửi dữ liệu ra ngoài. */
'use strict';

const KEY = 'chi-tieu-gia-dinh-v1';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => ymd(new Date());
const nowTime = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((parseD(a) - parseD(b)) / 864e5);
const monthOf = s => s.slice(0, 7);
const shiftMonth = (ym, n) => { let [y, m] = ym.split('-').map(Number); m += n; while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return `${y}-${pad(m)}`; };
const daysInMonth = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const monthLabel = ym => { const [y, m] = ym.split('-').map(Number); return `Tháng ${m}/${y}`; };
const fmt = n => String(Math.round(Math.abs(n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const money = (n, sign = '') => `${sign}${fmt(n)}<span class="cur">đ</span>`;
const moneyTxt = n => `${fmt(n)} đ`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const addMonths = (s, n) => { const d = parseD(s), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return ymd(d); };
const dm = s => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
/* Năm học: tháng 9 năm nay đến tháng 8 năm sau */
const schoolYear = ym => { const y = +ym.slice(0, 4), m = +ym.slice(5, 7), s = m >= 9 ? y : y - 1; return { s, label: `${s}–${s + 1}`, months: [...Array(12)].map((_, i) => shiftMonth(`${s}-09`, i)) }; };

/* ---------------- ICONS ---------------- */
const IC = {
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.5 4.7-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.6 4 4 0 0 1 17.5 18"/><path d="M12 12v8M9 15l3-3 3 3"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  swap: '<path d="M7 4v13M4 14l3 3 3-3M17 20V7M14 10l3-3 3 3"/>',
  wallet: '<rect x="3.5" y="6" width="17" height="13" rx="3"/><path d="M7 6V4.5h10V6M3.5 10h17"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-4.5"/>',
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2.5 2 3 0-3.5 0-6 1-8.5z"/>',
  building: '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M9 8h1.5M13.5 8H15M9 12h1.5M13.5 12H15M10.5 20.5v-4h3v4"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
  ext: '<path d="M7 17L17 7M9 7h8v8"/>',
  right: '<path d="M9 6l6 6-6 6"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>',
  task: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/>',
  cap: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5v4c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4M21.5 9.5v5"/>',
};
const icon = (k, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24">${IC[k] || ''}</svg>`;

/* ---------------- DANH MỤC ---------------- */
const CATS = [
  { id: 'an-uong', name: 'Ăn uống', e: '🍜', type: 'out', color: '#22d3ee' },
  { id: 'di-cho', name: 'Đi chợ', e: '🛒', type: 'out', color: '#34d399' },
  { id: 'nha-o', name: 'Nhà ở', e: '🏠', type: 'out', color: '#a855f7' },
  { id: 'dien-nuoc', name: 'Điện nước', e: '💡', type: 'out', color: '#facc15' },
  { id: 'hoa-don', name: 'Internet, điện thoại', e: '📶', type: 'out', color: '#38bdf8' },
  { id: 'di-lai', name: 'Đi lại, xăng xe', e: '⛽', type: 'out', color: '#fb923c' },
  { id: 'hoc-tap', name: 'Giáo dục', e: '📚', type: 'out', color: '#60a5fa' },
  { id: 'con-cai', name: 'Con cái', e: '🧸', type: 'out', color: '#f9a8d4' },
  { id: 'suc-khoe', name: 'Sức khoẻ', e: '💊', type: 'out', color: '#4ade80' },
  { id: 'mua-sam', name: 'Mua sắm', e: '🛍️', type: 'out', color: '#f472b6' },
  { id: 'giai-tri', name: 'Giải trí, du lịch', e: '🎬', type: 'out', color: '#818cf8' },
  { id: 'hieu-hi', name: 'Hiếu hỉ, biếu tặng', e: '🎁', type: 'out', color: '#fb7185' },
  { id: 'khac', name: 'Chi khác', e: '📦', type: 'out', color: '#94a3b8' },
  { id: 'luong', name: 'Lương', e: '💼', type: 'in', color: '#34d399' },
  { id: 'thuong', name: 'Thưởng', e: '🎉', type: 'in', color: '#facc15' },
  { id: 'kinh-doanh', name: 'Kinh doanh, làm thêm', e: '📈', type: 'in', color: '#22d3ee' },
  { id: 'duoc-cho', name: 'Được cho, tặng', e: '💝', type: 'in', color: '#f472b6' },
  { id: 'thu-khac', name: 'Thu khác', e: '💰', type: 'in', color: '#a3e635' },
];
const cat = id => CATS.find(c => c.id === id) || CATS.find(c => c.id === 'khac');
const MEMBER_COLORS = ['#f472b6', '#60a5fa', '#facc15', '#34d399', '#a78bfa', '#fb923c', '#22d3ee', '#f87171'];
const WTYPES = { bank: 'Ngân hàng', cash: 'Tiền mặt', ewallet: 'Ví điện tử' };
const FREQ = { monthly: 'Hằng tháng', weekly: 'Hằng tuần', yearly: 'Hằng năm', once: 'Một lần' };
/* Học phí con cái */
const EDU = 'hoc-tap';
const FEE_KINDS = [
  { id: 'hoc-phi', name: 'Học phí', e: '🎓' },
  { id: 'ban-tru', name: 'Bán trú / ăn', e: '🍱' },
  { id: 'xe', name: 'Xe đưa đón', e: '🚌' },
  { id: 'hoc-them', name: 'Học thêm / năng khiếu', e: '🎨' },
  { id: 'dong-phuc', name: 'Đồng phục - sách vở', e: '👕' },
  { id: 'ngoai-khoa', name: 'Ngoại khoá / dã ngoại', e: '🏕️' },
  { id: 'quy-lop', name: 'Quỹ lớp / hội phụ huynh', e: '🤝' },
  { id: 'khac', name: 'Khác', e: '📌' },
];
const feeKind = id => FEE_KINDS.find(k => k.id === id) || FEE_KINDS[FEE_KINDS.length - 1];
const CYCLES = { month: 'Hằng tháng', term: 'Mỗi học kỳ', year: 'Mỗi năm học', once: 'Một lần' };
const KID_E = ['👧', '👦', '🧒', '👶', '🎒', '⭐', '🌸', '🚀'];

/* ---------------- DỮ LIỆU ---------------- */
const DATA_V = 2; // v1: chưa có con cái / học phí. v2: thêm kids, fees
function defaultData() {
  return {
    v: DATA_V,
    books: [{ id: 'gia-dinh', name: 'Sổ Gia Đình' }, { id: 'ca-nhan', name: 'Sổ Cá Nhân' }],
    members: [], wallets: [], tx: [], reminders: [], projects: [], kids: [], fees: [],
    limits: { 'gia-dinh': 20000000, 'ca-nhan': 5000000 },
    settings: { asked: false, hide: false, book: 'gia-dinh' },
  };
}
/* Nâng phiên bản dữ liệu: chỉ thêm phần mới, không bỏ phần cũ */
function migrate(d) {
  const from = +d.v || 1;
  if (from < 2) { d.kids = Array.isArray(d.kids) ? d.kids : []; d.fees = Array.isArray(d.fees) ? d.fees : []; }
  if (from < DATA_V) d.v = DATA_V;
  return d;
}
let S, RAW = null;
try { RAW = localStorage.getItem(KEY); S = JSON.parse(RAW); } catch (e) { S = null; }
if (!S || !Array.isArray(S.tx)) S = defaultData();
else if ((+S.v || 1) < DATA_V) {
  // giữ một bản trước khi nâng cấp, phòng khi cần lấy lại
  try { localStorage.setItem(`${KEY}-truoc-nang-cap-v${+S.v || 1}`, RAW); } catch (e) {}
  migrate(S);
  ensure(); save();
}
ensure();

function ensure() {
  for (const k of ['books', 'members', 'wallets', 'tx', 'reminders', 'projects', 'kids', 'fees']) if (!Array.isArray(S[k])) S[k] = [];
  if ((+S.v || 1) < DATA_V) migrate(S);
  if (!S.books.length) S.books = defaultData().books;
  S.limits = S.limits || {};
  S.settings = Object.assign({ asked: false, hide: false, book: S.books[0].id }, S.settings || {});
  if (!S.books.some(b => b.id === S.settings.book)) S.settings.book = S.books[0].id;
  for (const b of S.books) {
    if (!S.members.some(m => m.bookId === b.id)) S.members.push({ id: uid(), bookId: b.id, name: 'Mình', color: '#60a5fa' });
    if (!S.wallets.some(w => w.bookId === b.id)) S.wallets.push({ id: uid(), bookId: b.id, name: 'Tiền mặt', type: 'cash', num: '', initial: 0 });
    if (S.limits[b.id] == null) S.limits[b.id] = 0;
  }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Không lưu được dữ liệu trên máy. Hãy Xuất file sao lưu ngay.'); }
}

const ui = { view: 'overview', month: monthOf(todayStr()), member: 'all', txType: 'all', wallet: 'all', search: '', fab: false, cmpN: 6, bigP: 'm', bigN: 5, feeKid: 'all', feeP: 'm' };

/* ---------------- TRUY VẤN ---------------- */
const book = () => S.settings.book;
const bookName = () => (S.books.find(b => b.id === book()) || {}).name || '';
const members = () => S.members.filter(m => m.bookId === book());
const member = id => S.members.find(m => m.id === id);
const wallets = () => S.wallets.filter(w => w.bookId === book());
const wallet = id => S.wallets.find(w => w.id === id);
const txAll = () => S.tx.filter(t => t.bookId === book());
const txB = () => txAll().filter(t => ui.member === 'all' || t.memberId === ui.member);
const txMonth = ym => txB().filter(t => monthOf(t.date) === ym);
const sum = (arr, type) => arr.reduce((a, t) => a + (t.type === type ? t.amount : 0), 0);
const sortTx = arr => arr.slice().sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')));
const walletBal = w => w.initial + S.tx.filter(t => t.walletId === w.id).reduce((a, t) => a + (t.type === 'in' ? t.amount : -t.amount), 0);
const totalBal = () => wallets().reduce((a, w) => a + walletBal(w), 0);
const reminders = () => S.reminders.filter(r => r.bookId === book() && !r.done);
const projects = () => S.projects.filter(p => p.bookId === book());
const projSpent = p => S.tx.filter(t => t.projectId === p.id && t.type === 'out').reduce((a, t) => a + t.amount, 0);
const limit = () => S.limits[book()] || 0;

/* ---- Con cái & học phí ---- */
const kids = () => S.kids.filter(k => k.bookId === book());
const kid = id => S.kids.find(k => k.id === id);
const kidName = id => (kid(id) || {}).name || 'Bé đã xoá';
const kidE = id => (kid(id) || {}).e || '🧒';
const feesB = () => S.fees.filter(f => f.bookId === book());
const feesOpen = () => feesB().filter(f => !f.paid);
const feeLabel = f => f.cycle === 'month' ? `${f.title} T${+f.due.slice(5, 7)}/${f.due.slice(0, 4)}` : f.title;
function feeStatus(f) {
  if (f.paid) return { k: 'paid', cls: 'green', txt: `Đã đóng${f.paidDate ? ' ' + dm(f.paidDate) : ''}`, d: 99 };
  const d = diffDays(f.due, todayStr());
  if (d < 0) return { k: 'over', cls: 'red', txt: `Quá hạn ${-d} ngày`, d };
  if (d === 0) return { k: 'soon', cls: 'red', txt: 'Đến hạn hôm nay', d };
  if (d <= 7) return { k: 'soon', cls: 'yellow', txt: `Sắp đến hạn • còn ${d} ngày`, d };
  return { k: 'todo', cls: 'blue', txt: `Chưa đóng • còn ${d} ngày`, d };
}
/* Kỳ kế tiếp của khoản định kỳ */
function feeNext(f) {
  if (f.cycle === 'month') return { due: addMonths(f.due, 1), title: f.title };
  if (f.cycle === 'year') return { due: addMonths(f.due, 12), title: f.title };
  if (f.cycle === 'term') {
    if (/k[ỳì]\s*1\b/i.test(f.title)) return { due: addMonths(f.due, 5), title: f.title.replace(/(k[ỳì]\s*)1\b/i, (m, a) => a + '2') };
    if (/k[ỳì]\s*2\b/i.test(f.title)) return { due: addMonths(f.due, 7), title: f.title.replace(/(k[ỳì]\s*)2\b/i, (m, a) => a + '1') };
    return { due: addMonths(f.due, 6), title: f.title };
  }
  return null;
}
/* Khoản phí trong kỳ xem: 'm' tháng đang chọn (kèm khoản cũ chưa đóng / vừa đóng tháng này), 'y' năm học, 'all' */
function feesIn(p, kidId = 'all') {
  let fs = feesB();
  if (kidId !== 'all') fs = fs.filter(f => f.kidId === kidId);
  if (p === 'm') {
    const ym = ui.month, cur = monthOf(todayStr()), start = ym + '-01';
    return fs.filter(f => monthOf(f.due) === ym || (f.due < start && ((!f.paid && ym === cur) || (f.paid && f.paidDate && monthOf(f.paidDate) === ym))));
  }
  if (p === 'y') { const ms = new Set(schoolYear(ui.month).months); return fs.filter(f => ms.has(monthOf(f.due))); }
  return fs;
}
const feeSort = (a, b) => (a.paid - b.paid) || (a.paid ? b.due.localeCompare(a.due) : a.due.localeCompare(b.due));
function feeTotals(fs) { const need = fs.reduce((a, f) => a + (f.paid ? (f.paidAmount || f.amount) : f.amount), 0), paid = fs.filter(f => f.paid).reduce((a, f) => a + (f.paidAmount || f.amount), 0); return { need, paid, left: need - paid }; }
/* Nhắc chung: hoá đơn ở Lịch Nhắc + học phí chưa đóng */
function dueItems() {
  const a = reminders().map(r => ({ k: 'rem', id: r.id, title: r.title, due: r.due, amount: r.amount, e: r.amount ? cat(r.catId).e : '📝' }));
  const b = feesOpen().map(f => ({ k: 'fee', id: f.id, title: `${feeLabel(f)} • ${kidName(f.kidId)}`, due: f.due, amount: f.amount, e: feeKind(f.kind).e }));
  return a.concat(b).sort((x, y) => x.due.localeCompare(y.due));
}
/* Giáo dục: khoản chi danh mục Giáo dục, tách theo bé (kidId) */
const eduTx = arr => arr.filter(t => t.type === 'out' && t.catId === EDU);

function relDate(t) {
  const d = diffDays(todayStr(), t.date);
  const day = d === 0 ? 'Hôm nay' : d === 1 ? 'Hôm qua' : `${t.date.slice(8, 10)}/${t.date.slice(5, 7)}`;
  return t.time ? `${day}, ${t.time}` : day;
}
function dueInfo(r) {
  const d = diffDays(r.due, todayStr());
  if (d < 0) return { cls: 'red', txt: `Quá hạn ${-d} ngày`, d };
  if (d === 0) return { cls: 'red', txt: 'Đến hạn hôm nay', d };
  if (d <= 3) return { cls: 'yellow', txt: `Còn ${d} ngày`, d };
  return { cls: 'blue', txt: `Còn ${d} ngày`, d };
}
function nextDue(r) {
  const d = parseD(r.due);
  if (r.freq === 'weekly') d.setDate(d.getDate() + 7);
  else if (r.freq === 'yearly') d.setFullYear(d.getFullYear() + 1);
  else { const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + 1); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
  return ymd(d);
}

/* Điểm kỷ luật: ghi chép đều tay + chuỗi ngày liên tục + giữ hạn mức */
function discipline() {
  const days = new Set(txAll().map(t => t.date));
  const today = todayStr();
  let start = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(start)) { streak++; start = addDays(start, -1); }
  let logged30 = 0;
  for (let i = 0; i < 30; i++) if (days.has(addDays(today, -i))) logged30++;
  const ym = monthOf(today);
  const spent = sum(txAll().filter(t => monthOf(t.date) === ym), 'out');
  const lim = limit();
  const budgetOk = !lim ? 0.5 : spent <= lim ? 1 : clamp(1 - (spent - lim) / lim, 0, 1);
  const score = Math.round(40 * logged30 / 30 + 35 * Math.min(streak, 14) / 14 + 25 * budgetOk);
  const ranks = [[0, 'Sắt'], [40, 'Đồng'], [60, 'Bạc'], [78, 'Vàng'], [92, 'Kim Cương']];
  const rank = ranks.filter(r => score >= r[0]).pop()[1];
  const titles = [
    { n: 'Khởi đầu', d: 'Ghi khoản đầu tiên', ok: days.size >= 1 },
    { n: 'Chăm chỉ', d: 'Ghi chép 7 ngày liên tục', ok: streak >= 7 },
    { n: 'Bền bỉ', d: 'Ghi chép 30 ngày liên tục', ok: streak >= 30 },
    { n: 'Giữ ví', d: 'Tháng này chi trong hạn mức (đã đặt hạn mức)', ok: lim > 0 && spent <= lim && days.size > 0 },
  ];
  return { score, rank, streak, titles, got: titles.filter(t => t.ok).length };
}

/* ---------------- TOP BAR ---------------- */
const VIEW_NAMES = { overview: 'Tổng quan', thuchi: 'Thu Chi', lichnhac: 'Lịch Nhắc', thongke: 'Thống kê', duan: 'Dự án', hocphi: 'Học phí' };
function monthOptions() {
  const now = monthOf(todayStr());
  const set = new Set();
  for (let i = -2; i <= 23; i++) set.add(shiftMonth(now, -i));
  S.tx.forEach(t => set.add(monthOf(t.date)));
  set.add(ui.month);
  return [...set].sort().reverse().map(m => `<option value="${m}" ${m === ui.month ? 'selected' : ''}>${monthLabel(m)}</option>`).join('');
}
function bellCount() { return dueItems().filter(r => dueInfo(r).d <= 3).length; }
function renderTop() {
  const tb = $('#topbar');
  if (ui.view === 'thongke') { tb.hidden = true; return; }
  tb.hidden = false;
  const bc = bellCount();
  tb.innerHTML = `
    <div class="logo"><svg viewBox="0 0 48 48"><use href="#star"/></svg></div>
    <div class="hello">Chào Sếp</div>
    <label class="pill" title="Chọn sổ"><span class="dot"></span>
      <select id="bookSel" aria-label="Chọn sổ">${S.books.map(b => `<option value="${b.id}" ${b.id === book() ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>
      <svg class="chev" viewBox="0 0 24 24">${IC.chev}</svg></label>
    <button class="pill active" data-a="go" data-v="overview"><span class="dot"></span>${VIEW_NAMES[ui.view]}</button>
    <div class="spacer"></div>
    <label class="pill" title="Chọn tháng">${icon('cal')}
      <select id="monthSel" aria-label="Chọn tháng">${monthOptions()}</select>
      <svg class="chev" viewBox="0 0 24 24">${IC.chev}</svg></label>
    <button class="icon-btn" data-a="go" data-v="lichnhac" title="Nhắc việc sắp đến hạn">${icon('bell')}${bc ? `<span class="badge">${bc}</span>` : ''}</button>
    <button class="icon-btn" data-a="settings" title="Cài đặt, sao lưu">${icon('gear')}</button>`;
}
function memberBar() {
  const ms = members();
  if (ms.length < 2) return '';
  return `<div class="member-bar"><span class="chip-label">Lọc theo người:</span>
    <button class="chip ${ui.member === 'all' ? 'on' : ''}" data-a="mf" data-v="all">Cả nhà</button>
    ${ms.map(m => `<button class="chip ${ui.member === m.id ? 'on' : ''}" data-a="mf" data-v="${m.id}"><span class="mdot" style="background:${m.color}"></span>${esc(m.name)}</button>`).join('')}</div>`;
}

/* ---------------- SPARKLINE ---------------- */
function sparkline(ym, type, color) {
  const dim = daysInMonth(ym);
  const arr = new Array(dim).fill(0);
  txMonth(ym).forEach(t => { if (t.type === type) arr[+t.date.slice(8, 10) - 1] += t.amount; });
  let acc = 0; const cum = arr.map(v => (acc += v));
  const W = 300, H = 46, max = Math.max(...cum, 1), N = 7;
  // lấy 7 mốc trong tháng cho đường mềm
  const pts = [...Array(N)].map((_, k) => { const i = Math.round(k / (N - 1) * (dim - 1)), v = cum[i];
    return [k / (N - 1) * W, acc ? H - 6 - (v / max) * (H - 12) : H / 2 + Math.sin(k / (N - 1) * Math.PI * 2) * 6]; });
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2;
    d += ` C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
  }
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".85"/></svg>`;
}

/* ---------------- MÀN TỔNG QUAN ---------------- */
function txRow(t, actions = false) {
  const c = cat(t.catId), w = wallet(t.walletId), m = member(t.memberId);
  const title = t.note || c.name;
  return `<div class="txrow" ${actions ? '' : `data-a="edit-tx" data-id="${t.id}" role="button" tabindex="0"`}>
    <div class="tx-ic">${c.e}</div>
    <div class="tx-main"><div class="tx-t">${esc(title)}</div>
      <div class="tx-s">${t.note ? `${esc(c.name)} • ` : ''}${esc(w ? w.name : 'Ví đã xoá')} • ${relDate(t)}${m && members().length > 1 ? ` • <span class="mdot" style="background:${m.color}"></span>${esc(m.name)}` : ''}</div></div>
    <div class="tx-a ${t.type === 'in' ? 'green' : ''}">${money(t.amount, t.type === 'in' ? '+' : '-')}</div>
    ${actions ? `<div class="tx-actions"><button data-a="edit-tx" data-id="${t.id}" title="Sửa">${icon('edit')}</button><button data-a="del-tx" data-id="${t.id}" title="Xoá">${icon('trash')}</button></div>` : ''}
  </div>`;
}

function viewOverview() {
  const ym = ui.month, mt = txMonth(ym);
  const tin = sum(mt, 'in'), tout = sum(mt, 'out');
  const nin = mt.filter(t => t.type === 'in').length, nout = mt.filter(t => t.type === 'out').length;
  const ws = wallets(), bal = totalBal(), hide = S.settings.hide;
  const dsc = discipline();
  const lim = limit();
  const fixed = mt.filter(t => t.type === 'out' && t.fixed).reduce((a, t) => a + t.amount, 0);
  const flex = tout - fixed;
  const pct = lim ? Math.round(tout / lim * 100) : 0;
  const recent = sortTx(txB()).slice(0, 3);
  const rems = dueItems();
  const soon = rems.filter(r => { const d = dueInfo(r).d; return d >= 0 && d <= 7; });
  const bills = rems.filter(r => r.amount > 0 && dueInfo(r).d <= 7);

  return `${memberBar()}<div class="grid2">
  <div class="col">
    <section class="card balance">
      <div class="bal-label">TỔNG SỐ DƯ THỰC TẾ <button data-a="toggle-hide" title="Ẩn/hiện số dư">${icon(hide ? 'eyeoff' : 'eye')}</button>
        <span class="rank-badge">${icon('sparkle')} Kỷ Luật ${dsc.rank}</span></div>
      <div class="bal-amount mono ${bal < 0 ? 'red' : ''}">${hide ? '••••••' : money(bal, bal < 0 ? '-' : '')}</div>
      <button class="bal-sub" data-a="wallets">${ws.length} tài khoản / ví đang quản lý ›</button>
      <div class="bal-actions">
        <button class="btn-ghost" data-a="add-tx" data-type="out">${icon('receipt')} Ghi khoản chi</button>
        <button class="mic-big" data-a="add-tx" title="Thêm nhanh">${icon('plus', '')}</button>
        <button class="btn-ghost" data-a="settings">${icon('cloud')} Sao lưu</button>
      </div>
    </section>

    <div class="row2">
      <section class="card stat">
        <div class="stat-h">Tổng Thu <span class="stat-ic in">${icon('down')}</span></div>
        <div class="stat-v mono green">${money(tin, '+')}</div>
        <div class="stat-n">${nin} khoản thu</div>
        ${sparkline(ym, 'in', '#34d399')}
      </section>
      <section class="card stat">
        <div class="stat-h">Tổng Chi <span class="stat-ic out">${icon('up')}</span></div>
        <div class="stat-v mono red">${money(tout, tout ? '-' : '')}</div>
        <div class="stat-n">${nout} khoản chi</div>
        ${sparkline(ym, 'out', '#fb7185')}
      </section>
    </div>

    <section class="card">
      <div class="limit-h"><span class="${pct > 100 ? 'red' : 'pct'}">${icon('bolt')}</span>
        <b>Hạn mức tháng:</b>
        ${lim ? `<span class="pct ${pct > 100 ? 'red' : ''}">${pct}%</span>
        <span class="muted">(${tout > lim ? 'Vượt' : 'Còn'} <span class="mono" style="color:#fff">${money(Math.abs(lim - tout))}</span>)</span>` : '<span class="muted">chưa đặt</span>'}
        <button class="btn-sm" style="margin-left:auto" data-a="limit">Đổi ${icon('swap')}</button></div>
      <div class="bar"><i style="width:${clamp(pct, 0, 100)}%"></i></div>
      <div class="limit-f"><span><span class="blue">Cố định: ${money(fixed)}</span> <span class="muted">•</span> <span style="color:#f9a8d4">Linh hoạt: ${money(flex)}</span></span>
        <span class="muted" style="color:#c9d1e3">Hạn mức: ${money(lim)}</span></div>
    </section>

    <section class="card">
      <div class="card-h"><span class="card-t">Ví &amp; thẻ liên kết</span><span class="card-sub">Cuộn ngang ↔</span>
        <button class="link" data-a="wallets">Quản lý ↗</button></div>
      <div class="hscroll">
        <button class="wcard all" data-a="wallet-filter" data-id="all"><span class="wico">${icon('wallet')}</span><span class="wdot"></span>
          <span class="wall-t">Tất cả ví</span><span class="wall-s">${ws.length} tài khoản</span></button>
        ${ws.map(w => `<button class="wcard ${w.type}" data-a="wallet-filter" data-id="${w.id}">
          <span class="wname">${esc(w.name)}</span>${w.type === 'bank' ? '<span class="wtag">NAPAS</span>' : w.type === 'ewallet' ? '<span class="wtag">VÍ</span>' : ''}
          <span class="wnum">•••• ${esc(w.num || '••••')}</span>
          <span class="wbal">Số dư <b>${hide ? '••••' : money(walletBal(w), walletBal(w) < 0 ? '-' : '')}</b></span></button>`).join('')}
        <button class="wcard add" data-a="wallet-add">+ Thêm ví</button>
      </div>
    </section>
  </div>

  <div class="col">
    <section class="card">
      <div class="card-h"><span class="bullet" style="background:#f472b6"></span><span class="card-t">Ghi chép gần đây</span>
        <button class="link" data-a="go" data-v="thuchi">Xem tất cả ›</button></div>
      ${recent.length ? recent.map(t => txRow(t)).join('') : `<div class="empty">Chưa có ghi chép nào. Bấm nút tròn giữa thanh dưới để thêm.</div>`}
    </section>

    <section class="card">
      <div class="card-h"><span class="bullet" style="background:#1e3a8a"></span><span class="card-t">Việc sắp đến giờ</span><span class="count">${soon.length}</span>
        <button class="link" data-a="go" data-v="lichnhac">Xem tất cả ›</button></div>
      ${soon.slice(0, 3).map(r => { const di = dueInfo(r); return `<div class="lrow"><span>${r.e}</span>
        <span class="grow"><b>${esc(r.title)}</b> <span class="muted">• ${r.due.slice(8, 10)}/${r.due.slice(5, 7)}</span></span><span class="tag ${di.cls}">${di.txt}</span></div>`; }).join('') || `<div class="empty">Không có việc nào trong 7 ngày tới.</div>`}
    </section>

    <section class="card">
      <div class="card-h"><span class="bullet" style="background:#818cf8"></span><span class="card-t">Chi phí cố định &amp; hóa đơn</span>
        <button class="link" data-a="go" data-v="lichnhac">Quản lý ↗</button></div>
      ${bills.length ? (() => { const r = bills[0], di = dueInfo(r); return `<div class="bill"><span class="bill-ic">${icon('bell')}</span>
        <div class="bill-main"><div class="bill-t">${r.k === 'fee' ? r.e + ' ' : ''}${esc(r.title)} <span class="mono">${money(r.amount)}</span></div>
          <div class="tags"><span class="tag ${di.d < 0 ? '' : di.cls}">${di.txt}</span>${r.k === 'fee' ? '<span class="tag blue">Học phí</span>' : ''}${bills.length > 1 ? `<span class="tag">+${bills.length - 1} khoản khác</span>` : ''}</div></div>
        <button class="btn-blue" data-a="${r.k === 'fee' ? 'fee-pay' : 'rem-pay'}" data-id="${r.id}">${icon('check', '')} ${r.k === 'fee' ? 'Ghi đã đóng' : 'Ghi chi ngay'}</button></div>`; })()
        : `<div class="empty">Không có hoá đơn nào đến hạn trong 7 ngày tới. ${rems.some(r => r.amount) ? '' : 'Thêm tiền nhà, điện, nước ở Lịch Nhắc.'}</div>`}
    </section>

    ${feeCard()}

    <section class="card">
      <div class="card-h" style="margin-bottom:18px"><span class="disc-ic">${icon('shield')}</span>
        <div><div class="card-t">Thứ hạng kỷ luật</div><div class="card-sub">Kỷ Luật Hạng ${dsc.rank} • ${dsc.score}/100</div></div>
        <button class="btn-sm" style="margin-left:auto" data-a="titles">Xem danh hiệu ↗</button></div>
      <div class="bar thin blue"><i style="width:${dsc.score}%"></i></div>
      <div class="disc-f"><span><span class="yellow">${icon('flame')}</span>${dsc.streak} ngày ghi chép liên tục</span><button class="blue" data-a="titles">${dsc.got}/${dsc.titles.length} danh hiệu</button></div>
    </section>

    <section class="card">${projectsBlock(2)}</section>
  </div></div>`;
}

/* ---------------- HỌC PHÍ CON CÁI ---------------- */
function feeCard() {
  const ks = kids();
  const head = `<div class="card-h"><span class="bullet" style="background:#f9a8d4"></span><span class="card-t">Học phí con cái</span>
      <button class="link" data-a="go" data-v="hocphi">${ks.length ? 'Xem chi tiết ›' : 'Mở ›'}</button></div>`;
  if (!ks.length) return `<section class="card fee-card">${head}<div class="empty">Chưa có hồ sơ bé nào. Thêm bé rồi ghi các khoản học phí, bán trú, xe đưa đón... để app nhắc khi gần hạn.</div>
    <div class="btns" style="margin-top:10px"><button class="btn-sm" data-a="kid-add">+ Thêm bé</button></div></section>`;
  const fs = feesIn('m'), T = feeTotals(fs), pc = T.need ? Math.round(T.paid / T.need * 100) : 0;
  const nx = feesOpen().sort(feeSort)[0];
  const byKid = ks.map(k => ({ k, left: feeTotals(fs.filter(f => f.kidId === k.id)).left }));
  return `<section class="card fee-card">${head}
    <button class="fee-kpi" data-a="go" data-v="hocphi" title="Mở màn Học phí">
      <span><small>Cần đóng ${'T' + +ui.month.slice(5)}</small><b class="mono">${money(T.need)}</b></span>
      <span><small>Đã đóng</small><b class="mono green">${money(T.paid)}</b></span>
      <span><small>Còn lại</small><b class="mono ${T.left ? 'red' : 'blue'}">${money(T.left)}</b></span></button>
    <div class="bar thin blue"><i style="width:${pc}%"></i></div>
    ${nx ? (() => { const st = feeStatus(nx); return `<div class="bill"><span class="bill-ic" style="font-size:21px">${feeKind(nx.kind).e}</span>
      <div class="bill-main"><div class="bill-t">${esc(feeLabel(nx))} <span class="mono">${money(nx.amount)}</span></div>
        <div class="tags"><span class="tag ${st.cls}">${st.txt}</span><span class="tag">${kidE(nx.kidId)} ${esc(kidName(nx.kidId))} • hạn ${dm(nx.due)}</span></div></div>
      <button class="btn-blue" data-a="fee-pay" data-id="${nx.id}">${icon('check', '')} Ghi đã đóng</button></div>`; })()
      : `<div class="empty">Không còn khoản nào chưa đóng. <button class="link" style="margin:0" data-a="fee-add">+ Thêm khoản phí</button></div>`}
    <div class="kid-dots">${byKid.map(x => `<span><i style="background:${x.k.color}"></i>${x.k.e} ${esc(x.k.name)}: <b class="mono ${x.left ? 'red' : 'green'}">${x.left ? 'còn ' + moneyTxt(x.left) : 'đủ'}</b></span>`).join('')}</div>
  </section>`;
}
function feeRow(f, showKid = true) {
  const st = feeStatus(f), k = feeKind(f.kind);
  return `<div class="bill fee ${st.k}"><span class="bill-ic" style="font-size:21px">${k.e}</span>
    <div class="bill-main"><div class="bill-t">${esc(feeLabel(f))} <span class="mono">${money(f.paid ? (f.paidAmount || f.amount) : f.amount)}</span></div>
      <div class="tags"><span class="tag ${st.cls}">${st.txt}</span>${showKid ? `<span class="tag" style="border-color:${(kid(f.kidId) || {}).color || ''}">${kidE(f.kidId)} ${esc(kidName(f.kidId))}</span>` : ''}<span class="tag">${CYCLES[f.cycle] || ''} • hạn ${dmy(f.due)}</span></div>
      ${f.note ? `<div class="fee-note">${esc(f.note)}</div>` : ''}</div>
    <div class="tx-actions"><button data-a="fee-edit" data-id="${f.id}" title="Sửa">${icon('edit')}</button><button data-a="fee-del" data-id="${f.id}" title="Xoá">${icon('trash')}</button></div>
    ${f.paid ? '' : `<button class="btn-blue" data-a="fee-pay" data-id="${f.id}">${icon('check', '')} Ghi đã đóng</button>`}</div>`;
}
function viewHocPhi() {
  const ks = kids();
  if (ui.feeKid !== 'all' && !kid(ui.feeKid)) ui.feeKid = 'all';
  const fs = feesIn(ui.feeP, ui.feeKid).sort(feeSort), T = feeTotals(fs);
  const sy = schoolYear(ui.month);
  const pLabel = ui.feeP === 'm' ? monthLabel(ui.month) : ui.feeP === 'y' ? `Năm học ${sy.label}` : 'Tất cả các kỳ';
  const nOver = fs.filter(f => feeStatus(f).k === 'over').length;
  const groups = ui.feeKid === 'all' ? ks.map(k => ({ k, list: fs.filter(f => f.kidId === k.id) })).concat([{ k: null, list: fs.filter(f => !kid(f.kidId)) }]).filter(g => g.k || g.list.length) : [{ k: kid(ui.feeKid), list: fs }];
  return `<div class="page-h"><button class="back" data-a="go" data-v="overview" title="Về Tổng quan">${icon('back', '')}</button>
    <div><div class="page-k">${esc(bookName())} • ${pLabel}</div><div class="page-t">Học phí con cái</div></div>
    <div class="page-actions"><button class="btn-dark" data-a="kid-add">${icon('plus', 'blue')} Thêm bé</button>
      <button class="btn-blue" data-a="fee-add">${icon('plus', '')} Khoản phí</button></div></div>
  <div class="kids">
    <button class="kidc all ${ui.feeKid === 'all' ? 'on' : ''}" data-a="fee-kid" data-v="all"><span class="kav">👨‍👩‍👧</span><span class="kn">Tất cả</span><span class="ks">${ks.length} bé</span></button>
    ${ks.map(k => { const left = feeTotals(feesIn(ui.feeP, k.id)).left; return `<div class="kidc ${ui.feeKid === k.id ? 'on' : ''}" data-a="fee-kid" data-v="${k.id}" role="button" tabindex="0" style="--kc:${k.color}">
      <span class="kav">${k.e}</span><span class="kn">${esc(k.name)}</span>
      <span class="ks">${[k.grade, k.birth ? 'SN ' + k.birth : ''].filter(Boolean).map(esc).join(' • ') || '&nbsp;'}</span>
      <span class="ks">${esc(k.school || '')}</span>
      <span class="kleft ${left ? 'red' : 'green'}">${left ? 'Còn ' + moneyTxt(left) : 'Đã đủ'}</span>
      <button class="kedit" data-a="kid-edit" data-id="${k.id}" title="Sửa hồ sơ bé">${icon('edit')}</button></div>`; }).join('')}
    <button class="kidc add" data-a="kid-add">+ Thêm bé</button>
  </div>
  <div class="filters">
    <div class="seg">${[['m', 'Tháng'], ['y', 'Năm học'], ['all', 'Tất cả']].map(([v, l]) => `<button class="${ui.feeP === v ? 'on' : ''}" data-a="fee-p" data-v="${v}">${l}</button>`).join('')}</div>
    <span class="muted" style="font-size:13.5px">${ui.feeP === 'm' ? 'Đổi tháng ở ô chọn tháng góc trên' : ui.feeP === 'y' ? `T9/${sy.s} – T8/${sy.s + 1}` : ''}</span>
  </div>
  <div class="sum3">
    <div class="card"><small>Cần đóng</small><b>${money(T.need)}</b></div>
    <div class="card"><small>Đã đóng</small><b class="green">${money(T.paid)}</b></div>
    <div class="card"><small>Còn lại${nOver ? ` • <span class="red">${nOver} quá hạn</span>` : ''}</small><b class="${T.left ? 'red' : 'blue'}">${money(T.left)}</b></div>
  </div>
  ${!ks.length ? `<div class="card empty" style="text-align:center;padding:40px">Chưa có hồ sơ bé nào.<br>Thêm bé (tên, lớp, trường), rồi thêm các khoản: học phí, bán trú, xe đưa đón, học thêm...<br><br><button class="btn-blue" data-a="kid-add">${icon('plus', '')} Thêm bé đầu tiên</button></div>`
    : groups.map(g => `<div class="rem-sec"><span class="bullet" style="background:${g.k ? g.k.color : '#94a3b8'}"></span>${g.k ? `${g.k.e} ${esc(g.k.name)}${g.k.grade ? ` <span class="muted" style="text-transform:none;font-weight:600">• ${esc(g.k.grade)}${g.k.school ? ' • ' + esc(g.k.school) : ''}</span>` : ''}` : 'Chưa gắn bé'} <span class="count">${g.list.length}</span>
        ${g.k ? `<button class="link" style="font-size:13.5px;text-transform:none;letter-spacing:0" data-a="fee-add" data-kid="${g.k.id}">+ Thêm khoản</button>` : ''}</div>
      ${g.list.map(f => feeRow(f, false)).join('') || `<div class="empty" style="padding:4px 6px">Không có khoản nào trong ${ui.feeP === 'm' ? monthLabel(ui.month).toLowerCase() : ui.feeP === 'y' ? 'năm học này' : 'sổ'}.</div>`}`).join('')}
  <p class="muted" style="font-size:13.5px;margin-top:22px">Bấm <b>Ghi đã đóng</b> → app ghi khoản chi danh mục <b>Giáo dục</b> vào Thu Chi (đúng ví, đúng người đóng), đánh dấu kỳ này đã đóng, và tự tạo kỳ sau với khoản định kỳ. Khoản gần hạn hiện ở Tổng quan và Lịch Nhắc.</p>`;
}

function projectsBlock(max) {
  const ps = projects();
  const list = max ? ps.slice(0, max) : ps;
  return `<div class="card-h" style="margin-bottom:18px"><span class="proj-ic">${icon('building')}</span>
      <div><div class="card-t">Kế hoạch &amp; dự án</div><div class="card-sub">Theo dõi chi tiêu riêng theo mục tiêu</div></div>
      <button class="btn-sm" style="margin-left:auto" data-a="proj-add">+ Dự án mới</button></div>
    ${list.map(p => {
      const sp = projSpent(p), n = S.tx.filter(t => t.projectId === p.id && t.type === 'out').length, pc = p.budget ? Math.round(sp / p.budget * 100) : 0;
      return `<button class="proj" data-a="proj-edit" data-id="${p.id}">
        <div class="proj-top"><span class="pi">${icon('building')}</span>
          <div style="min-width:0;flex:1"><div class="proj-n">${esc(p.name)}</div><div class="proj-d">${n} khoản chi${p.desc ? ' • ' + esc(p.desc) : ''}</div></div>
          <div class="proj-r"><div class="mono">${money(sp)}</div><div class="mono ${pc > 100 ? 'red' : ''}" style="color:${pc > 100 ? '' : '#f472b6'};font-size:13.5px">${pc}% ngân sách</div></div></div>
        <div class="bar thin ${pc > 100 ? '' : 'blue'}"><i style="width:${clamp(pc, 0, 100)}%"></i></div>
        <div class="proj-f"><span>Ngân sách: <b class="mono" style="color:#e2e8f0">${money(p.budget)}</b></span>
          <span>${p.budget - sp < 0 ? 'Vượt' : 'Còn lại'}: <b class="mono ${p.budget - sp < 0 ? 'red' : 'green'}">${money(p.budget - sp)}</b></span></div></button>`;
    }).join('') || `<div class="empty">Chưa có dự án. Ví dụ: Xây nhà, Du lịch Tết, Mua xe.</div>`}
    ${max && ps.length > max ? `<button class="link" style="display:block;margin-top:12px" data-a="go" data-v="duan">Xem tất cả ${ps.length} dự án ›</button>` : ''}`;
}

/* ---------------- MÀN THU CHI ---------------- */
function viewThuChi() {
  const ym = ui.month;
  let list = txMonth(ym);
  const tin = sum(list, 'in'), tout = sum(list, 'out');
  if (ui.txType !== 'all') list = list.filter(t => t.type === ui.txType);
  if (ui.wallet !== 'all') list = list.filter(t => t.walletId === ui.wallet);
  if (ui.search) { const q = ui.search.toLowerCase(); list = list.filter(t => (t.note + ' ' + cat(t.catId).name).toLowerCase().includes(q)); }
  list = sortTx(list);
  const groups = {};
  list.forEach(t => (groups[t.date] = groups[t.date] || []).push(t));
  return `${memberBar()}
  <div class="page-h"><div><div class="page-k">${monthLabel(ym)} • ${esc(bookName())}</div><div class="page-t">Thu Chi</div></div>
    <div class="page-actions"><button class="btn-dark" data-a="add-tx" data-type="in">${icon('down', 'green')} Khoản thu</button>
    <button class="btn-blue" data-a="add-tx" data-type="out">${icon('plus', '')} Khoản chi</button></div></div>
  <div class="sum3">
    <div class="card"><small>Tổng thu</small><b class="green">${money(tin, '+')}</b></div>
    <div class="card"><small>Tổng chi</small><b class="red">${money(tout, '-')}</b></div>
    <div class="card"><small>Còn lại</small><b class="${tin - tout < 0 ? 'red' : 'blue'}">${money(tin - tout, tin - tout < 0 ? '-' : '')}</b></div>
  </div>
  <div class="filters">
    <div class="seg">${[['all', 'Tất cả'], ['out', 'Chi'], ['in', 'Thu']].map(([v, l]) => `<button class="${ui.txType === v ? 'on' : ''}" data-a="txtype" data-v="${v}">${l}</button>`).join('')}</div>
    <select class="field" id="walletSel"><option value="all">Mọi ví</option>${wallets().map(w => `<option value="${w.id}" ${ui.wallet === w.id ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select>
    <input class="field" id="searchIn" placeholder="Tìm ghi chú..." value="${esc(ui.search)}" style="flex:1;min-width:160px">
  </div>
  ${Object.keys(groups).map(d => {
    const g = groups[d], o = sum(g, 'out'), i = sum(g, 'in');
    const dd = parseD(d);
    return `<div class="day-h"><span>${diffDays(todayStr(), d) === 0 ? 'Hôm nay' : diffDays(todayStr(), d) === 1 ? 'Hôm qua' : WD[dd.getDay()]} • ${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}</span>
      <span class="mono">${i ? `<span class="green">+${fmt(i)}</span> ` : ''}${o ? `<span class="red">-${fmt(o)}</span>` : ''}</span></div>${g.map(t => txRow(t, true)).join('')}`;
  }).join('') || `<div class="card empty" style="text-align:center;padding:40px">Chưa có khoản nào trong ${monthLabel(ym).toLowerCase()}.<br><br><button class="btn-blue" data-a="add-tx">${icon('plus', '')} Thêm khoản đầu tiên</button></div>`}`;
}

/* ---------------- MÀN LỊCH NHẮC ---------------- */
function remRow(r) {
  const di = dueInfo(r);
  return `<div class="bill"><span class="bill-ic" style="font-size:21px">${r.amount ? cat(r.catId).e : '📝'}</span>
    <div class="bill-main"><div class="bill-t">${esc(r.title)} ${r.amount ? `<span class="mono">${money(r.amount)}</span>` : ''}</div>
      <div class="tags"><span class="tag ${di.cls}">${di.txt}</span><span class="tag">${FREQ[r.freq] || ''} • ${r.due.slice(8, 10)}/${r.due.slice(5, 7)}/${r.due.slice(0, 4)}</span></div></div>
    <div class="tx-actions"><button data-a="rem-edit" data-id="${r.id}" title="Sửa">${icon('edit')}</button><button data-a="rem-del" data-id="${r.id}" title="Xoá">${icon('trash')}</button></div>
    <button class="btn-blue" data-a="rem-pay" data-id="${r.id}">${icon('check', '')} ${r.amount ? 'Ghi chi ngay' : 'Đã xong'}</button></div>`;
}
function viewLichNhac() {
  const rs = reminders().sort((a, b) => a.due.localeCompare(b.due));
  const fo = feesOpen();
  const all = rs.map(r => ({ due: r.due, html: () => remRow(r) })).concat(fo.map(f => ({ due: f.due, html: () => feeRow(f) }))).sort((a, b) => a.due.localeCompare(b.due));
  const over = all.filter(r => dueInfo(r).d < 0), soon = all.filter(r => { const d = dueInfo(r).d; return d >= 0 && d <= 7; }), later = all.filter(r => dueInfo(r).d > 7);
  const monthBills = rs.filter(r => r.amount > 0 && r.freq === 'monthly').reduce((a, r) => a + r.amount, 0) + fo.filter(f => f.cycle === 'month').reduce((a, f) => a + f.amount, 0);
  const sec = (t, arr, color) => arr.length ? `<div class="rem-sec"><span class="bullet" style="background:${color}"></span>${t} <span class="count">${arr.length}</span></div>${arr.map(x => x.html()).join('')}` : '';
  return `<div class="page-h"><div><div class="page-k">${esc(bookName())} • Hoá đơn, học phí &amp; việc định kỳ</div><div class="page-t">Lịch Nhắc</div></div>
    <div class="page-actions"><button class="btn-dark" data-a="go" data-v="hocphi">${icon('cap', 'blue')} Học phí con cái</button><button class="btn-blue" data-a="rem-add">${icon('plus', '')} Thêm nhắc</button></div></div>
    <div class="sum3">
      <div class="card"><small>Quá hạn</small><b class="red">${over.length}</b></div>
      <div class="card"><small>7 ngày tới</small><b class="yellow">${soon.length}</b></div>
      <div class="card"><small>Cố định mỗi tháng</small><b class="blue">${money(monthBills)}</b></div>
    </div>
    ${sec('Quá hạn', over, '#fb7185')}${sec('Sắp đến hạn (7 ngày)', soon, '#facc15')}${sec('Sau này', later, '#60a5fa')}
    ${all.length ? '' : `<div class="card empty" style="text-align:center;padding:40px">Chưa có nhắc nào.<br>Thêm tiền nhà, tiền điện, tiền nước, học phí... để app nhắc khi gần đến hạn.<br><br><button class="btn-blue" data-a="rem-add">${icon('plus', '')} Thêm nhắc đầu tiên</button></div>`}
    <p class="muted" style="font-size:13.5px;margin-top:22px">Bấm <b>Ghi chi ngay</b> → app tự ghi khoản chi vào Thu Chi và dời hạn sang kỳ sau. Khoản học phí: bấm <b>Ghi đã đóng</b>. App nhắc khi đang mở (chuông góc trên).</p>`;
}

/* ---------------- MÀN DỰ ÁN ---------------- */
function viewDuAn() {
  return `<div class="page-h"><button class="back" data-a="go" data-v="overview">${icon('back', '')}</button>
    <div><div class="page-k">${esc(bookName())}</div><div class="page-t">Dự án</div></div></div>
    <section class="card">${projectsBlock(0)}</section>
    <p class="muted" style="font-size:13.5px;margin-top:16px">Khi ghi một khoản chi, chọn mục "Thuộc dự án" để tính vào dự án đó.</p>`;
}

/* ---------------- MÀN THỐNG KÊ ---------------- */
function analytics(ym) {
  const mt = txMonth(ym), prev = txMonth(shiftMonth(ym, -1));
  const tin = sum(mt, 'in'), tout = sum(mt, 'out');
  const byCat = {}; mt.filter(t => t.type === 'out').forEach(t => byCat[t.catId] = (byCat[t.catId] || 0) + t.amount);
  const byCatPrev = {}; prev.filter(t => t.type === 'out').forEach(t => byCatPrev[t.catId] = (byCatPrev[t.catId] || 0) + t.amount);
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const today = todayStr(), cur = monthOf(today), dim = daysInMonth(ym);
  const passed = ym < cur ? dim : ym > cur ? 0 : +today.slice(8, 10);
  const perDay = passed ? tout / passed : 0;
  // Dự báo: khoản cố định + khoản dự án giữ nguyên, chỉ khoản linh hoạt được nhân theo số ngày
  const outs = mt.filter(t => t.type === 'out');
  const lump = outs.filter(t => t.fixed || t.projectId).reduce((a, t) => a + t.amount, 0);
  const forecast = ym < cur ? tout : !passed ? 0 : Math.round(lump + (tout - lump) / passed * dim);
  const wk = [0, 0, 0, 0, 0, 0, 0]; mt.filter(t => t.type === 'out').forEach(t => wk[parseD(t.date).getDay()] += t.amount);
  return { mt, prev, tin, tout, pin: sum(prev, 'in'), pout: sum(prev, 'out'), byCat, byCatPrev, cats, passed, dim, perDay, forecast, wk };
}
function insights(A, ym) {
  const out = [], lim = limit();
  if (!A.mt.length) return [{ c: 'info', t: `Chưa có ghi chép trong ${monthLabel(ym).toLowerCase()}. Ghi vài khoản để app bắt đầu nhận xét.` }];
  if (A.pout) {
    const ch = Math.round((A.tout - A.pout) / A.pout * 100);
    const partial = A.passed < A.dim;
    if (ch > 0) out.push({ c: ch > 15 ? 'warn' : 'info', t: `Chi tiêu ${partial ? 'tính đến hôm nay đã' : ''} ${ch > 15 ? 'tăng' : 'nhỉnh hơn'} <b>${ch}%</b> so với tháng trước (${moneyTxt(A.tout)} so với ${moneyTxt(A.pout)}).` });
    else out.push({ c: 'good', t: `Chi tiêu ${partial ? 'tính đến hôm nay ' : ''}thấp hơn tháng trước <b>${-ch}%</b> (${moneyTxt(A.tout)} so với ${moneyTxt(A.pout)}).` });
  }
  if (lim && A.passed) {
    if (A.tout > lim) out.push({ c: 'warn', t: `Đã <b>vượt hạn mức</b> ${moneyTxt(A.tout - lim)}. Nên tạm dừng các khoản mua sắm, giải trí.` });
    else if (A.forecast > lim) out.push({ c: 'warn', t: `Với nhịp hiện tại, dự báo cả tháng chi <b>${moneyTxt(A.forecast)}</b>, vượt hạn mức ${moneyTxt(A.forecast - lim)}. Mỗi ngày còn lại nên chi dưới <b>${moneyTxt(Math.max(0, (lim - A.tout) / Math.max(1, A.dim - A.passed)))}</b>.` });
    else out.push({ c: 'good', t: `Dự báo cả tháng chi ${moneyTxt(A.forecast)}, vẫn <b>trong hạn mức</b> ${moneyTxt(lim)}.` });
  }
  let best = null;
  for (const [id, v] of A.cats) { const p = A.byCatPrev[id] || 0; const inc = v - p; if (p && inc > 0 && (!best || inc > best.inc)) best = { id, inc, pct: Math.round(inc / p * 100) }; }
  if (best && best.pct >= 20) out.push({ c: 'warn', t: `Hạng mục <b>${cat(best.id).e} ${cat(best.id).name}</b> tăng ${best.pct}% (+${moneyTxt(best.inc)}) so với tháng trước.` });
  if (A.cats.length) { const [id, v] = A.cats[0]; out.push({ c: 'info', t: `Chi nhiều nhất cho <b>${cat(id).e} ${cat(id).name}</b>: ${moneyTxt(v)} (${Math.round(v / A.tout * 100)}% tổng chi).` }); }
  if (A.tin) {
    const rate = Math.round((A.tin - A.tout) / A.tin * 100);
    out.push({ c: rate >= 20 ? 'good' : rate >= 0 ? 'info' : 'warn', t: rate >= 0 ? `Tỷ lệ tiết kiệm ${rate}%. ${rate >= 20 ? 'Rất tốt, giữ nhịp này.' : 'Thử đặt mục tiêu để dành ít nhất 20% thu nhập.'}` : `Tháng này chi nhiều hơn thu ${moneyTxt(A.tout - A.tin)}.` });
  }
  const mx = Math.max(...A.wk);
  if (mx > 0) out.push({ c: 'info', t: `Ngày chi nhiều nhất trong tuần: <b>${A.wk.indexOf(mx) === 0 ? 'Chủ nhật' : 'Thứ ' + (A.wk.indexOf(mx) + 1)}</b>.` });
  const edu = eduTx(A.mt).reduce((a, t) => a + t.amount, 0);
  if (edu && A.tout) out.push({ c: 'info', t: `Giáo dục cho con: <b>${moneyTxt(edu)}</b>, chiếm ${Math.round(edu / A.tout * 100)}% tổng chi kỳ này.` });
  const od = dueItems().filter(r => r.amount && dueInfo(r).d < 0);
  if (od.length) out.push({ c: 'warn', t: `Có ${od.length} hoá đơn / học phí quá hạn: ${od.map(r => esc(r.title)).join(', ')}.` });
  if (ui.member === 'all' && members().length > 1) {
    const bm = {}; A.mt.filter(t => t.type === 'out').forEach(t => bm[t.memberId] = (bm[t.memberId] || 0) + t.amount);
    const top = Object.entries(bm).sort((a, b) => b[1] - a[1])[0];
    if (top && member(top[0])) out.push({ c: 'info', t: `${esc(member(top[0]).name)} chi nhiều nhất trong nhà: ${moneyTxt(top[1])}.` });
  }
  return out;
}
function donut(cats, total) {
  const R = 80, C = 2 * Math.PI * R;
  if (!total) return `<circle cx="100" cy="100" r="${R}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="26"/>`;
  let off = 0;
  const gap = cats.length > 1 ? 2 : 0;
  return cats.map(([id, v]) => {
    const len = v / total * C;
    const s = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="${cat(id).color}" stroke-width="26" stroke-dasharray="${Math.max(len - gap, 0.5)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 100 100)"><title>${cat(id).name}: ${moneyTxt(v)}</title></circle>`;
    off += len; return s;
  }).join('');
}

/* ---- Báo cáo so sánh các tháng ---- */
const dmy = s => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}`;
const pct1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
function monthStats(m) {
  const t = txMonth(m), outs = t.filter(x => x.type === 'out');
  const tin = sum(t, 'in'), tout = sum(t, 'out');
  const bc = {}; outs.forEach(x => bc[x.catId] = (bc[x.catId] || 0) + x.amount);
  const top = Object.entries(bc).sort((a, b) => b[1] - a[1])[0] || null;
  return { m, n: t.length, tin, tout, diff: tin - tout, rate: tin ? Math.round((tin - tout) / tin * 100) : null, top, bc, edu: bc[EDU] || 0 };
}
function judgeMonth(r, lim) {
  if (!r.n) return { c: 'none', t: 'Chưa có dữ liệu' };
  const ch = r.ch;
  const chTxt = ch == null ? '' : ch > 0 ? `Chi +${ch}% so với tháng trước` : ch < 0 ? `Chi giảm ${-ch}% so với tháng trước` : 'Chi bằng tháng trước';
  const rateTxt = r.rate == null ? 'Chưa ghi khoản thu' : r.rate >= 0 ? `Tiết kiệm ${r.rate}% thu nhập` : `Chi vượt thu ${moneyTxt(r.tout - r.tin)}`;
  const limTxt = !lim ? '' : r.tout > lim ? `Vượt hạn mức ${moneyTxt(r.tout - lim)}` : `Trong hạn mức (dư ${moneyTxt(lim - r.tout)})`;
  if (r.partial) {
    const fc = analytics(r.m).forecast;
    if (lim && r.tout > lim) return { c: 'warn', t: 'Cẩn thận: đã vượt hạn mức', s: `Vượt ${moneyTxt(r.tout - lim)} • tháng chưa hết` };
    if (lim && fc > lim) return { c: 'warn', t: 'Cẩn thận: dự báo vượt hạn mức', s: `Dự báo cả tháng ${moneyTxt(fc)}` };
    return { c: 'info', t: 'Đang diễn ra', s: `Dự báo cả tháng ${moneyTxt(fc)}` };
  }
  if (ch != null && ch >= 30) return { c: 'warn', t: `Tăng mạnh: +${ch}% so với tháng trước`, s: limTxt || rateTxt };
  if (lim && r.tout > lim) return { c: 'warn', t: `Cẩn thận: chi vượt hạn mức ${moneyTxt(r.tout - lim)}`, s: chTxt || rateTxt };
  if (r.tin && r.tout > r.tin) return { c: 'warn', t: `Cẩn thận: chi nhiều hơn thu ${moneyTxt(r.tout - r.tin)}`, s: chTxt };
  if (ch != null && ch >= 10) return { c: 'yellow', t: `Chú ý: chi tăng ${ch}%`, s: limTxt || rateTxt };
  if (ch != null && ch <= -5) return { c: 'good', t: `Tốt: chi giảm ${-ch}%`, s: limTxt || rateTxt };
  if (r.rate != null && r.rate >= 20) return { c: 'good', t: `Tốt: tiết kiệm ${r.rate}% thu nhập`, s: chTxt || limTxt };
  if (!r.tout) return { c: 'info', t: 'Chưa ghi khoản chi', s: '' };
  return { c: 'info', t: 'Ổn định', s: chTxt || rateTxt };
}
function cmpCard() {
  const N = ui.cmpN, lim = limit(), cur = monthOf(todayStr());
  const ms = [...Array(N + 1)].map((_, i) => shiftMonth(ui.month, i - N));
  const st = ms.map(monthStats);
  const rows = st.slice(1).map((r, i) => {
    const p = st[i];
    r.ch = r.n && p.tout ? Math.round((r.tout - p.tout) / p.tout * 100) : null;
    r.partial = r.m === cur; r.future = r.m > cur;
    r.j = judgeMonth(r, lim);
    return r;
  });
  const has = rows.filter(r => r.n), D = '<span class="dash">—</span>';
  const T = { tin: has.reduce((a, r) => a + r.tin, 0), tout: has.reduce((a, r) => a + r.tout, 0), edu: has.reduce((a, r) => a + r.edu, 0) };
  const eduCell = (v, tot) => v ? `<span class="purple">${money(v)}</span><small class="eds">${tot ? Math.round(v / tot * 100) : 0}% tổng chi</small>` : D;
  T.diff = T.tin - T.tout; T.rate = T.tin ? Math.round(T.diff / T.tin * 100) : null;
  const bcAll = {}; has.forEach(r => Object.entries(r.bc).forEach(([k, v]) => bcAll[k] = (bcAll[k] || 0) + v));
  const topAll = Object.entries(bcAll).sort((a, b) => b[1] - a[1])[0];
  const k = has.length || 1;
  const nGood = has.filter(r => r.j.c === 'good').length, nWarn = has.filter(r => r.j.c === 'warn' || r.j.c === 'yellow').length;
  const diffCell = v => `<span class="${v >= 0 ? 'green' : 'red'}">${money(v, v > 0 ? '+' : v < 0 ? '-' : '')}</span>`;
  const rateCell = v => v == null ? D : `<span class="${v < 0 ? 'red' : v >= 20 ? 'green' : 'blue'}">${v}%</span>`;
  const chCell = r => r.ch == null ? D : `<span class="chg ${r.ch > 0 ? 'up' : r.ch < 0 ? 'down' : ''}">${r.ch > 0 ? '▲' : r.ch < 0 ? '▼' : '■'} ${Math.abs(r.ch)}%${r.partial ? '<small>đến hôm nay</small>' : ''}</span>`;
  const topCell = t => t ? `<span class="topcat"><span>${cat(t[0]).e}</span><span><b>${cat(t[0]).name}</b><small>${moneyTxt(t[1])}</small></span></span>` : D;
  const body = rows.slice().reverse().map(r => `<tr class="${r.m === ui.month ? 'sel' : ''} ${r.n ? '' : 'nodata'}" data-a="cmp-go" data-v="${r.m}" role="button" tabindex="0" title="Xem ${monthLabel(r.m)}">
      <th scope="row"><span class="ml">${monthLabel(r.m)}</span><span class="ms">T${+r.m.slice(5)}/${r.m.slice(2, 4)}</span>${r.partial ? '<small>đang diễn ra</small>' : ''}</th>
      <td class="num">${r.n ? `<span class="green">${money(r.tin, r.tin ? '+' : '')}</span>` : D}</td>
      <td class="num">${r.n ? `<span class="red">${money(r.tout, r.tout ? '-' : '')}</span>` : D}</td>
      <td class="num">${r.n ? eduCell(r.edu, r.tout) : D}</td>
      <td class="num">${r.n ? diffCell(r.diff) : D}</td>
      <td class="num">${r.n ? rateCell(r.rate) : D}</td>
      <td class="num">${chCell(r)}</td>
      <td>${r.n ? topCell(r.top) : D}</td>
      <td><span class="judge ${r.j.c}">${r.j.t}</span>${r.j.s ? `<small class="jsub">${r.j.s}</small>` : ''}</td></tr>`).join('');
  return `<section class="card cmp-card">
    <div class="card-h wrap"><div><div class="card-t">Báo cáo so sánh các tháng</div>
      <div class="card-sub">Bấm vào một tháng để chuyển kỳ xem sang tháng đó${lim ? ` • Hạn mức ${moneyTxt(lim)}/tháng` : ''}</div></div>
      <div class="seg sm" style="margin-left:auto">${[3, 6, 12].map(n => `<button class="${ui.cmpN === n ? 'on' : ''}" data-a="cmp-n" data-v="${n}">${n} tháng</button>`).join('')}</div></div>
    ${has.length ? '' : `<div class="note">Chưa có ghi chép trong ${N} tháng này. Ghi vài khoản thu chi, hoặc nạp dữ liệu mẫu trong Cài đặt để xem thử bảng.</div>`}
    <div class="tbl-wrap"><table class="cmp">
      <thead><tr><th>Tháng</th><th class="num">Tổng thu</th><th class="num">Tổng chi</th><th class="num">Giáo dục</th><th class="num">Chênh lệch</th><th class="num">Tiết kiệm</th><th class="num">So tháng trước</th><th>Chi nhiều nhất</th><th>Đánh giá</th></tr></thead>
      <tbody>${body}</tbody>
      <tfoot>
        <tr><th scope="row"><span class="ml">Tổng ${N} tháng</span><span class="ms">Tổng</span><small>${has.length} tháng có dữ liệu</small></th>
          <td class="num">${has.length ? `<span class="green">${money(T.tin, T.tin ? '+' : '')}</span>` : D}</td>
          <td class="num">${has.length ? `<span class="red">${money(T.tout, T.tout ? '-' : '')}</span>` : D}</td>
          <td class="num">${has.length ? eduCell(T.edu, T.tout) : D}</td>
          <td class="num">${has.length ? diffCell(T.diff) : D}</td>
          <td class="num">${has.length ? rateCell(T.rate) : D}</td>
          <td class="num">${D}</td>
          <td>${has.length ? topCell(topAll) : D}</td>
          <td>${has.length ? `<span class="judge info">${nGood} tháng tốt • ${nWarn} tháng cần chú ý</span>` : D}</td></tr>
        <tr><th scope="row"><span class="ml">Trung bình / tháng</span><span class="ms">TB/tháng</span><small>tính trên tháng có dữ liệu</small></th>
          <td class="num">${has.length ? money(T.tin / k) : D}</td>
          <td class="num">${has.length ? money(T.tout / k) : D}</td>
          <td class="num">${has.length && T.edu ? money(T.edu / k) : D}</td>
          <td class="num">${has.length ? diffCell(T.diff / k) : D}</td>
          <td class="num">${D}</td><td class="num">${D}</td>
          <td>${has.length && topAll ? `<span class="muted" style="font-size:13px">${cat(topAll[0]).name}: ${moneyTxt(topAll[1] / k)}/tháng</span>` : D}</td>
          <td>${D}</td></tr>
      </tfoot></table></div>
    <div class="tbl-hint">Mẹo: trên điện thoại, vuốt ngang bảng để xem đủ cột.</div>
  </section>`;
}

/* ---- Khoản chi lớn ---- */
function bigCard() {
  const ym = ui.month, y = ym.slice(0, 4);
  const ms = ui.bigP === '3m' ? [shiftMonth(ym, -2), shiftMonth(ym, -1), ym] : ui.bigP === 'y' ? [...Array(12)].map((_, i) => `${y}-${pad(i + 1)}`) : [ym];
  const label = ui.bigP === '3m' ? `T${+ms[0].slice(5)}/${ms[0].slice(0, 4)} – T${+ym.slice(5)}/${y}` : ui.bigP === 'y' ? `Năm ${y}` : monthLabel(ym);
  const set = new Set(ms);
  const outs = txB().filter(t => t.type === 'out' && set.has(monthOf(t.date)));
  const total = outs.reduce((a, t) => a + t.amount, 0), n = outs.length, avg = n ? total / n : 0;
  const enough = n >= 5;
  const sorted = outs.slice().sort((a, b) => b.amount - a.amount || (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')));
  const list = ui.bigN ? sorted.slice(0, ui.bigN) : sorted;
  const odd = t => enough && !t.fixed && t.amount >= 2 * avg;
  const nOdd = enough ? outs.filter(odd).length : 0;
  const many = members().length > 1;
  const row = (t, i) => {
    const c = cat(t.catId), w = wallet(t.walletId), m = member(t.memberId), p = total ? t.amount / total * 100 : 0;
    return `<div class="big-row ${odd(t) ? 'odd' : ''}" data-a="edit-tx" data-id="${t.id}" role="button" tabindex="0" title="Bấm để xem, sửa khoản này">
      <span class="big-rank">${i + 1}</span><span class="tx-ic">${c.e}</span>
      <div class="big-main"><div class="big-t"><span class="nm">${esc(t.note || c.name)}</span>
          ${odd(t) ? `<span class="tag red sm">Bất thường ×${pct1(t.amount / avg)}</span>` : ''}${t.fixed ? '<span class="tag blue sm">Cố định</span>' : ''}</div>
        <div class="big-s"><span class="g">${dmy(t.date)} • ${c.name}</span><span class="g">${esc(w ? w.name : 'Ví đã xoá')}${m ? ` • ${many ? `<i class="mdot" style="background:${m.color}"></i>` : ''}${esc(m.name)}` : ''}</span></div>
        <div class="big-bar"><i style="width:${clamp(p, 1, 100)}%;background:${c.color}"></i></div></div>
      <div class="big-r"><b class="mono red">${money(t.amount, '-')}</b><small>${pct1(p)}% tổng chi</small></div></div>`;
  };
  return `<section class="card big-card">
    <div class="card-h wrap"><div><div class="card-t">Khoản chi lớn</div>
      <div class="card-sub">${label} • ${n} khoản chi • tổng ${moneyTxt(total)}${n ? ` • trung bình ${moneyTxt(avg)}/khoản` : ''}</div></div>
      <div class="big-ctl"><div class="seg sm">${[['m', '1 tháng'], ['3m', '3 tháng'], ['y', 'Cả năm']].map(([v, l]) => `<button class="${ui.bigP === v ? 'on' : ''}" data-a="big-p" data-v="${v}">${l}</button>`).join('')}</div>
        <div class="seg sm">${[[5, 'Top 5'], [10, 'Top 10'], [0, 'Tất cả']].map(([v, l]) => `<button class="${ui.bigN === v ? 'on' : ''}" data-a="big-n" data-v="${v}">${l}</button>`).join('')}</div></div></div>
    ${!n ? `<div class="note">Chưa có khoản chi nào trong ${ui.bigP === 'y' ? label.toLowerCase() : 'kỳ này'}. Ghi vài khoản là app sẽ xếp hạng khoản chi lớn ở đây. Có thể thử chọn kỳ dài hơn (3 tháng, cả năm).</div>`
      : !enough ? `<div class="note">Mới có ${n} khoản chi trong kỳ này, chưa đủ dữ liệu để chỉ ra khoản lớn bất thường. Ghi thêm vài khoản, hoặc chọn kỳ dài hơn (3 tháng, cả năm).</div>`
      : `<div class="note ${nOdd ? 'warn' : 'good'}">${nOdd ? `Có <b>${nOdd}</b> khoản lớn bất thường: không phải khoản cố định và gấp từ 2 lần mức trung bình mỗi khoản (${moneyTxt(avg)}).` : `Không có khoản nào gấp từ 2 lần mức trung bình mỗi khoản (${moneyTxt(avg)}), trừ khoản cố định.`}</div>`}
    <div class="big-list ${ui.bigN ? '' : 'all'}">${list.map(row).join('')}</div>
    ${ui.bigN && n > list.length ? `<button class="btn-sm more" data-a="big-n" data-v="0">Xem tất cả ${n} khoản</button>` : ''}
  </section>`;
}

/* ---- Giáo dục theo từng bé ---- */
function eduCard() {
  const ym = ui.month, sy = schoolYear(ym), set = new Set(sy.months);
  const yTx = txB().filter(t => set.has(monthOf(t.date))), mTx = txMonth(ym);
  const totY = sum(yTx, 'out'), totM = sum(mTx, 'out');
  const eY = eduTx(yTx), eM = eduTx(mTx);
  const sumK = (arr, id) => arr.filter(t => id ? t.kidId === id : !kid(t.kidId)).reduce((a, t) => a + t.amount, 0);
  const rows = kids().map(k => ({ id: k.id, n: `${k.e} ${esc(k.name)}`, c: k.color, m: sumK(eM, k.id), y: sumK(eY, k.id) }));
  const gen = { id: '', n: '📚 Chung / chưa gắn bé', c: '#94a3b8', m: sumK(eM, ''), y: sumK(eY, '') };
  if (gen.m || gen.y) rows.push(gen);
  const EM = eM.reduce((a, t) => a + t.amount, 0), EY = eY.reduce((a, t) => a + t.amount, 0);
  const per = sy.months.map(m => { const ts = eY.filter(t => monthOf(t.date) === m); return { m, v: ts.reduce((a, t) => a + t.amount, 0), parts: rows.map(r => ({ c: r.c, v: sumK(ts, r.id) })) }; });
  const mx = Math.max(1, ...per.map(p => p.v)), maxY = Math.max(1, ...rows.map(r => r.y));
  const pc = (v, t) => t ? Math.round(v / t * 100) : 0;
  return `<section class="card edu-card">
    <div class="card-h wrap"><div><div class="card-t">Giáo dục theo từng bé</div>
      <div class="card-sub">Khoản chi danh mục Giáo dục • ${monthLabel(ym)} và năm học ${sy.label} (T9–T8)</div></div>
      <button class="btn-sm" style="margin-left:auto" data-a="go" data-v="hocphi">${icon('cap')} Học phí ›</button></div>
    <div class="kpis"><div><small>${'Tháng ' + +ym.slice(5)}</small><b class="purple">${money(EM)}</b><em>${pc(EM, totM)}% tổng chi</em></div>
      <div><small>Năm học</small><b class="purple">${money(EY)}</b><em>${pc(EY, totY)}% tổng chi</em></div>
      <div><small>TB / tháng</small><b>${money(EY / Math.max(1, per.filter(p => p.m <= monthOf(todayStr())).length))}</b><em>trong năm học</em></div></div>
    ${!EY ? `<div class="note" style="margin-top:14px">Chưa có khoản chi Giáo dục trong năm học này. Bấm <b>Ghi đã đóng</b> ở màn Học phí, hoặc khi ghi khoản chi chọn danh mục Giáo dục và bé.</div>` : `
    <div class="edu-rows">${rows.map(r => `<div class="edu-row"><span class="en"><i style="background:${r.c}"></i>${r.n}</span>
        <span class="ev"><b class="mono">${moneyTxt(r.m)}</b><small>tháng này • ${pc(r.m, totM)}%</small></span>
        <span class="ev"><b class="mono">${moneyTxt(r.y)}</b><small>năm học • ${pc(r.y, totY)}%</small></span>
        <span class="eb"><i style="width:${r.y / maxY * 100}%;background:${r.c}"></i></span></div>`).join('')}</div>
    <div class="edu-bars">${per.map(p => `<div class="m ${p.m === ym ? 'cur' : ''}" title="${monthLabel(p.m)}: ${moneyTxt(p.v)}"><div class="stk" style="height:${p.v / mx * 100}%">${p.parts.filter(x => x.v).map(x => `<i style="flex:${x.v};background:${x.c}"></i>`).join('')}</div><span>T${+p.m.slice(5)}</span></div>`).join('')}</div>
    <div class="dlegend" style="margin-top:10px">${rows.map(r => `<span><i style="background:${r.c}"></i>${r.n}</span>`).join('')}</div>`}
  </section>`;
}

function viewThongKe() {
  const ym = ui.month, A = analytics(ym), lim = limit();
  const months = [...Array(6)].map((_, i) => shiftMonth(ym, i - 5));
  const flows = months.map(m => { const t = txMonth(m); return { m, i: sum(t, 'in'), o: sum(t, 'out') }; });
  const max = Math.max(1, ...flows.map(f => Math.max(f.i, f.o)));
  const avg = flows.reduce((a, f) => a + f.o, 0) / 6;
  const rate = A.tin ? Math.round((A.tin - A.tout) / A.tin * 100) : 0;
  const ins = insights(A, ym);
  const wkOrder = [1, 2, 3, 4, 5, 6, 0], wmax = Math.max(1, ...A.wk), hi = A.wk.indexOf(Math.max(...A.wk));
  const fpct = lim ? A.forecast / lim * 100 : 0;
  return `<div class="page-h"><button class="back" data-a="go" data-v="overview" title="Về Tổng quan">${icon('back', '')}</button>
    <div><div class="page-k">Thống kê &amp; phân tích chuyên sâu</div><div class="page-t">Analytics</div></div>
    <div class="page-actions">
      <label class="pill" title="Chọn tháng">${icon('cal')}<select id="monthSel">${monthOptions()}</select><svg class="chev" viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2">${IC.chev}</svg></label>
      <button class="btn-dark" data-a="export-csv">${icon('download', 'blue')} Xuất báo cáo</button>
      <button class="btn-blue" data-a="insight">${icon('sparkle', '')} Nhận xét</button></div></div>
  ${memberBar()}
  <section class="card ai-card" id="aiCard">
    <div class="card-h"><span class="ai-badge">✦</span><span class="card-t">Nhận xét tài chính (tự tính trên máy)</span><span class="link" style="font-weight:500;font-size:13.5px;cursor:default">Cập nhật theo kỳ này</span></div>
    <ul>${ins.map(i => `<li class="${i.c}"><span>${i.t}</span></li>`).join('')}</ul>
  </section>

  ${cmpCard()}
  ${eduCard()}
  ${bigCard()}

  <div class="an-grid1">
    <section class="card">
      <div class="card-h" style="align-items:flex-start"><div><div class="card-t">Dòng tiền thu vs chi</div><div class="card-sub">Đối soát 6 tháng gần nhất</div></div>
        <div class="legend"><span class="green"><i style="background:#34d399"></i>Thu</span><span class="purple"><i style="background:#a855f7"></i>Chi</span></div></div>
      <div class="kpis"><div><small>Tổng thu</small><b class="green">${money(A.tin, '+')}</b></div>
        <div><small>Tổng chi</small><b class="red">${money(A.tout, '-')}</b></div>
        <div><small>Tỷ lệ tiết kiệm</small><b class="${rate < 0 ? 'red' : 'blue'}">${rate}%</b></div></div>
      <div class="bars">${flows.map(f => `<div class="m ${f.m === ym ? 'cur' : ''}"><div class="pair">
          <div class="b in" style="height:${f.i / max * 100}%" title="Thu ${monthLabel(f.m)}: ${moneyTxt(f.i)}"></div>
          <div class="b out" style="height:${f.o / max * 100}%" title="Chi ${monthLabel(f.m)}: ${moneyTxt(f.o)}"></div></div>
          <div class="lbl">T${+f.m.slice(5)}</div></div>`).join('')}</div>
      <div class="an-foot"><span>Trung bình chi: <b class="mono">${money(avg)}/tháng</b></span><span class="blue" style="font-weight:600">${monthLabel(ym)}</span></div>
    </section>

    <section class="card">
      <div class="card-h"><span class="card-t">Cơ cấu chi tiêu</span><span class="link" style="cursor:default">Kỳ này</span></div>
      <div class="donut-wrap"><svg viewBox="0 0 200 200">${donut(A.cats, A.tout)}</svg>
        <div class="donut-c"><small>TỔNG CHI KỲ</small><b>${money(A.tout, A.tout ? '-' : '')}</b></div></div>
      <div class="dlegend">${A.cats.slice(0, 8).map(([id]) => `<span><i style="background:${cat(id).color}"></i>${cat(id).name}</span>`).join('') || '<span class="muted">Chưa có khoản chi</span>'}</div>
    </section>
  </div>

  <div class="an-grid2">
    <section class="card">
      <div class="card-h"><span class="card-t">Nhịp độ chi tiêu</span>
        ${lim ? `<span class="tag ${A.forecast > lim ? 'red' : 'green'}" style="margin-left:auto">${A.forecast > lim ? 'Vượt hạn mức' : 'Trong hạn mức'}</span>` : ''}</div>
      <div class="card-sub" style="margin:-6px 0 16px">Dự báo ngân sách đến ngày cuối tháng</div>
      <div class="box"><div class="box-row"><span>Chi trung bình mỗi ngày:</span><span>Đã qua:</span></div>
        <div class="box-row" style="margin-top:6px"><span class="box-big">${money(A.perDay)} / ngày</span><span class="blue" style="font-weight:700;font-size:17px">${A.passed} / ${A.dim} ngày</span></div></div>
      <div class="box"><div class="box-row"><span style="font-size:16px">Dự báo chi cả tháng:</span><span class="box-big yellow">${money(A.forecast)}</span></div>
        <div class="bar thin" style="background:rgba(255,255,255,.08)"><i style="width:${clamp(fpct, 0, 100)}%;background:linear-gradient(90deg,#a855f7,#ec4899 55%,#34d399)"></i></div>
        <div class="box-row" style="font-size:13.5px"><span>Hạn mức: <b class="mono" style="color:#fff">${money(lim)}</b></span>
          ${lim ? `<span class="${A.forecast > lim ? 'red' : 'green'}" style="font-weight:700">${A.forecast > lim ? 'Thiếu' : 'Dư'} ${money(Math.abs(lim - A.forecast))}</span>` : `<button class="blue" data-a="limit">Đặt hạn mức</button>`}</div></div>
    </section>

    <section class="card">
      <div class="card-h"><span class="card-t">Tỷ trọng hạng mục</span><span class="card-sub" style="margin-left:auto">${A.cats.length} hạng mục</span></div>
      ${A.cats.map(([id, v]) => `<div class="catrow"><span class="ce">${cat(id).e}</span><span class="cn">${cat(id).name}</span>
        <span class="cp">${Math.round(v / A.tout * 100)}%</span>
        <span class="cb"><i style="width:${v / A.cats[0][1] * 100}%;background:${cat(id).color}"></i></span>
        <span></span><span class="muted mono" style="font-size:12.5px;grid-column:2/4">${moneyTxt(v)}</span></div>`).join('') || '<div class="empty">Chưa có khoản chi.</div>'}
    </section>

    <section class="card">
      <div class="card-h"><span class="card-t">Nhịp chi theo thứ</span>
        ${Math.max(...A.wk) > 0 ? `<span style="color:#f472b6;font-weight:600;margin-left:auto">Cao nhất: ${WD[hi]}</span>` : ''}</div>
      <div class="card-sub">Tổng chi ${monthLabel(ym).toLowerCase()} theo ngày trong tuần (T2 – CN)</div>
      <div class="wk">${wkOrder.map(i => `<div class="d ${i === hi && A.wk[i] > 0 ? 'hi' : ''}" title="${WD[i]}: ${moneyTxt(A.wk[i])}"><i style="height:${A.wk[i] / wmax * 100}%"></i><span>${WD[i]}</span></div>`).join('')}</div>
    </section>
  </div>`;
}

/* ---------------- RENDER ---------------- */
function render() {
  renderTop();
  const v = ui.view;
  $('#main').innerHTML = v === 'thuchi' ? viewThuChi() : v === 'lichnhac' ? viewLichNhac() : v === 'thongke' ? viewThongKe() : v === 'duan' ? viewDuAn() : v === 'hocphi' ? viewHocPhi() : viewOverview();
  $('#bn-thuchi').classList.toggle('on', v === 'thuchi');
  $('#bn-lichnhac').classList.toggle('on', v === 'lichnhac');
  document.title = `${VIEW_NAMES[v]} • Chi Tiêu Gia Đình`;
}

/* ---------------- MODAL ---------------- */
function openModal(html) { const m = $('#modal'); m.innerHTML = `<div class="modal" role="dialog">${html}</div>`; m.hidden = false; const f = m.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 30); }
function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; stopVoice(); }
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600); }
const xBtn = `<button class="modal-x" data-a="close" title="Đóng">×</button>`;
const digits = s => +String(s).replace(/\D/g, '') || 0;

function txForm(t = {}) {
  const type = t.type || 'out';
  const ms = members(), ws = wallets(), ps = projects();
  const catId = t.catId || (type === 'in' ? 'luong' : 'an-uong');
  return `${xBtn}<h2>${t.id ? 'Sửa khoản' : 'Thêm khoản'} ${type === 'in' ? 'thu' : 'chi'}</h2><div class="sub">${esc(bookName())}</div>
  <form data-f="tx" data-id="${t.id || ''}">
    <input type="hidden" name="type" value="${type}">
    <div class="typeseg"><button type="button" class="out ${type === 'out' ? 'on' : ''}" data-a="tx-type" data-v="out">Khoản chi</button><button type="button" class="in ${type === 'in' ? 'on' : ''}" data-a="tx-type" data-v="in">Khoản thu</button></div>
    <div class="fg"><label>Số tiền</label>
      <div style="display:flex;gap:10px;align-items:center"><div class="amount-wrap" style="flex:1"><input class="amount-in ${type}" name="amount" inputmode="numeric" autocomplete="off" placeholder="0" value="${t.amount ? fmt(t.amount) : ''}" autofocus></div></div>
      <div class="quick">${[20000, 50000, 100000, 200000, 500000, 1000000].map(v => `<button type="button" data-a="qa" data-v="${v}">+${v >= 1e6 ? v / 1e6 + 'tr' : v / 1000 + 'k'}</button>`).join('')}<button type="button" data-a="qa" data-v="0">Xoá</button></div></div>
    <div class="fg"><label>Danh mục</label><input type="hidden" name="catId" value="${catId}">
      <div class="cats">${CATS.filter(c => c.type === type).map(c => `<button type="button" class="cat ${c.id === catId ? 'on' : ''}" data-a="pick-cat" data-v="${c.id}"><span class="e">${c.e}</span>${c.name}</button>`).join('')}</div></div>
    <div class="frow">
      <div class="fg"><label>Ví / tài khoản</label><select class="field" name="walletId">${ws.map(w => `<option value="${w.id}" ${w.id === t.walletId ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select></div>
      <div class="fg"><label>Ngày</label><input class="field" type="date" name="date" value="${t.date || (monthOf(todayStr()) === ui.month ? todayStr() : ui.month + '-01')}" required></div>
    </div>
    <div class="fg"><label>${type === 'in' ? 'Người nhận' : 'Người chi'}</label><input type="hidden" name="memberId" value="${t.memberId || (ui.member !== 'all' ? ui.member : ms[0].id)}">
      <div class="btns">${ms.map(m => `<button type="button" class="chip ${(t.memberId || (ui.member !== 'all' ? ui.member : ms[0].id)) === m.id ? 'on' : ''}" data-a="pick-mem" data-v="${m.id}"><span class="mdot" style="background:${m.color}"></span>${esc(m.name)}</button>`).join('')}</div></div>
    <div class="fg"><label>Ghi chú</label><input class="field" name="note" maxlength="80" placeholder="VD: Đi chợ sáng, tiền học thêm..." value="${esc(t.note || '')}"></div>
    ${type === 'out' && kids().length ? `<div class="fg"><label>Chi cho bé (không bắt buộc)</label><select class="field" name="kidId"><option value="">Không gắn bé</option>${kids().map(k => `<option value="${k.id}" ${k.id === t.kidId ? 'selected' : ''}>${k.e} ${esc(k.name)}</option>`).join('')}</select></div>` : ''}
    ${type === 'out' ? `<div class="frow">
      ${ps.length ? `<div class="fg"><label>Thuộc dự án</label><select class="field" name="projectId"><option value="">Không</option>${ps.map(p => `<option value="${p.id}" ${p.id === t.projectId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>` : ''}
      <div class="fg"><label>Loại chi</label><select class="field" name="fixed"><option value="">Linh hoạt</option><option value="1" ${t.fixed ? 'selected' : ''}>Cố định (nhà, điện, học phí...)</option></select></div></div>` : ''}
    <div class="mactions">${t.id ? `<button type="button" class="btn-danger" data-a="del-tx" data-id="${t.id}">Xoá</button>` : ''}
      <button type="button" class="btn-dark" data-a="close">Huỷ</button><button class="btn-blue" type="submit">${icon('check', '')} Lưu</button></div>
  </form>`;
}
function readForm(f) { return Object.fromEntries(new FormData(f).entries()); }
function openTx(t) { openModal(txForm(t)); }

/* Nhập bằng giọng nói đã gỡ: không dùng micro, không gửi tiếng nói ra ngoài. */
function stopVoice() {}
function switchType(type) {
  const f = document.querySelector('form[data-f="tx"]'); const d = readForm(f);
  const id = f.dataset.id;
  const old = id ? S.tx.find(t => t.id === id) : {};
  openTx(Object.assign({}, old, { type, amount: digits(d.amount), note: d.note, walletId: d.walletId, date: d.date, memberId: d.memberId, catId: undefined }));
}
function pickCat(id) {
  const f = document.querySelector('form[data-f="tx"]'); if (!f) return;
  f.catId.value = id; f.querySelectorAll('.cat').forEach(b => b.classList.toggle('on', b.dataset.v === id));
}

/* ---------------- CÁC MODAL KHÁC ---------------- */
function walletsModal() {
  openModal(`${xBtn}<h2>Ví &amp; tài khoản</h2><div class="sub">Số dư = số dư ban đầu + thu − chi. Chỉ ghi 4 số cuối tài khoản, không ghi mật khẩu.</div>
    ${wallets().map(w => `<div class="lrow"><span style="font-size:20px">${w.type === 'bank' ? '🏦' : w.type === 'ewallet' ? '📱' : '💵'}</span>
      <span class="grow"><b>${esc(w.name)}</b> <span class="muted">${WTYPES[w.type]}${w.num ? ' • ' + esc(w.num) : ''}</span><br><span class="mono">${money(walletBal(w), walletBal(w) < 0 ? '-' : '')}</span></span>
      <span class="tx-actions"><button data-a="wallet-edit" data-id="${w.id}">${icon('edit')}</button><button data-a="wallet-del" data-id="${w.id}">${icon('trash')}</button></span></div>`).join('')}
    <div class="mactions"><button class="btn-blue" data-a="wallet-add">${icon('plus', '')} Thêm ví</button></div>`);
}
function walletForm(w = {}) {
  openModal(`${xBtn}<h2>${w.id ? 'Sửa ví' : 'Thêm ví'}</h2><form data-f="wallet" data-id="${w.id || ''}">
    <div class="fg"><label>Tên ví</label><input class="field" name="name" required maxlength="30" value="${esc(w.name || '')}" placeholder="VD: Vietcombank, Tiền mặt, MoMo" autofocus></div>
    <div class="frow"><div class="fg"><label>Loại</label><select class="field" name="type">${Object.entries(WTYPES).map(([k, v]) => `<option value="${k}" ${w.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    <div class="fg"><label>4 số cuối (không bắt buộc)</label><input class="field" name="num" maxlength="4" inputmode="numeric" value="${esc(w.num || '')}"></div></div>
    <div class="fg"><label>Số dư ban đầu (đ)</label><input class="field mono" name="initial" inputmode="numeric" data-money value="${w.initial ? fmt(w.initial) : ''}" placeholder="0"></div>
    <div class="mactions"><button type="button" class="btn-dark" data-a="wallets">Quay lại</button><button class="btn-blue">${icon('check', '')} Lưu</button></div></form>`);
}
function limitModal() {
  openModal(`${xBtn}<h2>Hạn mức chi mỗi tháng</h2><div class="sub">${esc(bookName())} • Tổng số tiền định chi trong một tháng (gồm cả chi cố định và linh hoạt).</div>
  <form data-f="limit"><div class="fg"><div class="amount-wrap"><input class="amount-in out" name="limit" inputmode="numeric" data-money value="${limit() ? fmt(limit()) : ''}" autofocus></div></div>
  <div class="mactions"><button type="button" class="btn-dark" data-a="close">Huỷ</button><button class="btn-blue">${icon('check', '')} Lưu</button></div></form>`);
}
function remForm(r = {}) {
  openModal(`${xBtn}<h2>${r.id ? 'Sửa nhắc' : 'Thêm nhắc'}</h2><div class="sub">Hoá đơn định kỳ (có số tiền) hoặc việc cần làm (để trống số tiền).</div>
  <form data-f="rem" data-id="${r.id || ''}">
    <div class="fg"><label>Tên</label><input class="field" name="title" required maxlength="50" value="${esc(r.title || '')}" placeholder="VD: Tiền nhà, Tiền điện, Học phí" autofocus></div>
    <div class="frow"><div class="fg"><label>Số tiền (đ)</label><input class="field mono" name="amount" inputmode="numeric" data-money value="${r.amount ? fmt(r.amount) : ''}" placeholder="0 = chỉ nhắc việc"></div>
      <div class="fg"><label>Hạn tới</label><input class="field" type="date" name="due" required value="${r.due || todayStr()}"></div></div>
    <div class="frow"><div class="fg"><label>Lặp lại</label><select class="field" name="freq">${Object.entries(FREQ).map(([k, v]) => `<option value="${k}" ${(r.freq || 'monthly') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="fg"><label>Danh mục</label><select class="field" name="catId">${CATS.filter(c => c.type === 'out').map(c => `<option value="${c.id}" ${(r.catId || 'dien-nuoc') === c.id ? 'selected' : ''}>${c.e} ${c.name}</option>`).join('')}</select></div></div>
    <div class="fg"><label>Trả từ ví</label><select class="field" name="walletId">${wallets().map(w => `<option value="${w.id}" ${w.id === r.walletId ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select></div>
    <div class="mactions">${r.id ? `<button type="button" class="btn-danger" data-a="rem-del" data-id="${r.id}">Xoá</button>` : ''}<button type="button" class="btn-dark" data-a="close">Huỷ</button><button class="btn-blue">${icon('check', '')} Lưu</button></div></form>`);
}
function projForm(p = {}) {
  const txs = p.id ? sortTx(S.tx.filter(t => t.projectId === p.id)).slice(0, 5) : [];
  openModal(`${xBtn}<h2>${p.id ? 'Dự án' : 'Dự án mới'}</h2><div class="sub">Khoản chi gắn với dự án sẽ được cộng vào "Đã chi".</div>
  <form data-f="proj" data-id="${p.id || ''}">
    <div class="fg"><label>Tên dự án</label><input class="field" name="name" required maxlength="40" value="${esc(p.name || '')}" placeholder="VD: Xây nhà, Du lịch Tết" autofocus></div>
    <div class="fg"><label>Mô tả</label><input class="field" name="desc" maxlength="80" value="${esc(p.desc || '')}"></div>
    <div class="fg"><label>Ngân sách (đ)</label><input class="field mono" name="budget" inputmode="numeric" data-money value="${p.budget ? fmt(p.budget) : ''}" placeholder="0"></div>
    ${p.id ? `<div class="fg"><label>Đã chi: <span class="mono red">${money(projSpent(p))}</span></label>${txs.map(t => txRow(t)).join('') || '<div class="empty">Chưa có khoản chi nào.</div>'}</div>` : ''}
    <div class="mactions">${p.id ? `<button type="button" class="btn-danger" data-a="proj-del" data-id="${p.id}">Xoá dự án</button><button type="button" class="btn-dark" data-a="add-tx" data-type="out" data-proj="${p.id}">+ Ghi chi</button>` : ''}
      <button class="btn-blue">${icon('check', '')} Lưu</button></div></form>`);
}
function kidForm(k = {}) {
  const color = k.color || MEMBER_COLORS[kids().length % MEMBER_COLORS.length], e = k.e || KID_E[kids().length % 2];
  const n = k.id ? S.fees.filter(f => f.kidId === k.id).length : 0;
  openModal(`${xBtn}<h2>${k.id ? 'Sửa hồ sơ bé' : 'Thêm bé'}</h2><div class="sub">${esc(bookName())} • Dùng để gắn các khoản học phí và thống kê chi giáo dục theo từng bé.</div>
  <form data-f="kid" data-id="${k.id || ''}">
    <div class="fg"><label>Tên gọi</label><input class="field" name="name" required maxlength="24" value="${esc(k.name || '')}" placeholder="VD: Bé Na, Bin" autofocus></div>
    <div class="frow"><div class="fg"><label>Năm sinh</label><input class="field" name="birth" inputmode="numeric" maxlength="4" value="${esc(k.birth || '')}" placeholder="VD: 2018"></div>
      <div class="fg"><label>Lớp</label><input class="field" name="grade" maxlength="24" value="${esc(k.grade || '')}" placeholder="VD: Lớp 3, Mẫu giáo"></div></div>
    <div class="fg"><label>Trường</label><input class="field" name="school" maxlength="50" value="${esc(k.school || '')}" placeholder="VD: Tiểu học ..."></div>
    <div class="fg"><label>Biểu tượng</label><div class="emos">${KID_E.map(x => `<label><input type="radio" name="e" value="${x}" ${x === e ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div></div>
    <div class="fg"><label>Màu</label><div class="colors">${MEMBER_COLORS.map(c => `<label style="background:${c}"><input type="radio" name="color" value="${c}" ${c === color ? 'checked' : ''}></label>`).join('')}</div></div>
    <div class="mactions">${k.id ? `<button type="button" class="btn-danger" data-a="kid-del" data-id="${k.id}">Xoá bé${n ? ` (${n} khoản phí)` : ''}</button>` : ''}
      <button type="button" class="btn-dark" data-a="close">Huỷ</button><button class="btn-blue">${icon('check', '')} Lưu</button></div></form>`);
}
function feeTplDates() {
  const t = todayStr(), y = +t.slice(0, 4), day = +t.slice(8, 10);
  const m5 = day > 5 ? `${shiftMonth(monthOf(t), 1)}-05` : `${monthOf(t)}-05`;
  const hk1 = t <= `${y}-09-10` ? `${y}-09-10` : `${y + 1}-09-10`;
  const hk2 = t <= `${y}-01-15` ? `${y}-01-15` : `${y + 1}-01-15`;
  return { month: m5, hk1, hk2 };
}
function feeForm(f = {}) {
  const ks = kids();
  if (!ks.length) { toast('Thêm hồ sơ bé trước, rồi mới thêm khoản phí.'); kidForm(); return; }
  const ws = wallets(), ms = members();
  const kidId = f.kidId || (ui.feeKid !== 'all' ? ui.feeKid : ks[0].id);
  openModal(`${xBtn}<h2>${f.id ? 'Sửa khoản phí' : 'Thêm khoản phí học'}</h2><div class="sub">${f.id ? (f.paid ? `Kỳ này đã đóng ngày ${dmy(f.paidDate || f.due)}.` : 'Chưa đóng.') : 'Tạo nhanh từ mẫu, hoặc tự điền.'}</div>
  <form data-f="fee" data-id="${f.id || ''}">
    ${f.id ? '' : `<div class="fg"><label>Tạo nhanh</label><div class="btns">
      <button type="button" class="chip" data-a="fee-tpl" data-v="month">🎓 Học phí tháng</button>
      <button type="button" class="chip" data-a="fee-tpl" data-v="hk1">📘 Học kỳ 1</button>
      <button type="button" class="chip" data-a="fee-tpl" data-v="hk2">📗 Học kỳ 2</button></div></div>`}
    <div class="frow"><div class="fg"><label>Của bé</label><select class="field" name="kidId">${ks.map(k => `<option value="${k.id}" ${k.id === kidId ? 'selected' : ''}>${k.e} ${esc(k.name)}</option>`).join('')}</select></div>
      <div class="fg"><label>Loại</label><select class="field" name="kind">${FEE_KINDS.map(k => `<option value="${k.id}" ${(f.kind || 'hoc-phi') === k.id ? 'selected' : ''}>${k.e} ${k.name}</option>`).join('')}</select></div></div>
    <div class="fg"><label>Tên khoản</label><input class="field" name="title" maxlength="50" value="${esc(f.title || '')}" placeholder="Để trống = tên loại. VD: Học phí tháng, Tiếng Anh"></div>
    <div class="frow"><div class="fg"><label>Số tiền (đ)</label><input class="field mono" name="amount" inputmode="numeric" data-money value="${f.amount ? fmt(f.amount) : ''}" placeholder="0" ${f.id ? '' : 'autofocus'}></div>
      <div class="fg"><label>Chu kỳ</label><select class="field" name="cycle">${Object.entries(CYCLES).map(([k, v]) => `<option value="${k}" ${(f.cycle || 'month') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>
    <div class="frow"><div class="fg"><label>Ngày đến hạn</label><input class="field" type="date" name="due" required value="${f.due || feeTplDates().month}"></div>
      <div class="fg"><label>Đóng từ ví</label><select class="field" name="walletId">${ws.map(w => `<option value="${w.id}" ${w.id === f.walletId ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select></div></div>
    <div class="fg"><label>Người đóng</label><select class="field" name="memberId">${ms.map(m => `<option value="${m.id}" ${m.id === f.memberId ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></div>
    <div class="fg"><label>Ghi chú</label><input class="field" name="note" maxlength="100" value="${esc(f.note || '')}" placeholder="VD: chuyển khoản cho cô chủ nhiệm, số TK..."></div>
    <div class="mactions">${f.id ? `<button type="button" class="btn-danger" data-a="fee-del" data-id="${f.id}">Xoá</button>${f.paid ? `<button type="button" class="btn-dark" data-a="fee-unpay" data-id="${f.id}">Huỷ đã đóng</button>` : ''}` : ''}
      <button type="button" class="btn-dark" data-a="close">Huỷ</button><button class="btn-blue">${icon('check', '')} Lưu</button></div></form>`);
}
function feePayForm(f) {
  const ws = wallets(), ms = members(), nx = feeNext(f);
  const mid = member(f.memberId) && member(f.memberId).bookId === book() ? f.memberId : (ui.member !== 'all' ? ui.member : ms[0].id);
  const wid = wallet(f.walletId) && wallet(f.walletId).bookId === book() ? f.walletId : ws[0].id;
  openModal(`${xBtn}<h2>Ghi đã đóng</h2><div class="sub">${kidE(f.kidId)} ${esc(kidName(f.kidId))} • ${esc(feeLabel(f))} • hạn ${dmy(f.due)}</div>
  <form data-f="feepay" data-id="${f.id}">
    <div class="fg"><label>Số tiền đã đóng</label><div class="amount-wrap"><input class="amount-in out" name="amount" inputmode="numeric" data-money value="${fmt(f.amount)}" autofocus></div></div>
    <div class="frow"><div class="fg"><label>Ngày đóng</label><input class="field" type="date" name="date" required value="${todayStr()}"></div>
      <div class="fg"><label>Từ ví</label><select class="field" name="walletId">${ws.map(w => `<option value="${w.id}" ${w.id === wid ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select></div></div>
    <div class="fg"><label>Người đóng</label><input type="hidden" name="memberId" value="${mid}">
      <div class="btns">${ms.map(m => `<button type="button" class="chip ${m.id === mid ? 'on' : ''}" data-a="pick-mem" data-v="${m.id}"><span class="mdot" style="background:${m.color}"></span>${esc(m.name)}</button>`).join('')}</div></div>
    <div class="note" style="margin-top:16px">App sẽ ghi 1 khoản chi <b>📚 Giáo dục</b> vào Thu Chi, gắn với ${esc(kidName(f.kidId))}.${nx ? ` Tự tạo kỳ sau: <b>${esc(nx.title)}</b>, hạn <b>${dmy(nx.due)}</b>.` : ''}</div>
    <div class="mactions"><button type="button" class="btn-dark" data-a="close">Huỷ</button><button class="btn-blue">${icon('check', '')} Ghi đã đóng</button></div></form>`);
}
function titlesModal() {
  const d = discipline();
  openModal(`${xBtn}<h2>Thứ hạng kỷ luật</h2><div class="sub">Hạng ${d.rank} • ${d.score}/100 điểm • ${d.streak} ngày liên tục</div>
    ${d.titles.map(t => `<div class="lrow"><span style="font-size:22px">${t.ok ? '🏅' : '🔒'}</span><span class="grow"><b>${t.n}</b><br><span class="muted">${t.d}</span></span>${t.ok ? '<span class="tag green">Đã đạt</span>' : ''}</div>`).join('')}
    <div class="set-sec"><h3>Cách tính điểm</h3><div class="muted" style="font-size:14px">40 điểm: số ngày có ghi chép trong 30 ngày qua.<br>35 điểm: chuỗi ngày ghi liên tục (tối đa 14 ngày).<br>25 điểm: chi tháng này trong hạn mức.<br>Hạng: Sắt &lt; 40 ≤ Đồng &lt; 60 ≤ Bạc &lt; 78 ≤ Vàng &lt; 92 ≤ Kim Cương.</div></div>`);
}
function settingsModal() {
  const ms = members(), hasSample = SAMPLE_KEYS.some(k => S[k].some(x => x.sample));
  openModal(`${xBtn}<h2>Cài đặt</h2><div class="sub">Dữ liệu chỉ lưu trên máy này, trong trình duyệt. Nên Xuất file sao lưu mỗi tuần.</div>
    <div class="set-sec"><h3>Thành viên trong ${esc(bookName())}</h3>
      ${ms.map(m => `<div class="lrow"><span class="mdot" style="width:14px;height:14px;border-radius:50%;background:${m.color}"></span><span class="grow"><b>${esc(m.name)}</b></span>
        <span class="tx-actions"><button data-a="mem-edit" data-id="${m.id}">${icon('edit')}</button>${ms.length > 1 ? `<button data-a="mem-del" data-id="${m.id}">${icon('trash')}</button>` : ''}</span></div>`).join('')}
      <div class="btns" style="margin-top:10px"><button class="btn-sm" data-a="mem-add">+ Thêm thành viên</button></div></div>
    <div class="set-sec"><h3>Con cái &amp; học phí</h3>
      <div class="muted" style="font-size:13.5px;margin-bottom:8px">${kids().length ? kids().map(k => `${k.e} ${esc(k.name)}`).join(' • ') : 'Chưa có hồ sơ bé.'}</div>
      <div class="btns"><button class="btn-sm" data-a="go" data-v="hocphi">${icon('cap')} Mở Học phí con cái</button><button class="btn-sm" data-a="kid-add">+ Thêm bé</button></div></div>
    <div class="set-sec"><h3>Tên sổ</h3>
      ${S.books.map(b => `<div class="lrow"><span class="grow"><b>${esc(b.name)}</b></span><span class="tx-actions"><button data-a="book-edit" data-id="${b.id}">${icon('edit')}</button></span></div>`).join('')}</div>
    <div class="set-sec"><h3>Sao lưu</h3><div class="btns">
      <button class="btn-blue" data-a="export">${icon('download', '')} Xuất file sao lưu</button>
      <button class="btn-dark" data-a="import">${icon('cloud')} Nhập file sao lưu</button></div>
      <div class="muted" style="font-size:13px;margin-top:8px">File sao lưu (.json) lưu vào thư mục Tải về (Downloads), gồm cả hồ sơ bé và học phí. Nhập file sẽ thay toàn bộ dữ liệu hiện tại. File sao lưu bản cũ vẫn nhập được.</div></div>
    <div class="set-sec"><h3>Dữ liệu mẫu</h3><div class="btns">
      ${hasSample ? `<button class="btn-danger" style="margin:0" data-a="sample-del">Xoá hết dữ liệu mẫu</button>` : `<button class="btn-dark" data-a="sample-load">Nạp dữ liệu mẫu để xem thử</button>`}
      <button class="btn-danger" style="margin:0" data-a="wipe">Xoá toàn bộ dữ liệu</button></div></div>`);
}
function memForm(m = {}) {
  const color = m.color || MEMBER_COLORS[members().length % MEMBER_COLORS.length];
  openModal(`${xBtn}<h2>${m.id ? 'Sửa thành viên' : 'Thêm thành viên'}</h2><form data-f="mem" data-id="${m.id || ''}">
    <div class="fg"><label>Tên gọi</label><input class="field" name="name" required maxlength="20" value="${esc(m.name || '')}" placeholder="VD: Mẹ, Bố, Bé Na" autofocus></div>
    <div class="fg"><label>Màu</label><div class="colors">${MEMBER_COLORS.map(c => `<label style="background:${c}"><input type="radio" name="color" value="${c}" ${c === color ? 'checked' : ''}></label>`).join('')}</div></div>
    <div class="mactions"><button type="button" class="btn-dark" data-a="settings">Quay lại</button><button class="btn-blue">${icon('check', '')} Lưu</button></div></form>`);
}
function welcomeModal() {
  openModal(`<div class="welcome"><svg class="big" viewBox="0 0 48 48"><use href="#star"/></svg>
    <h2>Chào Sếp! Mình là sổ chi tiêu gia đình.</h2>
    <div class="sub" style="margin-top:8px">Dùng dữ liệu mẫu để xem thử?<br>Dữ liệu mẫu có thể xoá hết bất cứ lúc nào trong Cài đặt (bánh răng góc trên).</div>
    <div class="mactions" style="justify-content:center"><button class="btn-dark" data-a="start-empty">Bắt đầu trống</button>
    <button class="btn-blue" data-a="sample-load">${icon('sparkle', '')} Dùng dữ liệu mẫu</button></div></div>`);
}

/* ---------------- DỮ LIỆU MẪU ---------------- */
const SAMPLE_KEYS = ['tx', 'wallets', 'members', 'reminders', 'projects', 'kids', 'fees'];
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function loadSample() {
  // bỏ ví/thành viên mặc định chưa dùng để mẫu gọn gàng
  // chỉ bỏ ví "Tiền mặt" / người "Mình" do app tự tạo, còn trống, chưa dùng. Không đụng dữ liệu bạn tự nhập.
  S.wallets = S.wallets.filter(w => w.sample || w.initial || w.num || w.name !== 'Tiền mặt' || w.type !== 'cash' || S.tx.some(t => t.walletId === w.id) || S.reminders.some(r => r.walletId === w.id) || S.fees.some(f => f.walletId === w.id));
  S.members = S.members.filter(m => m.sample || m.name !== 'Mình' || S.tx.some(t => t.memberId === m.id) || S.fees.some(f => f.memberId === m.id));
  const R = rng(20261216), r = (a, b) => Math.round((a + R() * (b - a)) / 1000) * 1000, pick = a => a[Math.floor(R() * a.length)];
  const today = todayStr(), ymNow = monthOf(today);
  const G = 'gia-dinh', C = 'ca-nhan';
  const mem = (bookId, name, color) => { const m = { id: uid(), bookId, name, color, sample: true }; S.members.push(m); return m.id; };
  const wal = (bookId, name, type, num, initial) => { const w = { id: uid(), bookId, name, type, num, initial, sample: true }; S.wallets.push(w); return w.id; };
  const me = mem(G, 'Mẹ', '#f472b6'), bo = mem(G, 'Bố', '#60a5fa'), con = mem(G, 'Con', '#facc15');
  const cash = wal(G, 'Tiền mặt', 'cash', '', 4000000), vcb = wal(G, 'Vietcombank', 'bank', '2468', 30000000), tcb = wal(G, 'Techcombank', 'bank', '1357', 12000000), momo = wal(G, 'Ví MoMo', 'ewallet', '', 800000);
  const kd = (name, birth, grade, school, color, e) => { const k = { id: uid(), bookId: G, name, birth, grade, school, color, e, sample: true }; S.kids.push(k); return k.id; };
  const freeC = MEMBER_COLORS.filter(c => !S.kids.some(k => k.bookId === G && k.color === c)).concat(MEMBER_COLORS);
  const na = kd('Bé Na', '2018', 'Lớp 3', 'Tiểu học Ánh Dương', freeC[0], '👧'), bin = kd('Bé Bin', '2021', 'Mẫu giáo nhỡ', 'Mầm non Hoa Mai', freeC[1], '👦');
  const cme = mem(C, 'Mình', '#a78bfa');
  const tp = wal(C, 'TPBank', 'bank', '4601', 6000000), ccash = wal(C, 'Tiền mặt', 'cash', '', 1000000);
  const p1 = { id: uid(), bookId: G, name: 'Du lịch Tết', desc: 'Vé xe, homestay, quà Tết cho ông bà', budget: 20000000, sample: true };
  const p2 = { id: uid(), bookId: G, name: 'Sửa bếp', desc: 'Thay tủ bếp, sơn lại tường', budget: 35000000, sample: true };
  S.projects.push(p1, p2);
  const tx = (bookId, type, catId, amount, date, memberId, walletId, note, extra = {}) => {
    if (date > today) return;
    S.tx.push(Object.assign({ id: uid(), bookId, type, catId, amount, date, time: `${pad(7 + Math.floor(R() * 14))}:${pad(Math.floor(R() * 60))}`, memberId, walletId, note, sample: true }, extra));
  };
  for (let k = -5; k <= 0; k++) {
    const ym = shiftMonth(ymNow, k), dim = daysInMonth(ym), cur = k === 0;
    const D = d => `${ym}-${pad(Math.min(d, dim))}`;
    tx(G, 'in', 'luong', 15000000, D(5), bo, vcb, 'Lương Bố');
    tx(G, 'in', 'luong', 12000000, D(10), me, tcb, 'Lương Mẹ');
    if (k === -1) tx(G, 'in', 'thuong', 5000000, D(25), bo, vcb, 'Thưởng dự án');
    tx(G, 'out', 'nha-o', 4500000, D(5), me, vcb, 'Tiền nhà', { fixed: true });
    tx(G, 'out', 'dien-nuoc', r(150000, 230000), D(12), me, momo, 'Tiền nước', { fixed: true });
    if (!cur) {
      tx(G, 'out', 'dien-nuoc', r(700000, 1300000), D(12), me, momo, 'Tiền điện', { fixed: true });
      tx(G, 'out', 'hoa-don', 250000, D(18), bo, tcb, 'Internet + truyền hình', { fixed: true });
    }
    for (let d = 1; d <= dim; d++) {
      const dt = D(d), f = cur ? 1.12 : 1;
      if (R() < .6) tx(G, 'out', 'di-cho', r(70000, 330000), dt, me, pick([cash, momo, cash]), pick(['Đi chợ', 'Đi chợ sáng', 'Siêu thị', 'Rau, thịt, cá']));
      if (R() < .25) tx(G, 'out', 'an-uong', r(40000, 250000), dt, pick([me, bo, con]), pick([cash, momo]), pick(['Ăn sáng', 'Cà phê', 'Ăn tối ngoài', 'Trà sữa']));
      if (R() < .14) tx(G, 'out', 'di-lai', r(60000, 120000), dt, bo, cash, 'Đổ xăng');
      if (R() < .07 * f) tx(G, 'out', 'mua-sam', Math.round(r(200000, 1600000) * f / 1000) * 1000, dt, pick([me, con]), pick([tcb, momo]), pick(['Quần áo cho con', 'Đồ gia dụng', 'Mua online']));
      if (R() < .1) tx(G, 'out', 'con-cai', r(50000, 300000), dt, con, cash, pick(['Sữa, bỉm', 'Đồ chơi', 'Học thêm vẽ']));
      if (R() < .04) tx(G, 'out', 'suc-khoe', r(100000, 600000), dt, me, cash, 'Thuốc, khám bệnh');
      if (R() < .05) tx(G, 'out', 'giai-tri', r(150000, 500000), dt, bo, momo, pick(['Xem phim', 'Đi chơi cuối tuần']));
      if (R() < .025) tx(G, 'out', 'hieu-hi', 500000, dt, bo, cash, pick(['Mừng cưới', 'Thăm ốm']));
      // sổ cá nhân
      if (R() < .4) tx(C, 'out', 'an-uong', r(30000, 120000), dt, cme, pick([tp, ccash]), pick(['Cà phê', 'Ăn trưa', 'Trà sữa']));
      if (R() < .05) tx(C, 'out', 'mua-sam', r(150000, 900000), dt, cme, tp, pick(['Mỹ phẩm', 'Sách', 'Quần áo']));
    }
    tx(C, 'in', 'kinh-doanh', 3000000, D(15), cme, tp, 'Làm thêm');
    tx(C, 'out', 'hoa-don', 120000, D(8), cme, tp, 'Cước điện thoại', { fixed: true });
    if (k === -1) tx(G, 'out', 'nha-o', 8000000, D(22), bo, vcb, 'Tiền tủ bếp', { projectId: p2.id });
    // vài khoản chi lớn rải theo tháng để bảng so sánh có lên có xuống
    if (k === -5) { tx(G, 'out', 'mua-sam', 9800000, D(9), bo, vcb, 'Mua tủ lạnh mới'); tx(G, 'out', 'hieu-hi', 2000000, D(16), me, cash, 'Mừng cưới em họ'); }
    if (k === -4) { tx(G, 'out', 'di-lai', 2400000, D(7), bo, cash, 'Sửa xe máy, thay lốp'); tx(G, 'out', 'suc-khoe', 1800000, D(19), me, tcb, 'Khám răng cho con'); tx(G, 'in', 'kinh-doanh', 4000000, D(26), me, tcb, 'Bán hàng online'); }
    if (k === -3) { tx(G, 'out', 'giai-tri', 5500000, D(14), bo, vcb, 'Du lịch Vũng Tàu cuối tuần'); tx(G, 'out', 'hoc-tap', 3500000, D(3), me, vcb, 'Mua sách vở, đồng phục năm học mới', { kidId: na }); }
    if (k === -2) { tx(G, 'out', 'suc-khoe', 1200000, D(11), me, cash, 'Mua bảo hiểm sức khoẻ cho con'); tx(G, 'in', 'duoc-cho', 2000000, D(20), me, cash, 'Ông bà cho cháu'); }
    if (k === -1) { tx(G, 'out', 'mua-sam', 8500000, D(12), bo, tcb, 'Mua laptop cho con học'); tx(G, 'out', 'hieu-hi', 3000000, D(27), bo, vcb, 'Biếu ông bà dịp giỗ'); }
    if (cur) { tx(G, 'out', 'suc-khoe', 2200000, D(Math.max(1, +today.slice(8, 10) - 8)), me, vcb, 'Khám tổng quát cho Mẹ'); tx(G, 'out', 'mua-sam', 3600000, D(Math.max(1, +today.slice(8, 10) - 4)), me, tcb, 'Áo khoác mùa đông cả nhà'); }
    if (cur) {
      tx(G, 'out', 'giai-tri', 2000000, addDays(today, -3), me, vcb, 'Đặt cọc homestay', { projectId: p1.id });
      tx(G, 'out', 'di-lai', 1600000, addDays(today, -1), bo, vcb, 'Vé xe khách về quê', { projectId: p1.id });
      tx(G, 'out', 'nha-o', 2500000, addDays(today, -6), bo, cash, 'Sơn lại tường bếp', { projectId: p2.id });
    }
  }
  const nextM = (d) => `${shiftMonth(ymNow, 1)}-${pad(d)}`;
  const rem = (bookId, title, amount, catId, due, freq, walletId) => S.reminders.push({ id: uid(), bookId, title, amount, catId, due, freq, walletId, sample: true });
  rem(G, 'Tiền điện', 1150000, 'dien-nuoc', addDays(today, -4), 'monthly', momo);
  rem(G, 'Internet + truyền hình', 250000, 'hoa-don', addDays(today, 2), 'monthly', tcb);
  // học phí: chuỗi khoản hằng tháng, các tháng trước đã đóng (có giao dịch), tháng này tuỳ khoản
  const fee = (kidId, kind, title, amount, cycle, due, walletId, memberId, note = '') => { const f = { id: uid(), bookId: G, kidId, kind, title, amount, cycle, due, walletId, memberId, note, paid: false, sample: true }; S.fees.push(f); return f; };
  const payS = (f, date) => { const k = kid(f.kidId); const t = { id: uid(), bookId: G, type: 'out', catId: EDU, amount: f.amount, date, time: `${pad(8 + Math.floor(R() * 10))}:${pad(Math.floor(R() * 60))}`, memberId: f.memberId, walletId: f.walletId, note: `${feeLabel(f)} – ${k.name}`, fixed: f.cycle !== 'once', kidId: f.kidId, feeId: f.id, sample: true };
    S.tx.push(t); Object.assign(f, { paid: true, paidDate: date, paidAmount: f.amount, paidTxId: t.id }); };
  const chain = (kidId, kind, title, amount, curDue, paidNow, walletId, memberId, note) => {
    let prev = null;
    for (let k = -5; k <= 1; k++) {
      const due = addMonths(curDue, k);
      const f = fee(kidId, kind, title, amount, 'month', due, walletId, memberId, note);
      if (prev) { prev.nextId = f.id; f.prevId = prev.id; }
      prev = f;
      const paid = k < 0 || (k === 0 && paidNow);
      if (!paid) break;
      payS(f, due > today ? today : due);
    }
  };
  chain(na, 'hoc-phi', 'Học phí tháng', 1500000, addDays(today, 4), false, vcb, me, 'Chuyển khoản vào tài khoản trường');
  chain(na, 'ban-tru', 'Tiền ăn bán trú', 650000, addDays(today, -2), false, cash, me);
  chain(na, 'hoc-them', 'Tiếng Anh trung tâm', 800000, addDays(today, -5), true, tcb, bo);
  chain(bin, 'hoc-phi', 'Học phí tháng', 2000000, addDays(today, -7), true, vcb, me);
  chain(bin, 'xe', 'Xe đưa đón', 500000, addDays(today, 6), false, cash, bo);
  fee(na, 'quy-lop', 'Quỹ lớp học kỳ 2', 300000, 'term', addDays(today, 12), cash, me, 'Nộp cho hội phụ huynh');
  fee(bin, 'ngoai-khoa', 'Dã ngoại cuối năm', 350000, 'once', addDays(today, 20), cash, me);
  rem(G, 'Họp phụ huynh', 0, 'hoc-tap', addDays(today, 3), 'once', cash);
  rem(G, 'Tiền nhà', 4500000, 'nha-o', nextM(5), 'monthly', vcb);
  rem(G, 'Tiền nước', 200000, 'dien-nuoc', nextM(12), 'monthly', momo);
  rem(G, 'Bảo hiểm xe máy', 66000, 'di-lai', addDays(today, 20), 'yearly', cash);
  rem(C, 'Cước điện thoại', 120000, 'hoa-don', nextM(8), 'monthly', tp);
  // số dư ban đầu của ví mẫu: đủ để không ví nào âm
  S.wallets.filter(w => w.sample).forEach(w => { const b = walletBal(w); if (b < 500000) w.initial += Math.round((500000 - b) / 1000) * 1000 + r(1000000, 5000000); });
  // hạn mức: chỉ đặt khi bạn chưa đặt, không ghi đè hạn mức bạn đã chọn
  if (!S.limits[G]) S.limits[G] = 32000000;
  if (!S.limits[C]) S.limits[C] = 4000000;
  S.settings.asked = true; S.settings.book = G;
  ensure(); save();
}
function deleteSample() {
  const sampleW = new Set(S.wallets.filter(w => w.sample).map(w => w.id)), sampleP = new Set(S.projects.filter(p => p.sample).map(p => p.id));
  // bé mẫu mà bạn đã gắn khoản phí thật thì giữ lại thành bé thật
  S.kids.forEach(k => { if (k.sample && S.fees.some(f => !f.sample && f.kidId === k.id)) delete k.sample; });
  for (const k of SAMPLE_KEYS) S[k] = S[k].filter(x => !x.sample);
  ensure();
  // khoản do bạn tự ghi mà còn dính ví/người/dự án mẫu → chuyển sang cái còn lại
  S.tx.forEach(t => {
    if (sampleW.has(t.walletId) || !wallet(t.walletId)) t.walletId = S.wallets.find(w => w.bookId === t.bookId).id;
    if (!member(t.memberId)) t.memberId = S.members.find(m => m.bookId === t.bookId).id;
    if (sampleP.has(t.projectId)) t.projectId = '';
    if (t.kidId && !kid(t.kidId)) t.kidId = '';
    if (t.feeId && !S.fees.some(f => f.id === t.feeId)) t.feeId = '';
  });
  S.fees.forEach(f => {
    if (!wallet(f.walletId)) f.walletId = S.wallets.find(w => w.bookId === f.bookId).id;
    if (!member(f.memberId)) f.memberId = S.members.find(m => m.bookId === f.bookId).id;
    if (f.paidTxId && !S.tx.some(t => t.id === f.paidTxId)) f.paidTxId = '';
  });
  S.reminders.forEach(r => { if (!wallet(r.walletId)) r.walletId = S.wallets.find(w => w.bookId === r.bookId).id; });
  ui.member = 'all'; ui.wallet = 'all'; ui.feeKid = 'all';
  save();
}

/* ---------------- XUẤT / NHẬP ---------------- */
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function exportJSON() { download(`chi-tieu-sao-luu-${todayStr()}.json`, JSON.stringify(S, null, 1), 'application/json'); toast('Đã xuất file sao lưu vào thư mục Tải về.'); }
function exportCSV() {
  const q = s => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const rows = [['Ngày', 'Giờ', 'Loại', 'Danh mục', 'Số tiền', 'Ví', 'Người', 'Ghi chú', 'Dự án', 'Cho bé']];
  sortTx(txMonth(ui.month)).reverse().forEach(t => rows.push([t.date, t.time || '', t.type === 'in' ? 'Thu' : 'Chi', cat(t.catId).name, t.amount, (wallet(t.walletId) || {}).name, (member(t.memberId) || {}).name, t.note, (S.projects.find(p => p.id === t.projectId) || {}).name, t.kidId ? kidName(t.kidId) : '']));
  download(`bao-cao-${bookName()}-${ui.month}.csv`.replace(/\s+/g, '-'), '﻿' + rows.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
  toast('Đã xuất báo cáo (mở được bằng Excel).');
}
$('#importFile').addEventListener('change', async e => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data || !Array.isArray(data.tx) || !Array.isArray(data.books)) throw new Error('bad');
    const nk = Array.isArray(data.kids) ? data.kids.length : 0, nf = Array.isArray(data.fees) ? data.fees.length : 0;
    if (!confirm(`File có ${data.tx.length} khoản ghi chép${nk ? `, ${nk} hồ sơ bé, ${nf} khoản học phí` : ''}${(+data.v || 1) < DATA_V ? ' (bản cũ, sẽ tự nâng cấp)' : ''}. Thay toàn bộ dữ liệu hiện tại bằng file này?`)) return;
    S = migrate(data); ensure(); save(); ui.member = 'all'; ui.wallet = 'all'; ui.feeKid = 'all'; closeModal(); render(); toast('Đã nhập file sao lưu.');
  } catch (err) { toast('File không đúng định dạng sao lưu của app.'); }
});

/* ---------------- HÀNH ĐỘNG ---------------- */
const A = {
  close: closeModal,
  go: el => { ui.view = el.dataset.v; closeFab(); closeModal(); render(); window.scrollTo(0, 0); },
  fab: () => { ui.fab ? closeFab() : openFab(); },
  mf: el => { ui.member = el.dataset.v; render(); },
  txtype: el => { ui.txType = el.dataset.v; render(); },
  'toggle-hide': () => { S.settings.hide = !S.settings.hide; save(); render(); },
  'add-tx': el => { closeFab(); openTx({ type: el.dataset.type || 'out', projectId: el.dataset.proj || '' }); },
  'edit-tx': el => { const t = S.tx.find(x => x.id === el.dataset.id); if (t) openTx(t); },
  'del-tx': el => {
    const t = S.tx.find(x => x.id === el.dataset.id); if (!t) return;
    const lf = S.fees.find(f => f.paid && f.paidTxId === t.id);
    if (!confirm(`Xoá khoản "${t.note || cat(t.catId).name}" ${moneyTxt(t.amount)}?${lf ? ' Khoản học phí liên quan sẽ chuyển về "Chưa đóng".' : ''}`)) return;
    if (lf) Object.assign(lf, { paid: false, paidDate: '', paidAmount: 0, paidTxId: '' });
    S.tx = S.tx.filter(x => x.id !== t.id); save(); closeModal(); render(); toast('Đã xoá.');
  },
  'tx-type': el => switchType(el.dataset.v),
  'pick-cat': el => pickCat(el.dataset.v),
  'pick-mem': el => { const f = el.closest('form'); f.memberId.value = el.dataset.v; f.querySelectorAll('[data-a="pick-mem"]').forEach(b => b.classList.toggle('on', b === el)); },
  qa: el => { const f = el.closest('form'); const v = +el.dataset.v; f.amount.value = v ? fmt(digits(f.amount.value) + v) : ''; },
  wallets: walletsModal,
  'wallet-add': () => walletForm({ type: 'bank' }),
  'wallet-edit': el => walletForm(wallet(el.dataset.id)),
  'wallet-del': el => {
    const w = wallet(el.dataset.id), n = S.tx.filter(t => t.walletId === w.id).length;
    if (wallets().length < 2) { toast('Cần giữ ít nhất 1 ví.'); return; }
    if (!confirm(`Xoá ví "${w.name}"?${n ? ` ${n} khoản đang ghi vào ví này sẽ chuyển sang ví khác.` : ''}`)) return;
    const other = wallets().find(x => x.id !== w.id);
    S.tx.forEach(t => { if (t.walletId === w.id) t.walletId = other.id; });
    S.reminders.forEach(r => { if (r.walletId === w.id) r.walletId = other.id; });
    S.fees.forEach(f => { if (f.walletId === w.id) f.walletId = other.id; });
    S.wallets = S.wallets.filter(x => x.id !== w.id); save(); walletsModal(); render();
  },
  'wallet-filter': el => { ui.wallet = el.dataset.id; ui.view = 'thuchi'; render(); window.scrollTo(0, 0); },
  limit: limitModal,
  titles: titlesModal,
  'rem-add': () => remForm(),
  'rem-edit': el => remForm(S.reminders.find(r => r.id === el.dataset.id)),
  'rem-del': el => {
    const r = S.reminders.find(x => x.id === el.dataset.id);
    if (!r || !confirm(`Xoá nhắc "${r.title}"?`)) return;
    S.reminders = S.reminders.filter(x => x.id !== r.id); save(); closeModal(); render();
  },
  'rem-pay': el => {
    const r = S.reminders.find(x => x.id === el.dataset.id); if (!r) return;
    if (r.amount) {
      const w = wallet(r.walletId) || wallets()[0];
      S.tx.push({ id: uid(), bookId: r.bookId, type: 'out', catId: r.catId, amount: r.amount, date: todayStr(), time: nowTime(), memberId: (ui.member !== 'all' ? ui.member : members()[0].id), walletId: w.id, note: r.title, fixed: true });
    }
    if (r.freq === 'once') r.done = true; else r.due = nextDue(r);
    save(); render();
    toast(r.amount ? `Đã ghi chi ${moneyTxt(r.amount)} cho "${r.title}".` : `Đã xong "${r.title}".`);
  },
  'proj-add': () => projForm(),
  'proj-edit': el => projForm(S.projects.find(p => p.id === el.dataset.id)),
  'proj-del': el => {
    const p = S.projects.find(x => x.id === el.dataset.id);
    if (!p || !confirm(`Xoá dự án "${p.name}"? Các khoản chi vẫn giữ trong Thu Chi.`)) return;
    S.tx.forEach(t => { if (t.projectId === p.id) t.projectId = ''; });
    S.projects = S.projects.filter(x => x.id !== p.id); save(); closeModal(); render();
  },
  settings: () => { closeFab(); settingsModal(); },
  'mem-add': () => memForm(),
  'mem-edit': el => memForm(member(el.dataset.id)),
  'mem-del': el => {
    const m = member(el.dataset.id), other = members().find(x => x.id !== m.id);
    if (!confirm(`Xoá thành viên "${m.name}"? Các khoản của người này chuyển sang "${other.name}".`)) return;
    S.tx.forEach(t => { if (t.memberId === m.id) t.memberId = other.id; });
    S.fees.forEach(f => { if (f.memberId === m.id) f.memberId = other.id; });
    S.members = S.members.filter(x => x.id !== m.id); if (ui.member === m.id) ui.member = 'all'; save(); settingsModal(); render();
  },
  'book-edit': el => {
    const b = S.books.find(x => x.id === el.dataset.id);
    const n = prompt('Tên mới cho sổ:', b.name); if (n && n.trim()) { b.name = n.trim().slice(0, 30); save(); settingsModal(); render(); }
  },
  export: exportJSON,
  'export-csv': exportCSV,
  import: () => $('#importFile').click(),
  'sample-load': () => { if (SAMPLE_KEYS.some(k => S[k].some(x => x.sample))) { toast('Dữ liệu mẫu đã có sẵn. Xoá đi trước nếu muốn nạp lại.'); return; } loadSample(); closeModal(); ui.member = 'all'; render(); toast('Đã nạp dữ liệu mẫu. Xoá trong Cài đặt khi không cần.'); },
  'sample-del': () => { if (!confirm('Xoá hết dữ liệu mẫu? Những gì bạn tự ghi vẫn giữ nguyên.')) return; deleteSample(); closeModal(); render(); toast('Đã xoá dữ liệu mẫu.'); },
  'start-empty': () => { S.settings.asked = true; save(); closeModal(); render(); toast('Bấm nút tròn giữa thanh dưới để thêm khoản đầu tiên.'); },
  wipe: () => {
    if (!confirm('Xoá TOÀN BỘ dữ liệu trên máy này? Nên Xuất file sao lưu trước.')) return;
    if (!confirm('Chắc chắn xoá hết? Không lấy lại được.')) return;
    S = defaultData(); S.settings.asked = true; ensure(); save(); ui.member = 'all'; ui.wallet = 'all'; ui.feeKid = 'all'; closeModal(); render(); toast('Đã xoá toàn bộ dữ liệu.');
  },
  'cmp-go': el => { ui.month = el.dataset.v; render(); const c = $('.cmp-card'); if (c) c.scrollIntoView({ block: 'start' }); toast(`Đang xem ${monthLabel(ui.month)}.`); },
  'cmp-n': el => { ui.cmpN = +el.dataset.v; render(); },
  'big-p': el => { ui.bigP = el.dataset.v; render(); },
  'big-n': el => { ui.bigN = +el.dataset.v; render(); },
  'kid-add': () => { closeFab(); kidForm(); },
  'kid-edit': el => { const k = kid(el.dataset.id); if (k) kidForm(k); },
  'kid-del': el => {
    const k = kid(el.dataset.id); if (!k) return;
    const fs = S.fees.filter(f => f.kidId === k.id);
    if (!confirm(`Xoá hồ sơ "${k.name}"?${fs.length ? ` ${fs.length} khoản phí của bé cũng bị xoá.` : ''} Các khoản chi đã ghi trong Thu Chi vẫn giữ nguyên.`)) return;
    const ids = new Set(fs.map(f => f.id));
    S.fees = S.fees.filter(f => !ids.has(f.id));
    S.tx.forEach(t => { if (t.kidId === k.id) t.kidId = ''; if (ids.has(t.feeId)) t.feeId = ''; });
    S.kids = S.kids.filter(x => x.id !== k.id); if (ui.feeKid === k.id) ui.feeKid = 'all';
    save(); closeModal(); render(); toast(`Đã xoá hồ sơ ${k.name}.`);
  },
  'fee-kid': el => { ui.feeKid = el.dataset.v; render(); },
  'fee-p': el => { ui.feeP = el.dataset.v; render(); },
  'fee-add': el => { closeFab(); const k = el.dataset.kid; if (k) ui.feeKid = k; feeForm(k ? { kidId: k } : {}); },
  'fee-edit': el => { const f = S.fees.find(x => x.id === el.dataset.id); if (f) feeForm(f); },
  'fee-tpl': el => {
    const f = el.closest('form'), d = feeTplDates(), v = el.dataset.v;
    f.kind.value = 'hoc-phi';
    if (v === 'month') { f.title.value = 'Học phí tháng'; f.cycle.value = 'month'; f.due.value = d.month; }
    else { f.title.value = v === 'hk1' ? 'Học phí học kỳ 1' : 'Học phí học kỳ 2'; f.cycle.value = 'term'; f.due.value = d[v]; }
    f.querySelectorAll('[data-a="fee-tpl"]').forEach(b => b.classList.toggle('on', b === el));
    f.amount.focus();
  },
  'fee-del': el => {
    const f = S.fees.find(x => x.id === el.dataset.id); if (!f) return;
    if (!confirm(`Xoá khoản "${feeLabel(f)}" của ${kidName(f.kidId)}?${f.paid ? ' Khoản chi đã ghi trong Thu Chi vẫn giữ.' : ''}`)) return;
    S.fees.forEach(x => { if (x.nextId === f.id) x.nextId = ''; if (x.prevId === f.id) x.prevId = ''; });
    S.tx.forEach(t => { if (t.feeId === f.id) t.feeId = ''; });
    S.fees = S.fees.filter(x => x.id !== f.id); save(); closeModal(); render(); toast('Đã xoá khoản phí.');
  },
  'fee-pay': el => { const f = S.fees.find(x => x.id === el.dataset.id); if (!f) return; if (f.paid) { toast('Khoản này đã đóng.'); return; } feePayForm(f); },
  'fee-unpay': el => {
    const f = S.fees.find(x => x.id === el.dataset.id); if (!f) return;
    const t = S.tx.find(x => x.id === f.paidTxId);
    if (!confirm(`Huỷ đánh dấu đã đóng?${t ? ` Khoản chi ${moneyTxt(t.amount)} đã ghi trong Thu Chi sẽ bị xoá.` : ''}`)) return;
    if (t) S.tx = S.tx.filter(x => x.id !== t.id);
    Object.assign(f, { paid: false, paidDate: '', paidAmount: 0, paidTxId: '' });
    save(); closeModal(); render(); toast('Đã chuyển về "Chưa đóng".');
  },
  insight: () => { const c = $('#aiCard'); if (!c) return; c.scrollIntoView({ behavior: 'smooth', block: 'start' }); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); },
};
function openFab() { ui.fab = true; $('#fabmenu').hidden = false; $('.bn-orb').classList.add('open'); }
function closeFab() { ui.fab = false; $('#fabmenu').hidden = true; $('.bn-orb').classList.remove('open'); }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) { if (e.target === $('#modal')) closeModal(); return; }
  const fn = A[el.dataset.a];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeFab(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-a]')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'bookSel') { S.settings.book = t.value; ui.member = 'all'; ui.wallet = 'all'; save(); render(); }
  if (t.id === 'monthSel') { ui.month = t.value; render(); }
  if (t.id === 'walletSel') { ui.wallet = t.value; render(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'searchIn') { ui.search = t.value; const pos = t.selectionStart; render(); const n = $('#searchIn'); n.focus(); n.setSelectionRange(pos, pos); }
  if (t.name === 'amount' && t.classList.contains('amount-in') || t.hasAttribute('data-money')) { const v = digits(t.value); t.value = v ? fmt(v) : ''; }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, d = readForm(f), id = f.dataset.id;
  if (f.dataset.f === 'tx') {
    const amount = digits(d.amount);
    if (!amount) { toast('Nhập số tiền nhé.'); f.amount.focus(); return; }
    const rec = { type: d.type, amount, catId: d.catId, walletId: d.walletId, date: d.date, memberId: d.memberId, note: (d.note || '').trim(), projectId: d.projectId || '', fixed: d.fixed === '1', kidId: d.type === 'out' ? (d.kidId || '') : '' };
    if (id) { const t = S.tx.find(x => x.id === id); Object.assign(t, rec); delete t.sample; }
    else S.tx.push(Object.assign({ id: uid(), bookId: book(), time: d.date === todayStr() ? nowTime() : '' }, rec));
    save(); closeModal(); ui.month = monthOf(d.date); render();
    toast(id ? 'Đã sửa.' : `Đã ghi ${d.type === 'in' ? 'thu' : 'chi'} ${moneyTxt(amount)}.`);
  }
  if (f.dataset.f === 'wallet') {
    const rec = { name: d.name.trim(), type: d.type, num: (d.num || '').replace(/\D/g, '').slice(0, 4), initial: digits(d.initial) };
    if (id) Object.assign(wallet(id), rec); else S.wallets.push(Object.assign({ id: uid(), bookId: book() }, rec));
    save(); walletsModal(); render();
  }
  if (f.dataset.f === 'limit') { S.limits[book()] = digits(d.limit); save(); closeModal(); render(); toast('Đã lưu hạn mức.'); }
  if (f.dataset.f === 'rem') {
    const rec = { title: d.title.trim(), amount: digits(d.amount), due: d.due, freq: d.freq, catId: d.catId, walletId: d.walletId };
    if (id) Object.assign(S.reminders.find(r => r.id === id), rec); else S.reminders.push(Object.assign({ id: uid(), bookId: book() }, rec));
    save(); closeModal(); render(); toast('Đã lưu nhắc.');
  }
  if (f.dataset.f === 'proj') {
    const rec = { name: d.name.trim(), desc: (d.desc || '').trim(), budget: digits(d.budget) };
    if (id) Object.assign(S.projects.find(p => p.id === id), rec); else S.projects.push(Object.assign({ id: uid(), bookId: book() }, rec));
    save(); closeModal(); render(); toast('Đã lưu dự án.');
  }
  if (f.dataset.f === 'kid') {
    const rec = { name: d.name.trim(), birth: (d.birth || '').replace(/\D/g, '').slice(0, 4), grade: (d.grade || '').trim(), school: (d.school || '').trim(), color: d.color || MEMBER_COLORS[0], e: d.e || KID_E[0] };
    if (!rec.name) { toast('Nhập tên bé nhé.'); return; }
    if (id) { const k = kid(id); Object.assign(k, rec); delete k.sample; } else S.kids.push(Object.assign({ id: uid(), bookId: book() }, rec));
    save(); closeModal(); render(); toast(id ? 'Đã sửa hồ sơ bé.' : `Đã thêm ${rec.name}.`);
  }
  if (f.dataset.f === 'fee') {
    const amount = digits(d.amount);
    if (!amount) { toast('Nhập số tiền nhé.'); f.amount.focus(); return; }
    const rec = { kidId: d.kidId, kind: d.kind, title: (d.title || '').trim() || feeKind(d.kind).name, amount, cycle: d.cycle, due: d.due, walletId: d.walletId, memberId: d.memberId, note: (d.note || '').trim() };
    if (id) { const x = S.fees.find(y => y.id === id); Object.assign(x, rec); delete x.sample; }
    else S.fees.push(Object.assign({ id: uid(), bookId: book(), paid: false }, rec));
    save(); closeModal(); render(); toast(id ? 'Đã sửa khoản phí.' : `Đã thêm "${rec.title}" cho ${kidName(rec.kidId)}.`);
  }
  if (f.dataset.f === 'feepay') {
    const x = S.fees.find(y => y.id === id); if (!x || x.paid) { closeModal(); return; }
    const amount = digits(d.amount);
    if (!amount) { toast('Nhập số tiền nhé.'); f.amount.focus(); return; }
    const t = { id: uid(), bookId: x.bookId, type: 'out', catId: EDU, amount, date: d.date, time: d.date === todayStr() ? nowTime() : '', memberId: d.memberId, walletId: d.walletId, note: `${feeLabel(x)} – ${kidName(x.kidId)}`.slice(0, 80), projectId: '', fixed: x.cycle !== 'once', kidId: x.kidId, feeId: x.id };
    if (x.sample) t.sample = true;
    S.tx.push(t);
    Object.assign(x, { paid: true, paidDate: d.date, paidAmount: amount, paidTxId: t.id, walletId: d.walletId, memberId: d.memberId });
    const nx = feeNext(x);
    let made = null;
    if (nx && !(x.nextId && S.fees.some(y => y.id === x.nextId))) {
      made = Object.assign({}, x, { id: uid(), title: nx.title, due: nx.due, paid: false, paidDate: '', paidAmount: 0, paidTxId: '', prevId: x.id, nextId: '' });
      S.fees.push(made); x.nextId = made.id;
    }
    save(); closeModal(); render();
    toast(`Đã ghi chi ${moneyTxt(amount)} • ${kidName(x.kidId)}${made ? `. Kỳ sau: hạn ${dmy(made.due)}` : ''}.`);
  }
  if (f.dataset.f === 'mem') {
    const rec = { name: d.name.trim(), color: d.color || MEMBER_COLORS[0] };
    if (id) Object.assign(member(id), rec); else S.members.push(Object.assign({ id: uid(), bookId: book() }, rec));
    save(); settingsModal(); render();
  }
});

/* ---------------- KHỞI ĐỘNG ---------------- */
render();
if (!S.settings.asked) welcomeModal();
// Cài như app (PWA) chỉ chạy được khi mở qua http/https; mở bằng file thì bỏ qua.
if (/^https?:$/.test(location.protocol)) {
  const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.appendChild(l);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
// Hằng ngày mở app: nếu có hoá đơn quá hạn thì báo một lần
setTimeout(() => { const od = dueItems().filter(r => dueInfo(r).d < 0).length; if (od && $('#modal').hidden) toast(`Có ${od} việc / hoá đơn / học phí quá hạn. Xem ở Lịch Nhắc.`); }, 900);
