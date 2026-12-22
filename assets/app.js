const DB_NAME = "camp_nav_v3_p0_db";
const DB_VERSION = 1;
const STORES = ["camps", "plans", "templates", "lists", "logs", "meta"];

const FACILITY_OPTIONS = [
  { id: "hot_water", label: "給湯", icon: "🚿" },
  { id: "onsen", label: "温泉", icon: "♨️" },
  { id: "power", label: "電源", icon: "🔌" },
  { id: "playground", label: "遊具", icon: "🛝" },
  { id: "trash", label: "ゴミ捨て", icon: "🗑️" },
  { id: "wifi", label: "Wi-Fi", icon: "📶" }
];

const DEFAULT_GEAR_ITEMS = [
  { name: "2ルームテント本体", qty: "", memo: "大型2ルーム前提", photoUrl: "" },
  { name: "グランドシート／インナーシート", qty: "", memo: "", photoUrl: "" },
  { name: "ペグ・ハンマー・ガイロープ", qty: "", memo: "", photoUrl: "" },
  { name: "寝袋", qty: "", memo: "季節に合わせて調整", photoUrl: "" },
  { name: "マット／コット・毛布", qty: "", memo: "", photoUrl: "" },
  { name: "テーブル・チェア", qty: "", memo: "", photoUrl: "" },
  { name: "LEDランタン・ライト・延長コード", qty: "", memo: "", photoUrl: "" },
  { name: "バーナー・鍋/マルチグリドル・食器類", qty: "", memo: "", photoUrl: "" },
  { name: "クーラーボックス・保冷剤", qty: "", memo: "", photoUrl: "" },
  { name: "焚き火台・ゴミ袋・救急/洗面", qty: "", memo: "", photoUrl: "" }
];

