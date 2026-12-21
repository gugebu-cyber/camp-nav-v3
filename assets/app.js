const DB_NAME = "camp_nav_v3_p0_db";
const DB_VERSION = 1;
const STORES = ["camps", "plans", "templates", "lists", "logs", "meta"];

const DEFAULT_TEMPLATE_ITEMS = [
  { category: "テント・タープなど", name: "2ルームテント本体", qty: "1式", memo: "大型2ルーム前提" },
  { category: "テント・タープなど", name: "グランドシート／インナーシート", qty: "1式", memo: "" },
  { category: "テント・タープなど", name: "ペグ・ハンマー・ガイロープ", qty: "1式", memo: "" },
  { category: "寝具・マット", name: "寝袋（大人2・子ども1）", qty: "3人分", memo: "季節に合わせて調整" },
  { category: "寝具・マット", name: "マット／コット・毛布", qty: "3人分", memo: "" },
  { category: "テーブル・チェア", name: "テーブル・チェア（3人分）", qty: "1式", memo: "" },
  { category: "ランタン・照明・電源", name: "LEDランタン・ライト・延長コード", qty: "1式", memo: "" },
  { category: "調理器具・食器類", name: "バーナー・鍋/グリドル・食器類", qty: "3人分", memo: "" },
  { category: "クーラーボックス", name: "クーラーボックス・保冷剤", qty: "1〜2個", memo: "" },
  { category: "その他キャンプ用品", name: "焚き火台・ゴミ袋・救急/洗面", qty: "1式", memo: "" }
];