const PRESET_CAMPS = [
  { id: "camp-keigamaru", name: "経ヶ丸オートキャンプ場", area: "岡山県井原市笹賀町", lat: 34.623, lng: 133.479, driveMinutes: 45, checkIn: "15:00", checkOut: "14:00", feeEstimate: 4500, powerFee: "+¥1,000", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "playground"], cancelPolicy: "前日50%・当日100%", officialUrl: "https://www.ibarakankou.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: true, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "洗い場にお湯あり。大型遊具あり。電源追加料金は要確認。" },
  { id: "camp-hiruzen", name: "蒜山高原キャンプ場", area: "岡山県真庭市蒜山上福田", lat: 35.308, lng: 133.668, driveMinutes: 120, checkIn: "13:00", checkOut: "11:00", feeEstimate: 8000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "onsen"], cancelPolicy: "公式確認", officialUrl: "https://www.qkamura.or.jp/hiruzen/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: true, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "雪中キャンプ実績あり。周辺施設が充実。" },
  { id: "camp-tomsawyer", name: "トムソーヤ冒険村", area: "岡山県笠岡市美の浜", lat: 34.477, lng: 133.524, driveMinutes: 60, checkIn: "13:00", checkOut: "11:00", feeEstimate: 6000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 2, onsen: "近隣", playground: true, carEntry: true, winterOpen: false, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.tomsawyer.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "家族での体験キャンプに使いやすい。" },
  { id: "camp-yakage", name: "矢掛本陣憩いのキャンプ場", area: "岡山県小田郡矢掛町", lat: 34.633, lng: 133.596, driveMinutes: 55, checkIn: "13:00", checkOut: "11:00", feeEstimate: 4000, powerFee: "要確認", hotWater: false, power: false, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: false, winterOpen: false, facilities: ["onsen"], cancelPolicy: "公式確認", officialUrl: "https://yakage-kankou.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "アクセス良好。" },
  { id: "camp-hoshikukan", name: "星空間オートキャンプ場", area: "岡山県井原市美星町", lat: 34.688, lng: 133.553, driveMinutes: 65, checkIn: "13:00", checkOut: "11:00", feeEstimate: 6500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, facilities: ["hot_water", "power"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "星空観察が魅力。" },
  { id: "camp-bingo", name: "広島県立びんご運動公園オートキャンプ場", area: "広島県尾道市栗原町", lat: 34.432, lng: 133.199, driveMinutes: 40, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.bingo-sports.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "近場で動きやすい。" },
  { id: "camp-onomichi", name: "尾道市マリン・ユース・センター", area: "広島県尾道市向島町", lat: 34.377, lng: 133.214, driveMinutes: 45, checkIn: "14:00", checkOut: "10:00", feeEstimate: 4500, powerFee: "なし/要確認", hotWater: false, power: false, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: false, winterOpen: true, facilities: ["onsen"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 3, checkedAt: "2026-12-20", memo: "海辺のロケーション。" },
  { id: "camp-ashida", name: "芦田湖オートキャンプ場", area: "広島県府中市諸毛町", lat: 34.597, lng: 133.257, driveMinutes: 40, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: true, winterOpen: false, facilities: ["hot_water", "power"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "福山から近い湖畔キャンプ場。" },
  { id: "camp-yano", name: "矢野温泉公園四季の里", area: "広島県府中市上下町矢野", lat: 34.749, lng: 133.249, driveMinutes: 65, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "場内", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "onsen", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "温泉併設で冬も安心。" },
  { id: "camp-bihoku", name: "国営備北丘陵公園備北オートビレッジ", area: "広島県庄原市三日市町", lat: 34.872, lng: 133.063, driveMinutes: 95, checkIn: "14:00", checkOut: "11:00", feeEstimate: 7500, powerFee: "込み/要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.bihokupark.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "設備水準が高くファミリー向け。" },
  { id: "camp-onigadani", name: "ACN大鬼谷オートキャンプ場", area: "広島県庄原市高野町", lat: 35.025, lng: 133.058, driveMinutes: 115, checkIn: "13:00", checkOut: "11:00", feeEstimate: 8500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.onigadani.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "高規格で人気。" },
  { id: "camp-sakugi", name: "江の川カヌー公園さくぎ", area: "広島県三次市作木町", lat: 34.937, lng: 132.811, driveMinutes: 120, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", hotWater: true, power: false, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: true, winterOpen: false, facilities: ["hot_water"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "川遊び・カヌー候補。" },
  { id: "camp-takase", name: "鮎の里公園高瀬の湯", area: "広島県山県郡安芸太田町", lat: 34.614, lng: 132.273, driveMinutes: 155, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", hotWater: true, power: false, toiletLevel: 2, onsen: "場内", playground: false, carEntry: false, winterOpen: false, facilities: ["hot_water", "onsen"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "温泉近くでリフレッシュ。" },
  { id: "camp-sawada", name: "大山リゾート 沢田ベース", area: "鳥取県西伯郡伯耆町", lat: 35.349, lng: 133.504, driveMinutes: 145, checkIn: "13:00", checkOut: "11:00", feeEstimate: 8000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, facilities: ["hot_water", "power"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "大山エリア候補。" },
  { id: "camp-usagi", name: "出雲市うさぎ森林公園 夢の森うさぎ キャンプ村", area: "島根県出雲市佐田町", lat: 35.229, lng: 132.681, driveMinutes: 175, checkIn: "13:00", checkOut: "11:00", feeEstimate: 6000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 2, onsen: "近隣", playground: true, carEntry: true, winterOpen: false, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "森の中のキャンプ村。" },
  { id: "camp-shinji", name: "松江市宍道ふるさと森林公園", area: "島根県松江市宍道町", lat: 35.388, lng: 132.893, driveMinutes: 165, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: false, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "湖畔と森林の公園。" },
  { id: "camp-mazeonoka", name: "まぜのおかオートキャンプ場", area: "徳島県海部郡海陽町", lat: 33.635, lng: 134.339, driveMinutes: 210, checkIn: "13:00", checkOut: "11:00", feeEstimate: 7500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.mazeonoka.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "四国方面の定番候補。" },
  { id: "camp-setouchi-nf", name: "瀬戸内ナチュラルフィールド", area: "山口県周防大島町", lat: 33.903, lng: 132.275, driveMinutes: 135, checkIn: "13:00", checkOut: "11:00", feeEstimate: 7000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, facilities: ["hot_water", "power"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "瀬戸内ビュー候補。" },
  { id: "camp-outdoorfun", name: "OutdoorFunキャンプフィールド", area: "香川県三豊市", lat: 34.185, lng: 133.658, driveMinutes: 95, checkIn: "13:00", checkOut: "11:00", feeEstimate: 7000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, facilities: ["hot_water", "power"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", photos: [], isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "香川エリア候補。" }
];

const NAV_ITEMS = [
  { tab: "home", icon: "🏠", label: "ホーム" },
  { tab: "camps", icon: "⛺", label: "探す" },
  { tab: "plan", icon: "🗓️", label: "計画" },
  { tab: "lists", icon: "🛒", label: "持ち物/買" },
  { tab: "logs", icon: "📷", label: "記録" },
  { tab: "settings", icon: "⚙️", label: "設定" }
];

const TIME_OPTIONS = Array.from({ length: 25 }, (_, i) => i * 5);

const state = {
  tab: "home",
  db: null,
  camps: [], plans: [], templates: [], lists: [], logs: [],
  meta: {
    appTitle: "我が家のキャンプナビ",
    logoDataUrl: "",
    homeAddress: "",
    coverPhoto: "",
    prepMin: 60,
    bakeryStayMin: 20,
    shopMin: 15,
    restMin: 15,
    lastBackupAt: null,
    changesSinceBackup: 0,
    persistGranted: null,
    storageEstimate: null
  },
  filters: { q: "", sort: "drive", onlyFav: false, showExcluded: false, power: false, onsenOnly: false, winter: false },
  listTab: "gear",
  selectedPlanId: null
};

function uid(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
function esc(s = "") {
  return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}
function normalizeGearName(name = "") {
  return String(name).replace(/\s*[（(]?\s*(全部一式|一式|\d+人分)\s*[）)]?/g, "").trim();
}
function getCampFacilityIds(c) {
  const set = new Set(Array.isArray(c.facilities) ? c.facilities : []);
  if (c.hotWater) set.add("hot_water");
  if (c.power) set.add("power");
  if (c.onsen && c.onsen !== "なし") set.add("onsen");
  if (c.playground) set.add("playground");
  return Array.from(set);
}
function buildGoogleMapsRouteUrl(destination) {
  const origin = encodeURIComponent(state.meta.homeAddress || "広島県福山市");
  const dest = encodeURIComponent(destination || "");
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=driving`;
}
function buildYahooWeatherUrl(areaQuery) {
  const q = encodeURIComponent(areaQuery || state.meta.homeAddress || "福山市");
  return `https://weather.yahoo.co.jp/weather/search/?ei=UTF-8&p=${q}`;
}
function formatStayRange(startDateStr, nights = 1) {
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  const start = new Date(`${startDateStr || new Date().toISOString().slice(0, 10)}T00:00:00`);
  const stayNights = Math.max(1, Number(nights || 1));
  const end = new Date(start);
  end.setDate(start.getDate() + stayNights);
  const fmt = (d) => `${d.getMonth() + 1}月${d.getDate()}日（${weekdays[d.getDay()]}）`;
  return `${fmt(start)}〜${fmt(end)} ${stayNights}泊`;
}
function splitVoiceItems(text = "") {
  return text
    .replace(/[、,，・／/]/g, " ")
    .replace(/\s*(と|とか|あと|それから|、)\s*/g, " ")
    .replace(/と$/g, "")
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
function getCampPhotos(c) {
  if (Array.isArray(c.photos) && c.photos.length) return c.photos.slice(0, 5);
  const seed = encodeURIComponent(c.name || "camp");
  const colors = ["2d5a43", "5c4332", "3a5e4a", "4a5b66", "6b4e3d"];
  const labels = [seed, "サイト雰囲気", "水回り・設備", "周辺・景色", "ファミリー向け"];
  return colors.map((col, idx) =>
    `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 320'%3E%3Crect width='600' height='320' fill='%23${col}'/%3E%3Ctext x='50%25' y='48%25' dominant-baseline='middle' text-anchor='middle' fill='%23fbf9f5' font-size='26' font-family='sans-serif'%3E${idx === 0 ? "%E2%9B%BA " : ""}${labels[idx]} (${idx + 1}/5)%3C/text%3E%3C/svg%3E`
  );
}
function toiletLabel(level) {
  if (level === 3) return "トイレ綺麗";
  if (level === 1) return "トイレ△";
  return "トイレ普通";
}
function weatherText(code) {
  if (code === 0) return "☀️ 快晴";
  if ([1, 2, 3].includes(code)) return "⛅ 晴れ/曇り";
  if ([45, 48].includes(code)) return "🌫 霧";
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "🌧 雨";
  if ([71, 73, 75, 85, 86].includes(code)) return "❄️ 雪";
  if ([95, 96, 99].includes(code)) return "⛈ 雷雨";
  return "🌤 天気";
}
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      STORES.forEach((name) => {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: "id" });
      });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
function getAll(storeName) {
  return new Promise((resolve, reject) => {
    const tx = state.db.transaction(storeName, "readonly");
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}
function putItem(storeName, item) {
  return new Promise((resolve, reject) => {
    const tx = state.db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
function delItem(storeName, id) {
  return new Promise((resolve, reject) => {
    const tx = state.db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
async function markChange() {
  state.meta.changesSinceBackup = (state.meta.changesSinceBackup || 0) + 1;
  await putItem("meta", { id: "settings", ...state.meta });
}
function compressImage(file, maxEdge = 960, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
function openLightbox(src, options = {}) {
  document.querySelectorAll(".lightbox-dialog").forEach((el) => {
    try { el.close(); } catch (_) {}
    el.remove();
  });
  const dlg = document.createElement("dialog");
  dlg.className = "lightbox-dialog";
  dlg.innerHTML = `
    ${src ? `<img src="${src}" alt="拡大写真">` : `<div class="cover-placeholder" style="color:#fff;">写真は未設定です</div>`}
    <div class="lightbox-actions">
      ${options.onReplace ? `<label class="btn btn-sm">📷 変更<input type="file" id="lbReplaceInput" accept="image/*" hidden></label>` : ""}
      ${options.onDelete && src ? `<button type="button" class="btn btn-sm btn-danger" id="lbDeleteBtn">🗑 削除</button>` : ""}
      <button type="button" class="btn btn-sm btn-outline" id="lbCloseBtn">閉じる</button>
    </div>
  `;
  document.body.appendChild(dlg);
  dlg.showModal();
  const close = () => { try { dlg.close(); } catch (_) {} dlg.remove(); };
  dlg.onclick = (e) => { if (e.target === dlg || e.target.tagName === "IMG") close(); };
  dlg.querySelector("#lbCloseBtn").onclick = close;
  if (options.onReplace) {
    dlg.querySelector("#lbReplaceInput").onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      await options.onReplace(file);
      close();
    };
  }
  if (options.onDelete) {
    dlg.querySelector("#lbDeleteBtn").onclick = async () => { await options.onDelete(); close(); };
  }
}
function renderHeaderBrand() {
  const titleEl = document.querySelector(".app-title");
  if (titleEl) {
    const title = esc(state.meta.appTitle || "我が家のキャンプナビ");
    const logo = state.meta.logoDataUrl
      ? `<img src="${state.meta.logoDataUrl}" alt="ロゴ" class="app-header__logo">`
      : "";
    titleEl.innerHTML = `<span class="app-header__brand">${logo}<span class="app-header__title">${title}</span></span>`;
  }
}
function renderCoverBanner() {
  const banner = document.getElementById("backupBanner");
  if (!banner) return;
  banner.className = "cover-box";
  banner.classList.remove("hidden");
  banner.innerHTML = state.meta.coverPhoto
    ? `<img src="${state.meta.coverPhoto}" alt="カバー写真">`
    : `<div class="cover-placeholder">⛺ タップしてお気に入りのキャンプ写真をカバーに設定</div>`;
  banner.onclick = () => openLightbox(state.meta.coverPhoto, {
    onReplace: async (file) => {
      state.meta.coverPhoto = await compressImage(file, 1280, 0.78);
      await putItem("meta", { id: "settings", ...state.meta });
      renderCoverBanner();
    },
    onDelete: async () => {
      state.meta.coverPhoto = "";
      await putItem("meta", { id: "settings", ...state.meta });
      renderCoverBanner();
    }
  });
}
function setupBottomNav() {
  const nav = document.querySelector(".bottom-nav");
  if (!nav) return;
  nav.innerHTML = NAV_ITEMS.map((item) => `
    <button type="button" class="nav-btn ${state.tab === item.tab ? "active" : ""}" data-tab="${item.tab}">
      <span class="nav-ico">${item.icon}</span>
      <span>${item.label}</span>
    </button>
  `).join("");
  nav.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tab = btn.dataset.tab;
      setupBottomNav();
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  });
}
async function init() {
  state.db = await openDB();
  const [camps, plans, templates, lists, logs, metaRows] = await Promise.all(STORES.map(getAll));
  state.camps = camps.map((c) => ({ ...c, facilities: getCampFacilityIds(c) }));
  state.plans = plans;
  state.templates = templates.map((t) => ({ ...t, name: normalizeGearName(t.name), qty: "", photoUrl: t.photoUrl || "" }));
  state.lists = lists;
  state.logs = logs;
  const savedMeta = metaRows.find((r) => r.id === "settings");
  if (savedMeta) state.meta = { ...state.meta, ...savedMeta };
  const isOnlySample = state.camps.length === 0 || state.camps.every((c) => String(c.id).startsWith("camp-sample-"));
  if (isOnlySample) {
    for (const c of PRESET_CAMPS) await putItem("camps", c);
    state.camps = [...PRESET_CAMPS];
  }
  if (state.templates.length === 0) {
    const seeded = DEFAULT_GEAR_ITEMS.map((t, i) => ({ id: `gear-${i + 1}`, name: t.name, qty: "", memo: t.memo, photoUrl: "", checked: false }));
    for (const t of seeded) await putItem("templates", t);
    state.templates = seeded;
  }
  if (state.plans.length === 0) {
    const c0 = state.camps[0];
    const p = {
      id: "plan-default", title: c0?.name || "次回ファミリーキャンプ", campId: c0?.id || "", campName: c0?.name || "未選択",
      area: c0?.area || "", date: new Date().toISOString().slice(0, 10), nights: 1, checkIn: c0?.checkIn || "15:00",
      checkOut: c0?.checkOut || "14:00", cancelPolicy: c0?.cancelPolicy || "要確認", onsen: c0?.onsen || "なし",
      power: Boolean(c0?.power), winterOpen: Boolean(c0?.winterOpen), memo: c0?.memo || "",
      breakfast: "bakery", bakeryMin: 20, lunch: "shop", lunchMin: 15, extraLabel: "", extraMin: 0,
      driveToCampMin: c0?.driveMinutes || 45, manualOverrides: {}
    };
    await putItem("plans", p);
    state.plans = [p];
  }
  state.selectedPlanId = state.plans[0]?.id || null;
  if (navigator.storage?.persist) state.meta.persistGranted = await navigator.storage.persist().catch(() => null);
  if (navigator.storage?.estimate) state.meta.storageEstimate = await navigator.storage.estimate().catch(() => null);
  await putItem("meta", { id: "settings", ...state.meta });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);
  updateOnlineStatus();
  setupBottomNav();
  document.getElementById("quickBackupBtn")?.addEventListener("click", exportJSON);
  render();
}
function updateOnlineStatus() {
  const el = document.getElementById("statusLine");
  if (!el) return;
  el.textContent = navigator.onLine ? "オンライン・ローカル保存" : "オフライン中・ローカル保存で編集可能";
}
function computeSchedule(plan) {
  const toMin = (t) => { const [h, m] = (t || "13:00").split(":").map(Number); return h * 60 + m; };
  const toStr = (m) => { const norm = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(norm / 60)).padStart(2, "0")}:${String(norm % 60).padStart(2, "0")}`; };
  const checkInMin = toMin(plan.checkIn || "13:00");
  const drive = Number(plan.driveToCampMin || 90);
  const bakery = plan.breakfast === "home" ? 0 : Number(plan.bakeryMin ?? state.meta.bakeryStayMin ?? 20);
  const lunch = plan.lunch === "none" ? 0 : Number(plan.lunchMin ?? state.meta.shopMin ?? 15);
  const extra = Number(plan.extraMin || 0);
  const rest = Number(state.meta.restMin ||