// ユーザー指定19件（ペット項目なし・なっぷ参照の設備/料金/リンク枠）
const PRESET_CAMPS = [
  { id: "camp-keigamaru", name: "経ヶ丸オートキャンプ場", area: "岡山県井原市笹賀町", lat: 34.623, lng: 133.479, driveMinutes: 45, checkIn: "15:00", checkOut: "14:00", feeEstimate: 4500, powerFee: "+¥1,000", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, cancelPolicy: "前日50%・当日100%", officialUrl: "https://www.ibarakankou.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: true, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "洗い場にお湯あり。大型遊具あり。電源追加料金は要確認。" },
  { id: "camp-hiruzen", name: "蒜山高原キャンプ場", area: "岡山県真庭市蒜山上福田", lat: 35.308, lng: 133.668, driveMinutes: 120, checkIn: "13:00", checkOut: "11:00", feeEstimate: 8000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, cancelPolicy: "公式確認", officialUrl: "https://www.qkamura.or.jp/hiruzen/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: true, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "雪中キャンプ実績あり。周辺施設が充実。" },
  { id: "camp-tomsawyer", name: "トムソーヤ冒険村", area: "岡山県笠岡市美の浜", lat: 34.477, lng: 133.524, driveMinutes: 60, checkIn: "13:00", checkOut: "11:00", feeEstimate: 6000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 2, onsen: "近隣", playground: true, carEntry: true, winterOpen: false, cancelPolicy: "公式確認", officialUrl: "https://www.tomsawyer.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "家族での体験キャンプに使いやすい。" },
  { id: "camp-yakage", name: "矢掛本陣憩いのキャンプ場", area: "岡山県小田郡矢掛町", lat: 34.633, lng: 133.596, driveMinutes: 55, checkIn: "13:00", checkOut: "11:00", feeEstimate: 4000, powerFee: "要確認", hotWater: false, power: false, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: false, winterOpen: false, cancelPolicy: "公式確認", officialUrl: "https://yakage-kankou.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "アクセス良好。" },
  { id: "camp-hoshikukan", name: "星空間オートキャンプ場", area: "岡山県井原市美星町", lat: 34.688, lng: 133.553, driveMinutes: 65, checkIn: "13:00", checkOut: "11:00", feeEstimate: 6500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "星空観察が魅力。" },
  { id: "camp-bingo", name: "広島県立びんご運動公園オートキャンプ場", area: "広島県尾道市栗原町", lat: 34.432, lng: 133.199, driveMinutes: 40, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, cancelPolicy: "公式確認", officialUrl: "https://www.bingo-sports.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "近場で動きやすい。" },
  { id: "camp-onomichi", name: "尾道市マリン・ユース・センター", area: "広島県尾道市向島町", lat: 34.377, lng: 133.214, driveMinutes: 45, checkIn: "14:00", checkOut: "10:00", feeEstimate: 4500, powerFee: "なし/要確認", hotWater: false, power: false, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: false, winterOpen: true, cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 3, checkedAt: "2026-12-20", memo: "海辺のロケーション。" },
  { id: "camp-ashida", name: "芦田湖オートキャンプ場", area: "広島県府中市諸毛町", lat: 34.597, lng: 133.257, driveMinutes: 40, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: true, winterOpen: false, cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "福山から近い湖畔キャンプ場。" },
  { id: "camp-yano", name: "矢野温泉公園四季の里", area: "広島県府中市上下町矢野", lat: 34.749, lng: 133.249, driveMinutes: 65, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "場内", playground: true, carEntry: true, winterOpen: true, cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "温泉併設で冬も安心。" },
  { id: "camp-bihoku", name: "国営備北丘陵公園備北オートビレッジ", area: "広島県庄原市三日市町", lat: 34.872, lng: 133.063, driveMinutes: 95, checkIn: "14:00", checkOut: "11:00", feeEstimate: 7500, powerFee: "込み/要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, cancelPolicy: "公式確認", officialUrl: "https://www.bihokupark.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "設備水準が高くファミリー向け。" },
  { id: "camp-onigadani", name: "ACN大鬼谷オートキャンプ場", area: "広島県庄原市高野町", lat: 35.025, lng: 133.058, driveMinutes: 115, checkIn: "13:00", checkOut: "11:00", feeEstimate: 8500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, cancelPolicy: "公式確認", officialUrl: "https://www.onigadani.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "高規格で人気。" },
  { id: "camp-sakugi", name: "江の川カヌー公園さくぎ", area: "広島県三次市作木町", lat: 34.937, lng: 132.811, driveMinutes: 120, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", hotWater: true, power: false, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: true, winterOpen: false, cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "川遊び・カヌー候補。" },
  { id: "camp-takase", name: "鮎の里公園高瀬の湯", area: "広島県山県郡安芸太田町", lat: 34.614, lng: 132.273, driveMinutes: 155, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", hotWater: true, power: false, toiletLevel: 2, onsen: "場内", playground: false, carEntry: false, winterOpen: false, cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "温泉近くでリフレッシュ。" },
  { id: "camp-sawada", name: "大山リゾート 沢田ベース", area: "鳥取県西伯郡伯耆町", lat: 35.349, lng: 133.504, driveMinutes: 145, checkIn: "13:00", checkOut: "11:00", feeEstimate: 8000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "大山エリア候補。" },
  { id: "camp-usagi", name: "出雲市うさぎ森林公園 夢の森うさぎ キャンプ村", area: "島根県出雲市佐田町", lat: 35.229, lng: 132.681, driveMinutes: 175, checkIn: "13:00", checkOut: "11:00", feeEstimate: 6000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 2, onsen: "近隣", playground: true, carEntry: true, winterOpen: false, cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "森の中のキャンプ村。" },
  { id: "camp-shinji", name: "松江市宍道ふるさと森林公園", area: "島根県松江市宍道町", lat: 35.388, lng: 132.893, driveMinutes: 165, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: false, cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "湖畔と森林の公園。" },
  { id: "camp-mazeonoka", name: "まぜのおかオートキャンプ場", area: "徳島県海部郡海陽町", lat: 33.635, lng: 134.339, driveMinutes: 210, checkIn: "13:00", checkOut: "11:00", feeEstimate: 7500, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, cancelPolicy: "公式確認", officialUrl: "https://www.mazeonoka.jp/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "四国方面の定番候補。" },
  { id: "camp-setouchi-nf", name: "瀬戸内ナチュラルフィールド", area: "山口県周防大島町", lat: 33.903, lng: 132.275, driveMinutes: 135, checkIn: "13:00", checkOut: "11:00", feeEstimate: 7000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "瀬戸内ビュー候補。" },
  { id: "camp-outdoorfun", name: "OutdoorFunキャンプフィールド", area: "香川県三豊市", lat: 34.185, lng: 133.658, driveMinutes: 95, checkIn: "13:00", checkOut: "11:00", feeEstimate: 7000, powerFee: "要確認", hotWater: true, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", siteMapPhoto: "", isFavorite: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "香川エリア候補。" }
];

const NAV_ITEMS = [
  { tab: "home", icon: "🏠", label: "ホーム" },
  { tab: "camps", icon: "⛺", label: "探す" },
  { tab: "plan", icon: "🗓️", label: "計画" },
  { tab: "lists", icon: "🛒", label: "持ち物/買" },
  { tab: "logs", icon: "📷", label: "記録" },
  { tab: "settings", icon: "⚙️", label: "設定" }
];

const state = {
  tab: "home",
  db: null,
  camps: [], plans: [], templates: [], lists: [], logs: [],
  meta: {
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
  listTab: "shopping",
  selectedPlanId: null
};

function uid(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
function esc(s = "") {
  return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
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
  if (Array.isArray(c.photos) && c.photos.length) return c.photos;
  const seed = encodeURIComponent(c.name || "camp");
  return [
    `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 320'%3E%3Crect width='600' height='320' fill='%232d5a43'/%3E%3Ctext x='50%25' y='48%25' dominant-baseline='middle' text-anchor='middle' fill='%23fbf9f5' font-size='28' font-family='sans-serif'%3E%E2%9B%BA ${seed}%3C/text%3E%3C/svg%3E`,
    `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 320'%3E%3Crect width='600' height='320' fill='%235c4332'/%3E%3Ctext x='50%25' y='48%25' dominant-baseline='middle' text-anchor='middle' fill='%23fbf9f5' font-size='24' font-family='sans-serif'%3E%E3%82%B5%E3%82%A4%E3%83%88%E3%83%BB%E8%A8%AD%E5%82%99%E3%82%A4%E3%83%A1%E3%83%BC%E3%82%B8%3C/text%3E%3C/svg%3E`
  ];
}

function toiletLabel(level) {
  if (level === 3) return "トイレ綺麗";
  if (level === 1) return "トイレ△";
  return "トイレ普通";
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
  document.querySelectorAll(".lightbox").forEach((el) => el.remove());
  const el = document.createElement("div");
  el.className = "lightbox";
  el.innerHTML = `
    ${src ? `<img src="${src}" alt="拡大写真">` : `<div class="cover-placeholder" style="color:#fff;">カバー写真は未設定です</div>`}
    <div class="lightbox-actions">
      ${options.onReplace ? `<label class="btn btn-sm">📷 変更<input type="file" id="lbReplaceInput" accept="image/*" hidden></label>` : ""}
      ${options.onDelete && src ? `<button type="button" class="btn btn-sm btn-danger" id="lbDeleteBtn">🗑 削除</button>` : ""}
      <button type="button" class="btn btn-sm btn-outline" id="lbCloseBtn">閉じる</button>
    </div>
  `;
  el.onclick = (e) => { if (e.target === el) el.remove(); };
  document.body.appendChild(el);

  document.getElementById("lbCloseBtn").onclick = () => el.remove();
  if (options.onReplace) {
    document.getElementById("lbReplaceInput").onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      await options.onReplace(file);
      el.remove();
    };
  }
  if (options.onDelete) {
    document.getElementById("lbDeleteBtn").onclick = async () => {
      await options.onDelete();
      el.remove();
    };
  }
}

function renderCoverBanner() {
  const banner = document.getElementById("backupBanner");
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
  state.camps = camps;
  state.plans = plans;
  state.templates = templates;
  state.lists = lists;
  state.logs = logs;

  const savedMeta = metaRows.find((r) => r.id === "settings");
  if (savedMeta) state.meta = { ...state.meta, ...savedMeta };

  // 初回またはサンプルのみの場合は19件のプリセットを投入
  const isOnlySample = state.camps.length === 0 || state.camps.every((c) => String(c.id).startsWith("camp-sample-"));
  if (isOnlySample) {
    for (const c of PRESET_CAMPS) await putItem("camps", c);
    state.camps = [...PRESET_CAMPS];
  }
  if (state.templates.length === 0) {
    const seeded = DEFAULT_TEMPLATE_ITEMS.map((t, i) => ({ id: `tpl-${i + 1}`, ...t }));
    for (const t of seeded) await putItem("templates", t);
    state.templates = seeded;
  }
  if (state.plans.length === 0) {
    const c0 = state.camps[0];
    const p = {
      id: "plan-default",
      title: c0?.name || "次回ファミリーキャンプ",
      campId: c0?.id || "",
      campName: c0?.name || "未選択",
      area: c0?.area || "",
      date: new Date().toISOString().slice(0, 10),
      nights: 1,
      checkIn: c0?.checkIn || "15:00",
      checkOut: c0?.checkOut || "14:00",
      cancelPolicy: c0?.cancelPolicy || "要確認",
      onsen: c0?.onsen || "なし",
      power: Boolean(c0?.power),
      winterOpen: Boolean(c0?.winterOpen),
      memo: c0?.memo || "",
      breakfast: "bakery",
      lunch: "shop",
      driveToCampMin: c0?.driveMinutes || 45,
      manualOverrides: {}
    };
    await putItem("plans", p);
    state.plans = [p];
  }
  state.selectedPlanId = state.plans[0].id;

  if (navigator.storage?.persist) state.meta.persistGranted = await navigator.storage.persist();
  if (navigator.storage?.estimate) state.meta.storageEstimate = await navigator.storage.estimate();
  await putItem("meta", { id: "settings", ...state.meta });

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);
  updateOnlineStatus();

  setupBottomNav();
  document.getElementById("quickBackupBtn").addEventListener("click", exportJSON);
  render();
}

function updateOnlineStatus() {
  const el = document.getElementById("statusLine");
  el.textContent = navigator.onLine
    ? "オンライン・ローカル保存（地図表示可）"
    : "オフライン中・ローカル保存で編集可能";
}

function computeSchedule(plan) {
  const toMin = (t) => { const [h, m] = (t || "13:00").split(":").map(Number); return h * 60 + m; };
  const toStr = (m) => {
    const norm = ((m % 1440) + 1440) % 1440;
    return `${String(Math.floor(norm / 60)).padStart(2, "0")}:${String(norm % 60).padStart(2, "0")}`;
  };
  const checkInMin = toMin(plan.checkIn || "13:00");
  const drive = Number(plan.driveToCampMin || 90);
  const bakery = (plan.breakfast === "bakery" || plan.breakfast === "shop") ? 20 : 0;
  const shop = plan.lunch === "shop" ? 15 : 0;
  const rest = Number(state.meta.restMin || 15);
  const prep = Number(state.meta.prepMin || 60);

  const autoDepart = checkInMin - drive - bakery - shop - rest;
  const autoWake = autoDepart - prep;
  const ov = plan.manualOverrides || {};
  const depart = ov.depart || toStr(autoDepart);
  const wake = ov.wake || toStr(autoWake);
  const limitDepart = toStr(checkInMin - drive);
  const isLate = toMin(depart) > toMin(limitDepart);

  return { wake, depart, limitDepart, isLate, bakery, shop };
}

function render() {
  renderCoverBanner();
  const root = document.getElementById("viewRoot");
  if (state.tab === "home") renderHome(root);
  if (state.tab === "camps") renderCamps(root);
  if (state.tab === "plan") renderPlan(root);
  if (state.tab === "lists") renderLists(root);
  if (state.tab === "logs") renderLogs(root);
  if (state.tab === "settings") renderSettings(root);
}

function renderHome(root) {
  const plan = state.plans.find((p) => p.id === state.selectedPlanId) || state.plans[0];
  const sch = plan ? computeSchedule(plan) : null;
  const camp = plan ? state.camps.find((c) => c.id === plan.campId) : null;
  const campName = plan?.campName || camp?.name || plan?.title || "未設定";
  const area = plan?.area || camp?.area || "";
  const checkIn = plan?.checkIn || camp?.checkIn || "13:00";
  const checkOut = plan?.checkOut || camp?.checkOut || "11:00";
  const onsen = plan?.onsen || camp?.onsen || "なし";
  const power = plan?.power ?? camp?.power ?? false;
  const winter = plan?.winterOpen ?? camp?.winterOpen ?? false;
  const cancelPolicy = plan?.cancelPolicy || camp?.cancelPolicy || "要確認";
  const memo = plan?.memo || camp?.memo || "メモなし";
  const equipIcons = [onsen && onsen !== "なし" ? `♨️(${onsen})` : "", power ? "🔌電源" : "", winter ? "❄️冬営業" : ""].filter(Boolean).join(" / ") || "設備未設定";
  const origin = encodeURIComponent(state.meta.homeAddress || "広島県福山市");
  const dest = encodeURIComponent(`${campName} ${area}`);
  const gmapUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}`;

  const favs = state.camps.filter((c) => !c.isExcluded && c.isFavorite);
  root.innerHTML = `
    <div class="card">
      <h2>次回のキャンプ予定</h2>
      ${plan ? `
        <p style="margin:0 0 6px;font-size:1.05rem;"><strong>${esc(campName)}</strong></p>
        <div class="highlight-box">
          <div class="schedule-row"><span>起床目安</span><span class="schedule-time">${sch.wake}</span></div>
          <div class="schedule-row"><span>出発目安</span><span class="schedule-time">${sch.depart}</span></div>
          <div class="${sch.isLate ? "limit-warn" : "muted"}">最終出発リミット：${sch.limitDepart} ${sch.isLate ? "⚠ 遅刻注意" : ""}</div>
        </div>
        <div class="detail-list">
          <div class="detail-row"><span class="detail-key">日程</span><span class="detail-val">${esc(plan.date)}（${plan.nights || 1}泊）</span></div>
          <div class="detail-row"><span class="detail-key">チェックイン / アウト</span><span class="detail-val">${esc(checkIn)} / ${esc(checkOut)}</span></div>
          <div class="detail-row"><span class="detail-key">ルート目安</span><span class="detail-val">約${plan.driveToCampMin || 90}分（立ち寄り: パン/途 +${sch.bakery}分, ス +${sch.shop}分）</span></div>
          <div class="detail-row"><span class="detail-key">設備</span><span class="detail-val">${esc(equipIcons)}</span></div>
          <div class="detail-row"><span class="detail-key">キャンセル料</span><span class="detail-val">${esc(cancelPolicy)}</span></div>
        </div>
        <div class="memo-box">
          <div class="memo-box-title">📝 我が家メモ</div>
          <p>${esc(memo)}</p>
        </div>
        <div class="row" style="margin-top:10px;">
          <a class="btn btn-sm btn-outline" href="${gmapUrl}" target="_blank" rel="noopener">Googleマップ経路</a>
        </div>
      ` : "<p class='muted'>計画未登録</p>"}
    </div>
    <div class="card">
      <h2>お気に入りキャンプ場（${favs.length}件）</h2>
      ${favs.length ? favs.map((c) => `<div class="list-item"><span>${esc(c.name)}</span><span class="badge">車目安 ${c.driveMinutes}分</span></div>`).join("") : "<p class='muted'>お気に入りはまだありません。</p>"}
    </div>
    <div class="card">
      <h2>最近の記録（${state.logs.length}件）</h2>
      ${state.logs.slice(0, 3).map((l) => `<div class="list-item"><span>${esc(l.date)} ${esc(l.campName || "")}</span><span class="badge">写真 ${(l.photos || []).length}枚</span></div>`).join("") || "<p class='muted'>記録はまだありません。</p>"}
    </div>
  `;
}

function renderCamps(root) {
  const f = state.filters;
  let items = state.camps.filter((c) => {
    if (!f.showExcluded && c.isExcluded) return false;
    if (f.onlyFav && !c.isFavorite) return false;
    if (f.power && !c.power) return false;
    if (f.onsenOnly && (!c.onsen || c.onsen === "なし")) return false;
    if (f.winter && !c.winterOpen) return false;
    if (f.q && !`${c.name} ${c.area}`.toLowerCase().includes(f.q.toLowerCase())) return false;
    return true;
  });
  if (f.sort === "drive") items.sort((a, b) => a.driveMinutes - b.driveMinutes);
  if (f.sort === "rating") items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  if (f.sort === "fee") items.sort((a, b) => (a.feeEstimate || 0) - (b.feeEstimate || 0));

  root.innerHTML = `
    <div class="card">
      <div class="row" style="justify-content:space-between;">
        <h2 style="margin:0;">キャンプ場を探す（${items.length}件）</h2>
        <button type="button" class="btn btn-sm" id="addCampBtn">+ 追加</button>
      </div>
      <div class="grid-2" style="margin-top:8px;">
        <input id="campQ" placeholder="名称・エリア検索" value="${esc(f.q)}">
        <select id="campSort">
          <option value="drive" ${f.sort === "drive" ? "selected" : ""}>車目安が短い順</option>
          <option value="rating" ${f.sort === "rating" ? "selected" : ""}>星評価が高い順</option>
          <option value="fee" ${f.sort === "fee" ? "selected" : ""}>概算料金が安い順</option>
        </select>
      </div>
      <div class="row" style="margin-top:8px;">
        <label class="row" style="margin:0;"><input type="checkbox" id="fFav" ${f.onlyFav ? "checked" : ""}>★お気に入り</label>
        <label class="row" style="margin:0;"><input type="checkbox" id="fPower" ${f.power ? "checked" : ""}>🔌電源</label>
        <label class="row" style="margin:0;"><input type="checkbox" id="fOnsen" ${f.onsenOnly ? "checked" : ""}>♨️温泉</label>
        <label class="row" style="margin:0;"><input type="checkbox" id="fWinter" ${f.winter ? "checked" : ""}>❄️冬営業</label>
        <label class="row" style="margin:0;"><input type="checkbox" id="fExcl" ${f.showExcluded ? "checked" : ""}>非表示も表示</label>
      </div>
      <div id="mapBox"></div>
      <p class="muted" style="margin:0;">※ピンまたはカードをタップすると詳細・公式サイト・なっぷ・場内マップが開きます。</p>
    </div>
    ${items.map((c) => {
      const photos = getCampPhotos(c);
      const chips = [
        c.hotWater ? `<span class="fac-chip ok">♨️ お湯/給湯</span>` : "",
        c.power ? `<span class="fac-chip ok">🔌 電源可</span>` : "",
        `<span class="fac-chip ${c.toiletLevel === 3 ? "ok" : ""}">🚻 ${toiletLabel(c.toiletLevel)}</span>`,
        c.onsen && c.onsen !== "なし" ? `<span class="fac-chip">🛁 ${esc(c.onsen)}温泉</span>` : "",
        c.playground ? `<span class="fac-chip">🛝 遊具</span>` : "",
        c.carEntry ? `<span class="fac-chip">🚗 乗入可</span>` : "",
        c.winterOpen ? `<span class="fac-chip">❄️ 冬営業</span>` : ""
      ].filter(Boolean).join("");

      return `
        <div class="card card-tap" data-open-camp="${c.id}">
          <div class="photo-carousel">
            ${photos.map((src) => `<img src="${src}" alt="${esc(c.name)}">`).join("")}
          </div>
          <div class="row" style="justify-content:space-between;align-items:flex-start;">
            <div>
              <strong style="font-size:1.02rem;">${c.isFavorite ? "★ " : ""}${esc(c.name)}</strong>
              <div class="muted">${esc(c.area || "")}${c.isExcluded ? "（非表示中）" : ""}</div>
            </div>
            <span class="badge badge-green">🚗 約${c.driveMinutes}分</span>
          </div>
          <div class="row" style="margin-top:6px;">
            <span class="badge">IN ${esc(c.checkIn || "13:00")} / OUT ${esc(c.checkOut || "11:00")}</span>
          </div>
          <div class="icon-row">${chips}</div>
          <div class="price-line">概算：¥${Number(c.feeEstimate || 0).toLocaleString()}（電源 ${esc(c.powerFee || "要確認")}）</div>
        </div>
      `;
    }).join("")}
  `;

  window.__openCampDetailFromMap = (id) => openCampDetailModal(id);

  if (window.L && navigator.onLine) {
    const map = L.map("mapBox").setView([34.85, 133.35], 8);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors", maxZoom: 18 }).addTo(map);
    items.filter((c) => c.lat && c.lng).forEach((c) => {
      L.marker([c.lat, c.lng]).addTo(map).bindPopup(
        `<strong>${esc(c.name)}</strong><br>車目安 ${c.driveMinutes}分<br><button type="button" onclick="window.__openCampDetailFromMap('${c.id}')">詳細を見る</button>`
      );
    });
  }

  document.getElementById("campQ").oninput = (e) => { f.q = e.target.value; renderCamps(root); };
  document.getElementById("campSort").onchange = (e) => { f.sort = e.target.value; renderCamps(root); };
  [["fFav","onlyFav"],["fPower","power"],["fOnsen","onsenOnly"],["fWinter","winter"],["fExcl","showExcluded"]].forEach(([id, key]) => {
    document.getElementById(id).onchange = (e) => { f[key] = e.target.checked; renderCamps(root); };
  });
  document.getElementById("addCampBtn").onclick = () => openCampEditModal();
  root.querySelectorAll("[data-open-camp]").forEach((el) => {
    el.onclick = () => openCampDetailModal(el.dataset.openCamp);
  });
}

function openCampDetailModal(campId) {
  const c = state.camps.find((x) => x.id === campId);
  if (!c) return;
  const origin = encodeURIComponent(state.meta.homeAddress || "広島県福山市");
  const dest = encodeURIComponent(`${c.name} ${c.area || ""}`);
  const gmapUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}`;
  const dlg = document.getElementById("modalDialog");
  const box = document.getElementById("modalContent");
  box.innerHTML = `
    <h3>${esc(c.name)}</h3>
    <p class="muted">${esc(c.area || "")} / 概算 ¥${Number(c.feeEstimate || 0).toLocaleString()}（電源 ${esc(c.powerFee || "要確認")}）</p>
    <div class="highlight-box">
      <div class="schedule-row"><span>チェックイン / アウト</span><strong>${esc(c.checkIn || "13:00")} / ${esc(c.checkOut || "11:00")}</strong></div>
      <div class="schedule-row"><span>所要時間目安</span><strong>約${c.driveMinutes}分</strong></div>
      <div class="schedule-row"><span>トイレ清潔度</span><strong>${toiletLabel(c.toiletLevel)}</strong></div>
      <div class="schedule-row"><span>お湯・設備</span><strong>${c.hotWater ? "♨️お湯あり " : ""}${c.power ? "🔌電源可 " : ""}${c.carEntry ? "🚗乗入可 " : ""}${c.winterOpen ? "❄️冬営業" : ""}</strong></div>
      <div class="schedule-row"><span>キャンセル料</span><strong>${esc(c.cancelPolicy || "要確認")}</strong></div>
    </div>

    <div class="memo-box">
      <div class="memo-box-title">📝 我が家メモ</div>
      <p>${esc(c.memo || "メモなし")}</p>
    </div>

    <div style="margin-top:10px;">
      <div class="row" style="justify-content:space-between;">
        <strong>🗺 場内マップ</strong>
        <label class="btn btn-sm btn-outline" style="margin:0;">📷 撮影・追加<input type="file" id="siteMapInput" accept="image/*" hidden></label>
      </div>
      ${c.siteMapPhoto
        ? `<img src="${c.siteMapPhoto}" class="sitemap-img" id="siteMapImg" alt="場内マップ">`
        : `<p class="muted" style="margin:6px 0;">場内マップ未登録です。公式画像や現地写真を追加できます。</p>`}
    </div>

    <div class="row" style="margin-top:10px;">
      ${c.officialUrl ? `<a class="btn btn-sm btn-outline" href="${esc(c.officialUrl)}" target="_blank" rel="noopener">公式サイト ↗</a>` : ""}
      ${c.napUrl ? `<a class="btn btn-sm btn-outline" href="${esc(c.napUrl)}" target="_blank" rel="noopener">なっぷ ↗</a>` : ""}
      <a class="btn btn-sm btn-outline" href="${gmapUrl}" target="_blank" rel="noopener">Googleマップ経路</a>
    </div>

    <div class="row" style="margin-top:12px;">
      <button type="button" class="btn" id="useForPlanBtn">🗓️ このキャンプ場で計画する</button>
      <button type="button" class="btn btn-outline btn-sm" id="favCampBtn">${c.isFavorite ? "★解除" : "☆お気に入り"}</button>
      <button type="button" class="btn btn-secondary btn-sm" id="exclCampBtn">${c.isExcluded ? "再表示する" : "非表示にする"}</button>
      <button type="button" class="btn btn-danger btn-sm" id="delCampBtn">削除</button>
      <button type="button" class="btn btn-outline btn-sm" id="closeDlgBtn">閉じる</button>
    </div>
  `;
  dlg.showModal();

  document.getElementById("siteMapInput").onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    c.siteMapPhoto = await compressImage(file, 1280, 0.8);
    await putItem("camps", c);
    await markChange();
    openCampDetailModal(c.id);
  };
  const mapImg = document.getElementById("siteMapImg");
  if (mapImg) mapImg.onclick = () => openLightbox(c.siteMapPhoto);

  document.getElementById("closeDlgBtn").onclick = () => dlg.close();
  document.getElementById("favCampBtn").onclick = async () => {
    c.isFavorite = !c.isFavorite;
    await putItem("camps", c); await markChange(); dlg.close(); render();
  };
  document.getElementById("exclCampBtn").onclick = async () => {
    c.isExcluded = !c.isExcluded;
    await putItem("camps", c); await markChange(); dlg.close(); render();
  };
  document.getElementById("delCampBtn").onclick = async () => {
    if (!confirm(`「${c.name}」を完全に削除しますか？`)) return;
    await delItem("camps", c.id);
    state.camps = state.camps.filter((x) => x.id !== c.id);
    await markChange(); dlg.close(); render();
  };
  document.getElementById("useForPlanBtn").onclick = async () => {
    const plan = state.plans.find((p) => p.id === state.selectedPlanId) || state.plans[0];
    plan.campId = c.id;
    plan.campName = c.name;
    plan.title = c.name;
    plan.area = c.area || "";
    plan.checkIn = c.checkIn || "13:00";
    plan.checkOut = c.checkOut || "11:00";
    plan.cancelPolicy = c.cancelPolicy || "要確認";
    plan.onsen = c.onsen || "なし";
    plan.power = Boolean(c.power);
    plan.winterOpen = Boolean(c.winterOpen);
    plan.memo = c.memo || "";
    plan.driveToCampMin = Number(c.driveMinutes || 90);
    await putItem("plans", plan);
    await markChange();
    dlg.close();
    state.tab = "plan";
    setupBottomNav();
    render();
  };
}

function openCampEditModal() {
  const dlg = document.getElementById("modalDialog");
  const box = document.getElementById("modalContent");
  box.innerHTML = `
    <h3>キャンプ場を追加</h3>
    <label>名称<input id="mName" required></label>
    <label>エリア・住所<input id="mArea" value="広島県/岡山県"></label>
    <div class="grid-2">
      <label>車目安（分）<input id="mDrive" type="number" value="90"></label>
      <label>概算料金（円）<input id="mFee" type="number" value="7000"></label>
      <label>チェックイン<input id="mIn" type="time" value="13:00"></label>
      <label>チェックアウト<input id="mOut" type="time" value="11:00"></label>
    </div>
    <div class="grid-2" style="margin-top:6px;">
      <label>電源追加料金<input id="mPowerFee" value="要確認"></label>
      <label>トイレ清潔度<select id="mToilet"><option value="3">綺麗</option><option value="2">普通</option><option value="1">△</option></select></label>
    </div>
    <label style="margin-top:6px;">キャンセル料<input id="mCancelPolicy" placeholder="例：前日50%・当日100%"></label>
    <div class="grid-2" style="margin-top:6px;">
      <label>温泉区分<select id="mOnsen"><option>近隣</option><option>場内</option><option>なし</option></select></label>
      <label>確認日<input id="mDate" type="date" value="${new Date().toISOString().slice(0,10)}"></label>
    </div>
    <div class="grid-2" style="margin-top:6px;">
      <label>公式サイトURL<input id="mOfficial" placeholder="https://..."></label>
      <label>なっぷURL<input id="mNap" placeholder="https://..."></label>
    </div>
    <div class="row" style="margin-top:8px;">
      <label class="row" style="margin:0;"><input type="checkbox" id="mHot" checked>♨️お湯</label>
      <label class="row" style="margin:0;"><input type="checkbox" id="mPower" checked>🔌電源</label>
      <label class="row" style="margin:0;"><input type="checkbox" id="mCar" checked>🚗乗入</label>
      <label class="row" style="margin:0;"><input type="checkbox" id="mWinter">❄️冬営業</label>
    </div>
    <label style="margin-top:6px;">我が家メモ<textarea id="mMemo"></textarea></label>
    <div class="row" style="margin-top:12px;">
      <button type="button" class="btn" id="mSave">保存</button>
      <button type="button" class="btn btn-outline" id="mCancel">閉じる</button>
    </div>
  `;
  dlg.showModal();
  document.getElementById("mCancel").onclick = () => dlg.close();
  document.getElementById("mSave").onclick = async () => {
    const name = document.getElementById("mName").value.trim();
    if (!name) return;
    const item = {
      id: uid("camp"),
      name,
      area: document.getElementById("mArea").value.trim(),
      driveMinutes: Number(document.getElementById("mDrive").value || 90),
      feeEstimate: Number(document.getElementById("mFee").value || 0),
      powerFee: document.getElementById("mPowerFee").value.trim() || "要確認",
      toiletLevel: Number(document.getElementById("mToilet").value || 2),
      checkIn: document.getElementById("mIn").value || "13:00",
      checkOut: document.getElementById("mOut").value || "11:00",
      cancelPolicy: document.getElementById("mCancelPolicy").value.trim() || "要確認",
      onsen: document.getElementById("mOnsen").value,
      officialUrl: document.getElementById("mOfficial").value.trim(),
      napUrl: document.getElementById("mNap").value.trim(),
      checkedAt: document.getElementById("mDate").value,
      hotWater: document.getElementById("mHot").checked,
      power: document.getElementById("mPower").checked,
      carEntry: document.getElementById("mCar").checked,
      winterOpen: document.getElementById("mWinter").checked,
      siteMapPhoto: "",
      memo: document.getElementById("mMemo").value.trim(),
      rating: 3, isFavorite: false, isExcluded: false
    };
    await putItem("camps", item);
    state.camps.push(item);
    await markChange();
    dlg.close();
    render();
  };
}

function renderPlan(root) {
  const plan = state.plans.find((p) => p.id === state.selectedPlanId) || state.plans[0];
  const sch = computeSchedule(plan);
  root.innerHTML = `
    <div class="card">
      <h2>キャンプ計画・逆算スケジュール</h2>
      <div class="grid-2">
        <label>キャンプ場・計画名<input id="pTitle" value="${esc(plan.title)}"></label>
        <label>利用日<input id="pDate" type="date" value="${esc(plan.date)}"></label>
        <label>チェックイン時刻<input id="pIn" type="time" value="${esc(plan.checkIn)}"></label>
        <label>チェックアウト時刻<input id="pOut" type="time" value="${esc(plan.checkOut || "11:00")}"></label>
        <label>移動時間目安（分）<input id="pDrive" type="number" value="${plan.driveToCampMin}"></label>
        <label>泊数<input id="pNights" type="number" min="1" value="${plan.nights || 1}"></label>
      </div>
      <div class="grid-2" style="margin-top:8px;">
        <label>朝食<select id="pBreak">
          <option value="home" ${plan.breakfast === "home" ? "selected" : ""}>自宅（+0分）</option>
          <option value="bakery" ${plan.breakfast === "bakery" ? "selected" : ""}>パン屋に寄る（+20分）</option>
          <option value="shop" ${plan.breakfast === "shop" ? "selected" : ""}>途中購入（+20分）</option>
        </select></label>
        <label>昼食/買い出し<select id="pLunch">
          <option value="shop" ${plan.lunch === "shop" ? "selected" : ""}>スーパーに寄る（+15分）</option>
          <option value="none" ${plan.lunch === "none" ? "selected" : ""}>寄らない（+0分）</option>
        </select></label>
      </div>
      <div class="grid-2" style="margin-top:8px;">
        <label>キャンセル料<input id="pCancel" value="${esc(plan.cancelPolicy || "")}" placeholder="例：前日50%・当日100%"></label>
        <label>我が家メモ<input id="pMemo" value="${esc(plan.memo || "")}" placeholder="区画希望や注意点"></label>
      </div>

      <div class="highlight-box">
        <div class="schedule-row"><span>起床目安</span><span class="schedule-time">${sch.wake}</span></div>
        <div class="schedule-row"><span>出発目安</span><span class="schedule-time">${sch.depart}</span></div>
        <div class="${sch.isLate ? "limit-warn" : "muted"}">最終出発リミット：${sch.limitDepart} ${sch.isLate ? "⚠ 間に合わない可能性あり" : ""}</div>
      </div>

      <details style="margin:10px 0;">
        <summary class="muted" style="cursor:pointer;">時間を直接指定して上書きしたい場合（任意）</summary>
        <div class="grid-2" style="margin-top:8px;">
          <label>起床を上書き<input type="time" id="ovWake" value="${plan.manualOverrides?.wake || ""}"></label>
          <label>出発を上書き<input type="time" id="ovDepart" value="${plan.manualOverrides?.depart || ""}"></label>
        </div>
      </details>

      <div class="row">
        <button type="button" class="btn" id="savePlanBtn">計画を保存</button>
        <button type="button" class="btn btn-outline btn-sm" id="resetOvBtn">自動計算に戻す</button>
      </div>
    </div>
  `;

  const syncLive = () => {
    plan.checkIn = document.getElementById("pIn").value;
    plan.driveToCampMin = Number(document.getElementById("pDrive").value || 90);
    plan.breakfast = document.getElementById("pBreak").value;
    plan.lunch = document.getElementById("pLunch").value;
    const next = computeSchedule(plan);
    root.querySelectorAll(".schedule-time")[0].textContent = next.wake;
    root.querySelectorAll(".schedule-time")[1].textContent = next.depart;
  };
  ["pIn", "pDrive", "pBreak", "pLunch"].forEach((id) => {
    document.getElementById(id).addEventListener("change", syncLive);
    document.getElementById(id).addEventListener("input", syncLive);
  });

  document.getElementById("savePlanBtn").onclick = async () => {
    plan.title = document.getElementById("pTitle").value.trim();
    plan.campName = plan.title;
    plan.date = document.getElementById("pDate").value;
    plan.checkIn = document.getElementById("pIn").value;
    plan.checkOut = document.getElementById("pOut").value;
    plan.driveToCampMin = Number(document.getElementById("pDrive").value || 90);
    plan.nights = Number(document.getElementById("pNights").value || 1);
    plan.breakfast = document.getElementById("pBreak").value;
    plan.lunch = document.getElementById("pLunch").value;
    plan.cancelPolicy = document.getElementById("pCancel").value.trim();
    plan.memo = document.getElementById("pMemo").value.trim();
    plan.manualOverrides = {
      wake: document.getElementById("ovWake").value || "",
      depart: document.getElementById("ovDepart").value || ""
    };
    await putItem("plans", plan); await markChange(); renderPlan(root);
  };
  document.getElementById("resetOvBtn").onclick = async () => {
    plan.manualOverrides = {};
    await putItem("plans", plan); await markChange(); renderPlan(root);
  };
}

function renderLists(root) {
  const planId = state.selectedPlanId;
  const planPacking = state.lists.filter((l) => l.planId === planId && l.kind === "packing");
  const planShopping = state.lists.filter((l) => l.planId === planId && l.kind === "shopping");

  root.innerHTML = `
    <div class="card">
      <div class="row">
        <button type="button" class="btn btn-sm ${state.listTab === "shopping" ? "" : "btn-outline"}" id="ltShop">買い出し（${planShopping.length}）</button>
        <button type="button" class="btn btn-sm ${state.listTab === "packing" ? "" : "btn-outline"}" id="ltPack">持ち物（${planPacking.length}）</button>
        <button type="button" class="btn btn-sm ${state.listTab === "template" ? "" : "btn-outline"}" id="ltTpl">基本テンプレ（${state.templates.length}）</button>
      </div>
      <div class="row" style="margin-top:10px;">
        <button type="button" class="btn btn-sm btn-secondary" id="applyTplBtn">テンプレから持ち物を作成</button>
      </div>
    </div>
    <div class="card" id="listBody"></div>
  `;

  document.getElementById("ltPack").onclick = () => { state.listTab = "packing"; renderLists(root); };
  document.getElementById("ltShop").onclick = () => { state.listTab = "shopping"; renderLists(root); };
  document.getElementById("ltTpl").onclick = () => { state.listTab = "template"; renderLists(root); };

  document.getElementById("applyTplBtn").onclick = async () => {
    for (const t of state.templates) {
      const item = { id: uid("item"), planId, kind: "packing", category: t.category, name: t.name, qty: t.qty, memo: t.memo, checked: false };
      await putItem("lists", item); state.lists.push(item);
    }
    await markChange(); state.listTab = "packing"; renderLists(root);
  };

  const body = document.getElementById("listBody");
  if (state.listTab === "template") {
    body.innerHTML = `
      <h3>基本装備テンプレート</h3>
      <div class="row">
        <input id="newTplName" placeholder="項目名を追加" style="flex:1;">
        <button type="button" class="btn btn-sm" id="addTplBtn">追加</button>
      </div>
      ${state.templates.map((t) => `
        <div class="list-item">
          <div><strong>${esc(t.name)}</strong> <span class="badge">${esc(t.category)}</span></div>
          <button type="button" class="btn btn-sm btn-danger" data-del-tpl="${t.id}">削除</button>
        </div>
      `).join("")}
    `;
    document.getElementById("addTplBtn").onclick = async () => {
      const name = document.getElementById("newTplName").value.trim();
      if (!name) return;
      const t = { id: uid("tpl"), category: "その他キャンプ用品", name, qty: "1式", memo: "" };
      await putItem("templates", t); state.templates.push(t); await markChange(); renderLists(root);
    };
    body.querySelectorAll("[data-del-tpl]").forEach((b) => b.onclick = async () => {
      await delItem("templates", b.dataset.delTpl);
      state.templates = state.templates.filter((x) => x.id !== b.dataset.delTpl);
      await markChange(); renderLists(root);
    });
    return;
  }

  const kind = state.listTab;
  const rows = state.lists
    .filter((l) => l.planId === planId && l.kind === kind)
    .sort((a, b) => Number(a.checked) - Number(b.checked));
  const doneCount = rows.filter((r) => r.checked).length;

  body.innerHTML = `
    <h3>${kind === "packing" ? "今回の持ち物" : "今回の買い出し"}（${doneCount}/${rows.length} 完了）</h3>
    <div class="row">
      <input id="newListName" placeholder="${kind === "shopping" ? "例：肉と魚とキャベツと（一括追加可）" : "追加する項目"}" style="flex:1;">
      ${kind === "shopping" ? `<button type="button" class="btn btn-sm btn-outline" id="voiceBtn">🎤</button>` : ""}
      <button type="button" class="btn btn-sm" id="addListBtn">追加</button>
    </div>
    ${rows.map((r) => `
      <div class="list-item">
        <label class="row" style="margin:0;flex:1;">
          <input type="checkbox" data-chk="${r.id}" ${r.checked ? "checked" : ""}>
          <span class="${r.checked ? "checked-text" : ""}">${esc(r.name)}</span>
        </label>
        <button type="button" class="btn btn-sm btn-outline" data-del-list="${r.id}">削除</button>
      </div>
    `).join("")}
  `;

  async function addBatchItems(rawText) {
    const names = kind === "shopping" ? splitVoiceItems(rawText) : [rawText.trim()].filter(Boolean);
    if (!names.length) return;
    for (const name of names) {
      const item = { id: uid("item"), planId, kind, category: kind === "shopping" ? "食材" : "その他キャンプ用品", name, qty: "1", checked: false };
      await putItem("lists", item);
      state.lists.push(item);
    }
    await markChange();
    renderLists(root);
  }

  const voiceBtn = document.getElementById("voiceBtn");
  if (voiceBtn) {
    voiceBtn.onclick = () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        alert("入力欄をタップしてiPhoneキーボードの音声入力で「肉と魚とキャベツと」と話し、追加を押してください。");
        document.getElementById("newListName").focus();
        return;
      }
      const rec = new SR();
      rec.lang = "ja-JP";
      voiceBtn.textContent = "…";
      rec.onresult = async (e) => {
        const transcript = e.results[0][0].transcript;
        voiceBtn.textContent = "🎤";
        await addBatchItems(transcript);
      };
      rec.onerror = () => { voiceBtn.textContent = "🎤"; };
      rec.onend = () => { voiceBtn.textContent = "🎤"; };
      rec.start();
    };
  }

  document.getElementById("addListBtn").onclick = async () => {
    await addBatchItems(document.getElementById("newListName").value);
  };
  body.querySelectorAll("[data-chk]").forEach((cb) => cb.onchange = async () => {
    const item = state.lists.find((x) => x.id === cb.dataset.chk);
    item.checked = cb.checked;
    await putItem("lists", item); await markChange(); renderLists(root);
  });
  body.querySelectorAll("[data-del-list]").forEach((b) => b.onclick = async () => {
    await delItem("lists", b.dataset.delList);
    state.lists = state.lists.filter((x) => x.id !== b.dataset.delList);
    await markChange(); renderLists(root);
  });
}

function renderLogs(root) {
  root.innerHTML = `
    <div class="card">
      <div class="row" style="justify-content:space-between;">
        <h2 style="margin:0;">キャンプ記録（${state.logs.length}件）</h2>
        <button type="button" class="btn btn-sm" id="addLogBtn">+ 記録を追加</button>
      </div>
      <p class="muted" style="margin:6px 0 0;">サムネをタップで詳細、詳細内の写真タップで全画面拡大。</p>
    </div>
    <div class="log-grid">
      ${state.logs.map((l) => `
        <div class="log-tile" data-open-log="${l.id}">
          ${l.photos && l.photos[0]
            ? `<img src="${l.photos[0]}" alt="${esc(l.campName || "")}">`
            : `<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 120'%3E%3Crect width='200' height='120' fill='%23dcebe2'/%3E%3Ctext x='50%25' y='55%25' dominant-baseline='middle' text-anchor='middle' font-size='32'%3E%E2%9B%BA%3C/text%3E%3C/svg%3E" alt="写真なし">`}
          <div class="log-tile-body">
            <div class="log-tile-title">${esc(l.campName || "キャンプ記録")}</div>
            <div class="log-tile-date">${esc(l.date || "")}</div>
          </div>
        </div>
      `).join("")}
    </div>
  `;
  document.getElementById("addLogBtn").onclick = () => openLogEditModal();
  root.querySelectorAll("[data-open-log]").forEach((el) => {
    el.onclick = () => openLogDetailModal(el.dataset.openLog);
  });
}

function openLogDetailModal(logId) {
  const l = state.logs.find((x) => x.id === logId);
  if (!l) return;
  const dlg = document.getElementById("modalDialog");
  const box = document.getElementById("modalContent");
  box.innerHTML = `
    <h3>${esc(l.campName || "キャンプ記録")}</h3>
    <p class="muted">${esc(l.date || "")}</p>
    <p style="white-space:pre-wrap;">${esc(l.memo || "メモなし")}</p>
    <div class="photo-grid">${(l.photos || []).map((src) => `<img src="${src}" class="zoomable-photo" alt="記録写真">`).join("")}</div>
    <div class="row" style="margin-top:14px;">
      <button type="button" class="btn btn-sm" id="editLogBtn">編集</button>
      <button type="button" class="btn btn-sm btn-danger" id="delLogBtn">削除</button>
      <button type="button" class="btn btn-sm btn-outline" id="closeLogBtn">閉じる</button>
    </div>
  `;
  dlg.showModal();
  box.querySelectorAll(".zoomable-photo").forEach((img) => {
    img.onclick = (e) => {
      e.stopPropagation();
      openLightbox(img.src);
    };
  });
  document.getElementById("closeLogBtn").onclick = () => dlg.close();
  document.getElementById("editLogBtn").onclick = () => { dlg.close(); openLogEditModal(l); };
  document.getElementById("delLogBtn").onclick = async () => {
    if (!confirm("この記録を削除しますか？")) return;
    await delItem("logs", l.id);
    state.logs = state.logs.filter((x) => x.id !== l.id);
    await markChange();
    dlg.close();
    render();
  };
}

function openLogEditModal(existing = null) {
  const dlg = document.getElementById("modalDialog");
  const box = document.getElementById("modalContent");
  box.innerHTML = `
    <h3>${existing ? "記録を編集" : "記録を追加"}</h3>
    <div class="grid-2">
      <label>日付<input id="lDate" type="date" value="${esc(existing?.date || new Date().toISOString().slice(0,10))}"></label>
      <label>キャンプ場名<input id="lCamp" value="${esc(existing?.campName || "")}" placeholder="例：蒜山高原キャンプ場"></label>
    </div>
    <label style="margin-top:6px;">感想・メモ<textarea id="lMemo" placeholder="良かったこと、次回改善したいこと">${esc(existing?.memo || "")}</textarea></label>
    <label style="margin-top:6px;">写真を追加（自動縮小）<input id="lPhotos" type="file" accept="image/*" multiple></label>
    <div class="row" style="margin-top:12px;">
      <button type="button" class="btn" id="saveLogBtn">${existing ? "更新する" : "保存する"}</button>
      <button type="button" class="btn btn-outline" id="cancelLogBtn">閉じる</button>
    </div>
  `;
  dlg.showModal();
  document.getElementById("cancelLogBtn").onclick = () => dlg.close();
  document.getElementById("saveLogBtn").onclick = async () => {
    const files = Array.from(document.getElementById("lPhotos").files || []);
    const newPhotos = [];
    for (const f of files) newPhotos.push(await compressImage(f));

    if (existing) {
      existing.date = document.getElementById("lDate").value;
      existing.campName = document.getElementById("lCamp").value.trim();
      existing.memo = document.getElementById("lMemo").value.trim();
      existing.photos = [...(existing.photos || []), ...newPhotos];
      await putItem("logs", existing);
    } else {
      const log = {
        id: uid("log"),
        date: document.getElementById("lDate").value,
        campName: document.getElementById("lCamp").value.trim(),
        memo: document.getElementById("lMemo").value.trim(),
        photos: newPhotos
      };
      await putItem("logs", log);
      state.logs.unshift(log);
    }
    await markChange();
    dlg.close();
    render();
  };
}

function renderSettings(root) {
  const est = state.meta.storageEstimate;
  const usedMB = est ? ((est.usage || 0) / 1048576).toFixed(1) : "不明";
  root.innerHTML = `
    <div class="card">
      <h2>出発・移動設定</h2>
      <p class="muted">※番地は入れず「広島県福山市」や最寄りIC名にしておくと安心です。</p>
      <label>出発地（Googleマップ経路の出発地）<input id="sHome" value="${esc(state.meta.homeAddress)}" placeholder="例：広島県福山市"></label>
      <div class="grid-2" style="margin-top:8px;">
        <label>準備時間（分）<input id="sPrep" type="number" value="${state.meta.prepMin}"></label>
        <label>パン屋/途中の滞在（分）<input id="sBakery" type="number" value="${state.meta.bakeryStayMin}"></label>
      </div>
      <button type="button" class="btn" id="saveSetBtn" style="margin-top:10px;">設定を保存</button>
    </div>
    <div class="card">
      <h2>ストレージ＆JSONバックアップ</h2>
      <p class="muted">使用量目安: ${usedMB} MB / 最終保存: ${state.meta.lastBackupAt ? new Date(state.meta.lastBackupAt).toLocaleString("ja-JP") : "未実施"}</p>
      <div class="row">
        <button type="button" class="btn" id="expBtn">JSONエクスポート（写真含む）</button>
        <label class="btn btn-outline" style="margin:0;">JSONインポート<input type="file" id="impInput" accept="application/json" hidden></label>
      </div>
    </div>
  `;
  document.getElementById("saveSetBtn").onclick = async () => {
    state.meta.homeAddress = document.getElementById("sHome").value.trim();
    state.meta.prepMin = Number(document.getElementById("sPrep").value || 60);
    state.meta.bakeryStayMin = Number(document.getElementById("sBakery").value || 20);
    await putItem("meta", { id: "settings", ...state.meta });
    renderSettings(root);
  };
  document.getElementById("expBtn").onclick = exportJSON;
  document.getElementById("impInput").onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = JSON.parse(await file.text());
    const mode = confirm("OK：既存データを上書き復元\nキャンセル：既存データとマージ") ? "replace" : "merge";
    if (mode === "replace") {
      for (const s of ["camps", "plans", "templates", "lists", "logs"]) {
        const tx = state.db.transaction(s, "readwrite");
        tx.objectStore(s).clear();
      }
    }
    for (const key of ["camps", "plans", "templates", "lists", "logs"]) {
      for (const item of raw[key] || []) await putItem(key, item);
    }
    if (raw.meta) {
      state.meta = { ...state.meta, ...raw.meta, id: "settings" };
      await putItem("meta", state.meta);
    }
    location.reload();
  };
}

async function exportJSON() {
  const payload = {
    schemaVersion: "p1-4",
    exportedAt: new Date().toISOString(),
    meta: { ...state.meta, id: "settings" },
    camps: state.camps,
    plans: state.plans,
    templates: state.templates,
    lists: state.lists,
    logs: state.logs
  };
  const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `camp-nav-v3-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);

  state.meta.lastBackupAt = new Date().toISOString();
  state.meta.changesSinceBackup = 0;
  await putItem("meta", { id: "settings", ...state.meta });
  render();
}

init();
