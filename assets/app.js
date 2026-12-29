/* ============================================================================
 * 我が家のキャンプナビ v3 - 完全仕上げ版 (Firebase Realtime Sync対応)
 * ----------------------------------------------------------------------------
 * [今回追加・改善済み]
 * 1. ウェザーニュースURLの追加（編集欄 / 詳細ボタン / 予定画面天気枠WN↗）
 * 2. 記録の写真：拡大時に「🗑 削除」ボタンで1枚ずつ削除可能
 * 3. 買い出しリスト：「ちょっと良い肉」を分割しない区切りルール＋Enter追加
 * 4. マイギア：「ギア／消耗品」切替タブ＋↑↓並び替え＋25点初期マスタ対応
 * ============================================================================ */

const DB_NAME = "camp_nav_v3_p0_db";
const DB_VERSION = 1;
const STORES = ["camps", "plans", "templates", "lists", "logs", "meta"];

/* --- Firebase設定 --- */
const firebaseConfig = {
  apiKey: "AIzaSyC6Sde9Cgsym_C9S87td3dHM80aJ5I1Flc",
  authDomain: "family-camp-navi.firebaseapp.com",
  projectId: "family-camp-navi",
  storageBucket: "family-camp-navi.firebasestorage.app",
  messagingSenderId: "595558528902",
  appId: "1:595558528902:web:4d860c7f33d7b373bcde07"
};

let fsDb = null;
const unsubs = [];

/* --- 定数・マスタデータ --- */
const FACILITY_OPTIONS = [
  { id: "hot_water", label: "給湯", icon: "🚿" },
  { id: "shower", label: "シャワー", icon: "🛁" },
  { id: "onsen", label: "温泉", icon: "♨️" },
  { id: "power", label: "電源", icon: "🔌" },
  { id: "playground", label: "遊具", icon: "🛝" },
  { id: "trash", label: "ゴミ捨て", icon: "🗑️" },
  { id: "wifi", label: "Wi-Fi", icon: "📶" }
];

const DEFAULT_GEAR_ITEMS = [
  { name: "KZMテント付属品バッグ", memo: "グランドシート、フライシート、インナーテント、手動エアポンプなど", itemType: "gear" },
  { name: "グランドシート", memo: "KZMバッグとは別", itemType: "gear" },
  { name: "荷物シート", memo: "", itemType: "gear" },
  { name: "折りたたみテーブル", memo: "", itemType: "gear" },
  { name: "頑丈ボックス", memo: "", itemType: "gear" },
  { name: "調理器具一式ソフトコンテナ", memo: "", itemType: "gear" },
  { name: "電気製品ソフトコンテナ", memo: "ランタン類など", itemType: "gear" },
  { name: "クーラーボックス（ハード）", memo: "", itemType: "gear" },
  { name: "クーラーボックス（ソフト）", memo: "", itemType: "gear" },
  { name: "カセットコンロフウボウ", memo: "", itemType: "gear" },
  { name: "エアベッド", memo: "", itemType: "gear" },
  { name: "コット", memo: "", itemType: "gear" },
  { name: "銀マット", memo: "", itemType: "gear" },
  { name: "毛布", memo: "", itemType: "gear" },
  { name: "クッション", memo: "", itemType: "gear" },
  { name: "焚き火台一式", memo: "中身いろいろ込み", itemType: "gear" },
  { name: "焚き火アイアンハンガー", memo: "", itemType: "gear" },
  { name: "ブロワー", memo: "", itemType: "gear" },
  { name: "ミニ掃除機", memo: "", itemType: "gear" },
  { name: "Coleman BBQグリル", memo: "", itemType: "gear" },
  { name: "電気毛布", memo: "秋冬・電源サイト用", itemType: "gear" },
  { name: "湯たんぽ", memo: "秋冬用", itemType: "gear" },
  { name: "ヒーター", memo: "秋冬用", itemType: "gear" },
  { name: "ストーブ", memo: "今回初使用", itemType: "gear" },
  { name: "DODのラック", memo: "持っていかないかも", itemType: "gear" },
  { name: "ガスボンベ", memo: "ガスコンロのガス", itemType: "consumable" }
];

const PRESET_CAMPS = [
  { id: "camp-keigamaru", name: "経ヶ丸オートキャンプ場", area: "岡山県井原市笹賀町", lat: 34.623, lng: 133.479, driveMinutes: 45, checkIn: "15:00", checkOut: "14:00", feeEstimate: 4500, powerFee: "+¥1,000", payment: "要確認", groundType: "芝", hotWater: true, shower: false, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "playground"], cancelPolicy: "前日50%・当日100%", officialUrl: "https://www.ibarakankou.jp/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: true, isWish: false, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "洗い場にお湯あり。大型遊具あり。電源追加料金は要確認。" },
  { id: "camp-hiruzen", name: "蒜山高原キャンプ場", area: "岡山県真庭市蒜山上福田", lat: 35.308, lng: 133.668, driveMinutes: 120, checkIn: "13:00", checkOut: "11:00", feeEstimate: 8000, powerFee: "要確認", payment: "要確認", groundType: "芝/土", hotWater: true, shower: true, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, facilities: ["hot_water", "shower", "power", "onsen"], cancelPolicy: "公式確認", officialUrl: "https://www.qkamura.or.jp/hiruzen/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: true, isWish: false, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "雪中キャンプ実績あり。周辺施設が充実。" },
  { id: "camp-tamanoyu", name: "たまの湯キャンプ場", area: "岡山県玉野市築港5-4-1", lat: 34.4926, lng: 133.9522, driveMinutes: 95, checkIn: "15:00", checkOut: "10:00", feeEstimate: 5000, powerFee: "+¥1,000", payment: "カード決済のみ", groundType: "要確認", hotWater: false, shower: false, power: true, toiletLevel: 3, onsen: "場内", playground: false, carEntry: true, winterOpen: true, facilities: ["onsen", "power", "trash"], cancelPolicy: "7日〜4日前：30%\n3日〜前日：50%\n当日・無連絡：100%", officialUrl: "https://www.seto-tamanoyu.jp/camp-top/", napUrl: "https://www.nap-camp.com/okayama/14165", weatherCheckUrl: "", weatherUrl: "https://tenki.jp/leisure/camp/", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: true, isExcluded: false, rating: 4, checkedAt: "2026-12-26", memo: "入場料別（大人平日1,000円/休前日1,300円、小人平日500円/休前日800円）。滞在中は天然温泉たまの湯に入り放題。海沿いのため風の影響を受けやすい環境。ウォシュレット付トイレあり。" },
  { id: "camp-tomsawyer", name: "トムソーヤ冒険村", area: "岡山県笠岡市美の浜", lat: 34.477, lng: 133.524, driveMinutes: 60, checkIn: "13:00", checkOut: "11:00", feeEstimate: 6000, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 2, onsen: "近隣", playground: true, carEntry: true, winterOpen: false, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.tomsawyer.jp/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "家族での体験キャンプに使いやすい。" },
  { id: "camp-yakage", name: "矢掛本陣憩いのキャンプ場", area: "岡山県小田郡矢掛町", lat: 34.633, lng: 133.596, driveMinutes: 55, checkIn: "13:00", checkOut: "11:00", feeEstimate: 4000, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: false, shower: false, power: false, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: false, winterOpen: false, facilities: ["onsen"], cancelPolicy: "公式確認", officialUrl: "https://yakage-kankou.jp/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "アクセス良好。" },
  { id: "camp-hoshikukan", name: "星空間オートキャンプ場", area: "岡山県井原市美星町", lat: 34.688, lng: 133.553, driveMinutes: 65, checkIn: "13:00", checkOut: "11:00", feeEstimate: 6500, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, facilities: ["hot_water", "power"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "星空観察が魅力。" },
  { id: "camp-bingo", name: "広島県立びんご運動公園オートキャンプ場", area: "広島県尾道市栗原町", lat: 34.432, lng: 133.199, driveMinutes: 40, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.bingo-sports.jp/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "近場で動きやすい。" },
  { id: "camp-onomichi", name: "尾道市マリン・ユース・センター", area: "広島県尾道市向島町", lat: 34.377, lng: 133.214, driveMinutes: 45, checkIn: "14:00", checkOut: "10:00", feeEstimate: 4500, powerFee: "なし/要確認", payment: "要確認", groundType: "", hotWater: false, shower: false, power: false, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: false, winterOpen: true, facilities: ["onsen"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 3, checkedAt: "2026-12-20", memo: "海辺のロケーション。" },
  { id: "camp-ashida", name: "芦田湖オートキャンプ場", area: "広島県府中市諸毛町", lat: 34.597, lng: 133.257, driveMinutes: 40, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5000, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: true, winterOpen: false, facilities: ["hot_water", "power"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "福山から近い湖畔キャンプ場。" },
  { id: "camp-yano", name: "矢野温泉公園四季の里", area: "広島県府中市上下町矢野", lat: 34.749, lng: 133.249, driveMinutes: 65, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 3, onsen: "場内", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "onsen", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "温泉併設で冬も安心。" },
  { id: "camp-bihoku", name: "国営備北丘陵公園備北オートビレッジ", area: "広島県庄原市三日市町", lat: 34.872, lng: 133.063, driveMinutes: 95, checkIn: "14:00", checkOut: "11:00", feeEstimate: 7500, powerFee: "込み/要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.bihokupark.jp/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "設備水準が高くファミリー向け。" },
  { id: "camp-onigadani", name: "ACN大鬼谷オートキャンプ場", area: "広島県庄原市高野町", lat: 35.025, lng: 133.058, driveMinutes: 115, checkIn: "13:00", checkOut: "11:00", feeEstimate: 8500, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.onigadani.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "高規格で人気。" },
  { id: "camp-sakugi", name: "江の川カヌー公園さくぎ", area: "広島県三次市作木町", lat: 34.937, lng: 132.811, driveMinutes: 120, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: false, toiletLevel: 2, onsen: "近隣", playground: false, carEntry: true, winterOpen: false, facilities: ["hot_water"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "川遊び・カヌー候補。" },
  { id: "camp-takase", name: "鮎の里公園高瀬の湯", area: "広島県山県郡安芸太田町", lat: 34.614, lng: 132.273, driveMinutes: 155, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: false, toiletLevel: 2, onsen: "場内", playground: false, carEntry: false, winterOpen: false, facilities: ["hot_water", "onsen"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "温泉近くでリフレッシュ。" },
  { id: "camp-sawada", name: "大山リゾート 沢田ベース", area: "鳥取県西伯郡伯耆町", lat: 35.349, lng: 133.504, driveMinutes: 145, checkIn: "13:00", checkOut: "11:00", feeEstimate: 8000, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, facilities: ["hot_water", "power"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "大山エリア候補。" },
  { id: "camp-usagi", name: "出雲市うさぎ森林公園 夢の森うさぎ キャンプ村", area: "島根県出雲市佐田町", lat: 35.229, lng: 132.681, driveMinutes: 175, checkIn: "13:00", checkOut: "11:00", feeEstimate: 6000, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 2, onsen: "近隣", playground: true, carEntry: true, winterOpen: false, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "森の中のキャンプ村。" },
  { id: "camp-shinji", name: "松江市宍道ふるさと森林公園", area: "島根県松江市宍道町", lat: 35.388, lng: 132.893, driveMinutes: 165, checkIn: "13:00", checkOut: "11:00", feeEstimate: 5500, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: false, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "湖畔と森林の公園。" },
  { id: "camp-mazeonoka", name: "まぜのおかオートキャンプ場", area: "徳島県海部郡海陽町", lat: 33.635, lng: 134.339, driveMinutes: 210, checkIn: "13:00", checkOut: "11:00", feeEstimate: 7500, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 3, onsen: "近隣", playground: true, carEntry: true, winterOpen: true, facilities: ["hot_water", "power", "playground"], cancelPolicy: "公式確認", officialUrl: "https://www.mazeonoka.jp/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 5, checkedAt: "2026-12-20", memo: "四国方面の定番候補。" },
  { id: "camp-setouchi-nf", name: "瀬戸内ナチュラルフィールド", area: "山口県周防大島町", lat: 33.903, lng: 132.275, driveMinutes: 135, checkIn: "13:00", checkOut: "11:00", feeEstimate: 7000, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, facilities: ["hot_water", "power"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "瀬戸内ビュー候補。" },
  { id: "camp-outdoorfun", name: "OutdoorFunキャンプフィールド", area: "香川県三豊市", lat: 34.185, lng: 133.658, driveMinutes: 95, checkIn: "13:00", checkOut: "11:00", feeEstimate: 7000, powerFee: "要確認", payment: "要確認", groundType: "", hotWater: true, shower: false, power: true, toiletLevel: 3, onsen: "近隣", playground: false, carEntry: true, winterOpen: true, facilities: ["hot_water", "power"], cancelPolicy: "公式確認", officialUrl: "https://www.nap-camp.com/", napUrl: "https://www.nap-camp.com/", weatherCheckUrl: "", weatherUrl: "", weathernewsUrl: "", siteMapPhoto: "", photos: [], isFavorite: false, isWish: false, isExcluded: false, rating: 4, checkedAt: "2026-12-20", memo: "香川エリア候補。" }
];

const NAV_ITEMS = [
  { tab: "home", icon: "📅", label: "予定" },
  { tab: "camps", icon: "⛺", label: "探す" },
  { tab: "plan", icon: "🗓️", label: "計画" },
  { tab: "lists", icon: "🧰", label: "マイギア" },
  { tab: "logs", icon: "📷", label: "記録" },
  { tab: "settings", icon: "⚙️", label: "設定" }
];

const TIME_OPTIONS = Array.from({ length: 25 }, (_, i) => i * 5);

const state = {
  tab: "home",
  gearSubTab: "gear", // ★ "gear" | "consumable"
  db: null,
  camps: [], plans: [], templates: [], lists: [], logs: [],
  meta: {
    homeAddress: "",
    coverPhoto: "",
    bakeryStayMin: 20,
    shopMin: 15,
    restMin: 15,
    lastBackupAt: null,
    changesSinceBackup: 0,
    persistGranted: null,
    storageEstimate: null
  },
  filters: { q: "", onlyFav: false, wish: false, showExcluded: false, power: false, onsenOnly: false, shower: false, playground: false, winter: false },
  selectedPlanId: null
};

/* --- ★ 日本時間（ローカルタイム）での日付生成ユーティリティ --- */
function toLocalIsoDate(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function uid(prefix = "id") { return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; }
function esc(s = "") { return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])); }
function normalizeGearName(name = "") { return String(name).replace(/\s*[（(]?\s*(全部一式|一式|\d+人分)\s*[）)]?/g, "").trim(); }
function parseYenNumber(val = "") {
  const num = String(val).replace(/,/g, "").match(/\d+/);
  return num ? Number(num[0]) : 0;
}
function formatCountdown(dateStr) {
  if (!dateStr) return "";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  const diff = Math.round((target - today) / 86400000);
  if (diff > 0) return `出発まで あと ${diff} 日！`;
  if (diff === 0) return "🎉 本日出発！";
  return `${Math.abs(diff)}日前の予定`;
}
function getCampFacilityIds(c) {
  const set = new Set(Array.isArray(c.facilities) ? c.facilities : []);
  if (c.hotWater) set.add("hot_water"); if (c.shower) set.add("shower"); if (c.power) set.add("power");
  if (c.onsen && c.onsen !== "なし") set.add("onsen"); if (c.playground) set.add("playground");
  return Array.from(set);
}
function getMealSlots(nights = 1) {
  const n = Math.max(1, Number(nights || 1)); const slots = [];
  for (let i = 1; i <= n; i++) {
    slots.push({ key: `d${i}_dinner`, label: `${i}日目の夕食` });
    slots.push({ key: `d${i + 1}_breakfast`, label: `${i + 1}日目の朝食` });
  }
  return slots;
}
function renderMealInputsHtml(nights, mealsData = {}) {
  return getMealSlots(nights).map((s) => `<label>${s.label}<input class="meal-input" data-meal-key="${s.key}" value="${esc(mealsData[s.key] || "")}" placeholder="メニューを入力"></label>`).join("");
}
function setBodyScrollLock(locked) {
  document.documentElement.style.overflow = locked ? "hidden" : "";
  document.body.style.overflow = locked ? "hidden" : "";
}
function bindModalCloseHook() {
  const dlg = document.getElementById("modalDialog");
  if (!dlg || dlg.dataset.lockBound) return;
  dlg.dataset.lockBound = "1";
  dlg.addEventListener("close", () => setBodyScrollLock(false));
  dlg.addEventListener("cancel", () => setBodyScrollLock(false));
}
function showModalClean(dlg, box) {
  bindModalCloseHook();
  setBodyScrollLock(true);
  if (!dlg.open) dlg.showModal();
  dlg.style.overscrollBehavior = "contain";
  box.style.overscrollBehavior = "contain";
  box.setAttribute("tabindex", "-1");
  dlg.scrollTop = 0; box.scrollTop = 0;
  requestAnimationFrame(() => {
    dlg.scrollTop = 0; box.scrollTop = 0;
    try { box.focus({ preventScroll: true }); } catch (_) {}
  });
}
function resetViewportZoom() {
  const vp = document.querySelector('meta[name="viewport"]'); if (!vp) return;
  const orig = vp.getAttribute("content") || "width=device-width, initial-scale=1.0";
  vp.setAttribute("content", `${orig.replace(/,\s*maximum-scale=[^,]*/g, "")}, maximum-scale=1.0`);
  setTimeout(() => { vp.setAttribute("content", orig); window.scrollTo({ left: 0, behavior: "instant" }); }, 50);
}
function extractWaypointFromInput(label = "", url = "") {
  const cleanLabel = String(label || "").trim(); if (cleanLabel) return cleanLabel;
  const rawUrl = String(url || "").trim(); if (!rawUrl) return "";
  try {
    const u = new URL(rawUrl);
    const q = u.searchParams.get("q") || u.searchParams.get("query") || u.searchParams.get("destination");
    if (q) return decodeURIComponent(q);
    const placeMatch = u.pathname.match(/\/maps\/place\/([^/]+)/);
    if (placeMatch && placeMatch[1]) return decodeURIComponent(placeMatch[1].replace(/\+/g, " "));
    const coordMatch = rawUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coordMatch) return `${coordMatch[1]},${coordMatch[2]}`;
  } catch (_) {}
  return rawUrl;
}
function buildGoogleMapsRouteUrl(destination, waypoints = []) {
  const homeAddr = String(state.meta.homeAddress || "").trim();
  const originParam = homeAddr ? `&origin=${encodeURIComponent(homeAddr)}` : "";
  const dest = encodeURIComponent(destination || "");
  const cleanWp = (waypoints || []).map((w) => String(w || "").trim()).filter(Boolean);
  const wpParam = cleanWp.length ? `&waypoints=${encodeURIComponent(cleanWp.join("|"))}` : "";
  return `https://www.google.com/maps/dir/?api=1${originParam}&destination=${dest}${wpParam}&travelmode=driving`;
}
function buildTenkiCampUrl(customUrl = "") {
  const u = String(customUrl || "").trim();
  if (u && /^https?:\/\//i.test(u)) return u;
  return "https://tenki.jp/leisure/camp/";
}
function formatStayRange(startDateStr, nights = 1) {
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  const start = new Date(`${startDateStr || toLocalIsoDate()}T00:00:00`);
  const stayNights = Math.max(1, Number(nights || 1));
  const end = new Date(start); end.setDate(start.getDate() + stayNights);
  const fmt = (d) => `${d.getMonth() + 1}月${d.getDate()}日（${weekdays[d.getDay()]}）`;
  return `${fmt(start)}〜${fmt(end)} ${stayNights}泊`;
}
/* ★ 買い出しリスト改善：「ちょっと良い肉」が分割されない区切りルール */
function splitVoiceItems(text = "") {
  return String(text || "")
    .split(/[、,，・／/\n]+|\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
function toiletLabel(level) {
  if (level === 3) return "綺麗";
  if (level === 1) return "✕";
  return "普通";
}
function weatherText(code) {
  if (code === 0) return "☀️ 快晴"; if ([1, 2, 3].includes(code)) return "⛅ 晴/曇"; if ([45, 48].includes(code)) return "🌫 霧";
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "🌧 雨"; if ([71, 73, 75, 85, 86].includes(code)) return "❄️ 雪";
  if ([95, 96, 99].includes(code)) return "⛈ 雷雨"; return "🌤 天気";
}
function upsertById(arr, item) {
  const idx = arr.findIndex((x) => x.id === item.id);
  if (idx >= 0) arr[idx] = item;
  else arr.push(item);
}
function getSortedTemplates(itemType = "gear") {
  return state.templates
    .filter((t) => (t.itemType || "gear") === itemType)
    .sort((a, b) => {
      const ao = typeof a.order === "number" ? a.order : 99999;
      const bo = typeof b.order === "number" ? b.order : 99999;
      if (ao !== bo) return ao - bo;
      return String(a.name || "").localeCompare(String(b.name || ""), "ja");
    });
}

/* --- IndexedDB & Firestore 保存処理 --- */
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      STORES.forEach((name) => { if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: "id" }); });
    };
    req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
  });
}
function getAll(storeName) {
  return new Promise((resolve, reject) => {
    const tx = state.db.transaction(storeName, "readonly");
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve(req.result || []); req.onerror = () => reject(req.error);
  });
}
function putLocal(storeName, item) {
  return new Promise((resolve, reject) => {
    const tx = state.db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).put(item);
    tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error);
  });
}
function delLocal(storeName, id) {
  return new Promise((resolve, reject) => {
    const tx = state.db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error);
  });
}
async function putItem(storeName, item) {
  await putLocal(storeName, item);
  if (fsDb && item && item.id) {
    try {
      await fsDb.collection(storeName).doc(String(item.id)).set(item, { merge: true });
    } catch (e) {
      console.warn("Firestore save error:", storeName, e);
      alert("クラウドへの保存でエラーが出ました（サイズ上限などの可能性）。写真を減らすか別の写真をお試しください。");
    }
  }
}
async function delItem(storeName, id) {
  await delLocal(storeName, id);
  if (fsDb && id) {
    try { await fsDb.collection(storeName).doc(String(id)).delete(); } catch (e) { console.warn("Firestore delete error:", storeName, e); }
  }
}
async function markChange() {
  state.meta.changesSinceBackup = (state.meta.changesSinceBackup || 0) + 1;
  await putItem("meta", { id: "settings", ...state.meta });
}

/* ★ 自動画像圧縮（記録写真は高画質、キャンプ場サムネは軽量） */
function compressImage(file, maxEdge = 520, quality = 0.48, maxLen = 130000) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        let q = quality;
        let dataUrl = canvas.toDataURL("image/jpeg", q);
        while (dataUrl.length > maxLen && q > 0.3) {
          q -= 0.08;
          dataUrl = canvas.toDataURL("image/jpeg", q);
        }
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/* --- 写真拡大ライトボックス --- */
function openLightbox(srcOrList, options = {}) {
  document.querySelectorAll(".lightbox-dialog").forEach((el) => { try { el.close(); } catch (_) {} el.remove(); });
  const list = Array.isArray(srcOrList) ? srcOrList.filter(Boolean) : (srcOrList ? [srcOrList] : []);
  let currentIndex = Math.max(0, Math.min(Number(options.startIndex || 0), Math.max(0, list.length - 1)));
  const dlg = document.createElement("dialog");
  dlg.className = "lightbox-dialog";
  dlg.style.touchAction = "none";
  const close = () => { try { dlg.close(); } catch (_) {} dlg.remove(); resetViewportZoom(); };

  const renderSlide = () => {
    const currentSrc = list[currentIndex] || "";
    const hasMulti = list.length > 1;
    let scale = 1, tx = 0, ty = 0;

        dlg.innerHTML = `
      ${options.title ? `<div style="color:#fff;font-size:1.05rem;font-weight:800;text-align:center;margin-bottom:4px;padding:0 12px;">${esc(options.title)}</div>` : ""}
      ${hasMulti ? `<div style="color:#fff;font-size:0.9rem;font-weight:700;opacity:0.9;">${currentIndex + 1} / ${list.length}</div>` : ""}
      <div style="color:#fff;font-size:0.75rem;opacity:0.75;margin-bottom:4px;">2本指で拡大・縮小できます</div>
      <div id="lbStage" style="position:relative;display:flex;align-items:center;justify-content:center;width:100%;max-width:96vw;height:66vh;overflow:hidden;touch-action:none;">
        ${hasMulti ? `<button type="button" id="lbPrevBtn" style="position:absolute;left:4px;z-index:2;background:rgba(0,0,0,0.55);color:#fff;border:none;border-radius:999px;width:40px;height:40px;font-size:1.4rem;cursor:pointer;">‹</button>` : ""}
        ${currentSrc ? `<img id="lbMainImg" src="${currentSrc}" alt="拡大写真" style="max-width:100%;max-height:100%;object-fit:contain;transform-origin:center center;transition:transform 0.05s linear;touch-action:none;user-select:none;-webkit-user-select:none;">` : `<div class="cover-placeholder" style="color:#fff;">写真は未設定です</div>`}
        ${hasMulti ? `<button type="button" id="lbNextBtn" style="position:absolute;right:4px;z-index:2;background:rgba(0,0,0,0.55);color:#fff;border:none;border-radius:999px;width:40px;height:40px;font-size:1.4rem;cursor:pointer;">›</button>` : ""}
      </div>
      ${options.memo ? `<div style="color:#f3f4f6;font-size:0.85rem;text-align:center;margin:6px 12px 2px;padding:6px 10px;background:rgba(255,255,255,0.12);border-radius:8px;max-width:92vw;white-space:pre-wrap;line-height:1.4;">${esc(options.memo)}</div>` : ""}
      <div class="lightbox-actions">
        ${options.onReplace ? `<label class="btn btn-sm">📷 変更<input type="file" id="lbReplaceInput" accept="image/*" hidden></label>` : ""}
        ${options.onDelete && currentSrc ? `<button type="button" class="btn btn-sm btn-danger" id="lbDeleteBtn">🗑 削除</button>` : ""}
        <button type="button" class="btn btn-sm btn-outline" id="lbCloseBtn">閉じる</button>
      </div>
    `;
    dlg.querySelector("#lbCloseBtn").onclick = close;
    const prevBtn = dlg.querySelector("#lbPrevBtn"); const nextBtn = dlg.querySelector("#lbNextBtn");
    if (prevBtn) prevBtn.onclick = (e) => { e.stopPropagation(); currentIndex = (currentIndex - 1 + list.length) % list.length; renderSlide(); };
    if (nextBtn) nextBtn.onclick = (e) => { e.stopPropagation(); currentIndex = (currentIndex + 1) % list.length; renderSlide(); };

    const mainImg = dlg.querySelector("#lbMainImg");
    const stage = dlg.querySelector("#lbStage");
    if (mainImg && stage) {
      const applyTransform = () => { mainImg.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`; };
      let startDist = 0, startScale = 1, startX = 0, startY = 0, startTx = 0, startTy = 0;
      let isPinching = false, swipeStartX = 0, swipeStartY = 0;
      const getDist = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

      stage.addEventListener("touchstart", (e) => {
        if (e.touches.length === 2) {
          isPinching = true; startDist = getDist(e.touches[0], e.touches[1]); startScale = scale;
        } else if (e.touches.length === 1) {
          isPinching = false; startX = e.touches[0].clientX; startY = e.touches[0].clientY;
          swipeStartX = startX; swipeStartY = startY; startTx = tx; startTy = ty;
        }
      }, { passive: false });

      stage.addEventListener("touchmove", (e) => {
        if (e.touches.length === 2) {
          e.preventDefault(); isPinching = true;
          const dist = getDist(e.touches[0], e.touches[1]);
          if (startDist > 0) {
            scale = Math.max(1, Math.min(4, startScale * (dist / startDist)));
            if (scale === 1) { tx = 0; ty = 0; }
            applyTransform();
          }
        } else if (e.touches.length === 1 && scale > 1 && !isPinching) {
          e.preventDefault();
          tx = startTx + (e.touches[0].clientX - startX);
          ty = startTy + (e.touches[0].clientY - startY);
          applyTransform();
        }
      }, { passive: false });

      stage.addEventListener("touchend", (e) => {
        if (e.touches.length === 0 && !isPinching && scale === 1 && hasMulti) {
          const dx = e.changedTouches[0].clientX - swipeStartX;
          const dy = e.changedTouches[0].clientY - swipeStartY;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            currentIndex = dx < 0 ? (currentIndex + 1) % list.length : (currentIndex - 1 + list.length) % list.length;
            renderSlide();
          }
        }
        if (e.touches.length < 2) isPinching = false;
      }, { passive: true });
    }
    if (options.onReplace) {
      dlg.querySelector("#lbReplaceInput").onchange = async (e) => {
        const file = e.target.files?.[0]; if (!file) return;
        await options.onReplace(file, currentIndex); close();
      };
    }
    if (options.onDelete) {
      const delBtn = dlg.querySelector("#lbDeleteBtn");
      if (delBtn) delBtn.onclick = async () => { await options.onDelete(currentIndex); close(); };
    }
  };
  document.body.appendChild(dlg); dlg.showModal();
  dlg.onclick = (e) => { if (e.target === dlg) close(); };
  renderSlide();
}

/* --- ヘッダー・カバー・ナビ描画 --- */
function renderHeaderBrand() {
  const titleEl = document.querySelector(".app-title");
  if (titleEl) titleEl.innerHTML = `<img src="./assets/56D5B5CE-53DF-4E82-81DB-A3E323E8C172.jpeg" alt="右下キャンプ場" class="app-header__logo-banner">`;
}
function renderCoverBanner() {
  const banner = document.getElementById("backupBanner"); if (!banner) return;
  banner.className = "cover-box"; banner.classList.remove("hidden");
  banner.innerHTML = state.meta.coverPhoto ? `<img src="${state.meta.coverPhoto}" alt="カバー写真">` : `<div class="cover-placeholder">⛺ タップしてお気に入りのキャンプ写真をカバーに設定</div>`;
  banner.onclick = () => openLightbox(state.meta.coverPhoto, {
    onReplace: async (file) => { state.meta.coverPhoto = await compressImage(file, 720, 0.55, 180000); await putItem("meta", { id: "settings", ...state.meta }); renderCoverBanner(); },
    onDelete: async () => { state.meta.coverPhoto = ""; await putItem("meta", { id: "settings", ...state.meta }); renderCoverBanner(); }
  });
}
function setupBottomNav() {
  const nav = document.querySelector(".bottom-nav"); if (!nav) return;
  nav.innerHTML = NAV_ITEMS.map((item) => `<button type="button" class="nav-btn ${state.tab === item.tab ? "active" : ""}" data-tab="${item.tab}"><span class="nav-ico">${item.icon}</span><span>${item.label}</span></button>`).join("");
  nav.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tab = btn.dataset.tab; setupBottomNav(); render(); window.scrollTo({ top: 0, behavior: "instant" });
    });
  });
}

/* --- データ正規化 & Firebase同期 --- */
function normalizeCamp(c) {
  const facIds = getCampFacilityIds(c);
  return {
    ...c,
    payment: c.payment || "",
    groundType: c.groundType || "",
    weatherCheckUrl: c.weatherCheckUrl || "",
    weatherUrl: c.weatherUrl || "",
    weathernewsUrl: c.weathernewsUrl || "",
    shower: Boolean(c.shower || facIds.includes("shower")),
    isWish: Boolean(c.isWish),
    facilities: facIds
  };
}
function normalizePlan(p) {
  return {
    ...p,
    familyMemo: p.familyMemo ?? p.memo ?? "",
    lunchLabel: p.lunchLabel || "",
    lunchUrl: p.lunchUrl || "",
    extraUrl: p.extraUrl || "",
    priceEstimate: p.priceEstimate ?? "",
    addPower: Boolean(p.addPower),
    meals: (p.meals && typeof p.meals === "object") ? p.meals : {},
    selectedGears: Array.isArray(p.selectedGears) ? p.selectedGears : [],
    manualOverrides: p.manualOverrides || {}
  };
}
function normalizeTemplate(t, fallbackIdx = 99999) {
  return {
    ...t,
    name: normalizeGearName(t.name),
    qty: "",
    memo: t.memo || "",
    photoUrl: t.photoUrl || "",
    itemType: ["gear", "consumable", "packing"].includes(t.itemType) ? t.itemType : "gear",
    order: typeof t.order === "number" ? t.order : fallbackIdx
  };
}
function isTypingInForm() { const ae = document.activeElement; return ae && ["INPUT", "TEXTAREA", "SELECT"].includes(ae.tagName); }
function injectNoZoomStyle() {
  if (document.getElementById("noZoomStyle")) return;
  const st = document.createElement("style"); st.id = "noZoomStyle";
  st.textContent = "input, textarea, select { font-size: 16px !important; }";
  document.head.appendChild(st);
}
function initFirebaseSync() {
  if (!window.firebase) return;
  try { if (!firebase.apps.length) firebase.initializeApp(firebaseConfig); fsDb = firebase.firestore(); } catch (e) { console.warn("Firebase init error:", e); return; }
  unsubs.forEach((u) => { try { u(); } catch (_) {} }); unsubs.length = 0;
  const listen = (storeName, onDocs) => {
    const unsub = fsDb.collection(storeName).onSnapshot((snap) => onDocs(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), (err) => console.warn("Firestore sync error:", storeName, err));
    unsubs.push(unsub);
  };
  listen("camps", async (docs) => {
    const map = new Map(PRESET_CAMPS.map((c) => [c.id, normalizeCamp(c)]));
    docs.map(normalizeCamp).forEach((c) => map.set(c.id, c));
    state.camps = Array.from(map.values());
    for (const d of state.camps) await putLocal("camps", d);
    if (!isTypingInForm()) render();
  });
  listen("plans", async (docs) => {
    if (!docs.length) return;
    state.plans = docs.map(normalizePlan);
    if (!state.selectedPlanId || !state.plans.some((p) => p.id === state.selectedPlanId)) state.selectedPlanId = state.plans[0]?.id || null;
    for (const d of state.plans) await putLocal("plans", d);
    if (!isTypingInForm()) render();
  });
  /* ★ ギアが消えないマージ同期 */
  listen("templates", async (docs) => {
    const map = new Map(state.templates.map((t) => [t.id, t]));
    docs.forEach((d, idx) => map.set(d.id, normalizeTemplate(d, idx)));
    state.templates = Array.from(map.values());
    for (const d of state.templates) await putLocal("templates", d);
    if (!isTypingInForm()) render();
  });
  listen("lists", async (docs) => {
    const uniq = Array.from(new Map(docs.map((d) => [d.id, d])).values());
    state.lists = uniq;
    for (const d of uniq) await putLocal("lists", d);
    if (!isTypingInForm()) render();
  });
  listen("logs", async (docs) => {
    const uniq = Array.from(new Map(docs.map((d) => [d.id, d])).values());
    state.logs = uniq.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    for (const d of uniq) await putLocal("logs", d);
    if (!isTypingInForm()) render();
  });
  listen("meta", async (docs) => {
    const remote = docs.find((r) => r.id === "settings"); if (!remote) return;
    const prevCover = state.meta.coverPhoto;
    state.meta = { ...state.meta, ...remote };
    await putLocal("meta", { id: "settings", ...state.meta });
    if (prevCover !== state.meta.coverPhoto) renderCoverBanner();
    if (!isTypingInForm()) render();
  });
}

/* --- 初期化 --- */
async function init() {
  injectNoZoomStyle();
  state.db = await openDB();
  const [camps, plans, templates, lists, logs, metaRows] = await Promise.all(STORES.map(getAll));
  const campMap = new Map(PRESET_CAMPS.map((c) => [c.id, normalizeCamp(c)]));
  camps.filter((c) => !String(c.id).startsWith("camp-sample-")).map(normalizeCamp).forEach((c) => campMap.set(c.id, c));
  state.camps = Array.from(campMap.values());
  for (const c of state.camps) await putLocal("camps", c);

  state.plans = plans.map(normalizePlan);
  state.templates = templates.map((t, i) => normalizeTemplate(t, i));
  state.lists = Array.from(new Map(lists.map((d) => [d.id, d])).values());
  state.logs = Array.from(new Map(logs.map((d) => [d.id, d])).values()).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const savedMeta = metaRows.find((r) => r.id === "settings");
  if (savedMeta) state.meta = { ...state.meta, ...savedMeta };
  if (state.templates.length === 0) {
    const seeded = DEFAULT_GEAR_ITEMS.map((t, i) => ({
      id: `gear-${i + 1}`,
      name: t.name,
      qty: "",
      memo: t.memo || "",
      photoUrl: "",
      itemType: t.itemType || "gear",
      order: i,
      checked: false
    }));
    for (const t of seeded) await putLocal("templates", t);
    state.templates = seeded;
  }
  if (state.plans.length === 0) {
    const c0 = state.camps[0];
    const p = normalizePlan({
      id: "plan-default", title: c0?.name || "次回ファミリーキャンプ", campId: c0?.id || "", campName: c0?.name || "未選択",
      area: c0?.area || "", date: toLocalIsoDate(), nights: 1, checkIn: c0?.checkIn || "15:00",
      checkOut: c0?.checkOut || "14:00", cancelPolicy: c0?.cancelPolicy || "要確認", onsen: c0?.onsen || "なし",
      power: Boolean(c0?.power), winterOpen: Boolean(c0?.winterOpen), memo: "", familyMemo: "",
      breakfast: "home", bakeryMin: 0, lunch: "none", lunchLabel: "", lunchUrl: "", lunchMin: 0,
      extraLabel: "", extraUrl: "", extraMin: 0, driveToCampMin: c0?.driveMinutes || 45,
      priceEstimate: c0?.feeEstimate || "", addPower: false,
      meals: {}, selectedGears: [], manualOverrides: {}
    });
    await putLocal("plans", p); state.plans = [p];
  }
  state.selectedPlanId = state.plans[0]?.id || null;
  if (navigator.storage?.persist) state.meta.persistGranted = await navigator.storage.persist().catch(() => null);
  if (navigator.storage?.estimate) state.meta.storageEstimate = await navigator.storage.estimate().catch(() => null);
  await putLocal("meta", { id: "settings", ...state.meta });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);
  initFirebaseSync(); updateOnlineStatus(); setupBottomNav();
  document.getElementById("quickBackupBtn")?.addEventListener("click", exportJSON);
  renderHeaderBrand(); renderCoverBanner(); render();
}
function updateOnlineStatus() {
  const el = document.getElementById("statusLine"); if (!el) return;
  if (!navigator.onLine) el.textContent = "オフライン中・端末内保存（復帰時に同期）";
  else if (fsDb) el.textContent = "オンライン・クラウド同期中";
  else el.textContent = "オンライン・ローカル保存";
}
function computeSchedule(plan) {
  const toMin = (t) => { const [h, m] = (t || "13:00").split(":").map(Number); return h * 60 + m; };
  const toStr = (m) => { const norm = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(norm / 60)).padStart(2, "0")}:${String(norm % 60).padStart(2, "0")}`; };
  const checkInMin = toMin(plan.checkIn || "13:00");
  const drive = Number(plan.driveToCampMin || 90);
  const bakery = plan.breakfast === "home" ? 0 : Number(plan.bakeryMin ?? state.meta.bakeryStayMin ?? 20);
  const lunch = plan.lunch === "none" ? 0 : Number(plan.lunchMin ?? state.meta.shopMin ?? 15);
  const extra = Number(plan.extraMin || 0);
  const rest = Number(state.meta.restMin || 15);
  const totalRouteMin = drive + bakery + lunch + extra;
  const autoDepart = checkInMin - totalRouteMin - rest;
  const ov = plan.manualOverrides || {};
  const depart = ov.depart || toStr(autoDepart);
  const limitDepart = toStr(checkInMin - drive);
  const etaArrive = toStr(toMin(depart) + totalRouteMin);
  return { depart, limitDepart, etaArrive, isLate: toMin(depart) > toMin(limitDepart), isManual: Boolean(ov.depart), bakery, lunch, extra, drive, totalRouteMin };
}
function render() {
  const root = document.getElementById("viewRoot"); if (!root) return;
  const banner = document.getElementById("backupBanner");
  if (banner) banner.classList.toggle("hidden", state.tab !== "home");
  if (state.tab === "home") renderHome(root);
  if (state.tab === "camps") renderCamps(root);
  if (state.tab === "plan") renderPlan(root);
  if (state.tab === "lists") renderLists(root);
  if (state.tab === "logs") renderLogs(root);
  if (state.tab === "settings") renderSettings(root);
}

/* ★ 前日＋キャンプ日程（最大16日先）の天気・気温・降水確率・最大風速を表示 */
async function loadCampDatesWeather(lat, lng, startDateStr, nights, targetId) {
  const el = document.getElementById(targetId); if (!el) return;
  if (!navigator.onLine) { el.textContent = "オフラインのため天気を取得できません"; return; }
  const start = new Date(`${startDateStr}T00:00:00`);
  const prevDay = new Date(start); prevDay.setDate(start.getDate() - 1);
  const end = new Date(start); end.setDate(start.getDate() + Math.max(1, Number(nights || 1)));
  const startIso = toLocalIsoDate(prevDay);
  const endIso = toLocalIsoDate(end);

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((start - today) / 86400000);
  if (diffDays > 15) {
    el.innerHTML = `<span class="muted">約2週間前になると予報（前日含む）が表示されます。</span>`;
    return;
  }
  if (diffDays < -5) {
    el.innerHTML = `<span class="muted">過去の予定のため予報は表示されません。</span>`;
    return;
  }
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,windspeed_10m_max&windspeed_unit=ms&timezone=Asia%2FTokyo&start_date=${startIso}&end_date=${endIso}`;
    const res = await fetch(url); if (!res.ok) throw new Error();
    const data = await res.json(); const d = data.daily; if (!d || !d.time || !d.time.length) throw new Error();
    el.innerHTML = d.time.map((dt, i) => {
      const isPrev = dt === startIso;
      const windVal = d.windspeed_10m_max?.[i];
      const windText = windVal !== undefined && windVal !== null ? `${Math.round(windVal)}m/s` : "-";
      return `
        <div class="schedule-row" style="font-size:0.84rem;padding:2px 0;${isPrev ? "opacity:0.82;" : ""}">
          <span><strong>${dt.slice(5)}</strong>${isPrev ? "<span style='font-size:0.72rem;'>(前日)</span>" : ""} ${weatherText(d.weathercode[i])}</span>
          <span>${Math.round(d.temperature_2m_max[i])}℃/${Math.round(d.temperature_2m_min[i])}℃ ・ 傘${d.precipitation_probability_max[i] ?? "-"}% ・ 風${windText}</span>
        </div>
      `;
    }).join("");
  } catch (_) {
    el.textContent = "予報を取得できませんでした（右上のtenki.jpをご確認ください）";
  }
}

function getPlanWaypoints(plan) {
  const wp = [];
  if (plan?.lunch && plan.lunch !== "none") { const w1 = extractWaypointFromInput(plan.lunchLabel, plan.lunchUrl); if (w1) wp.push(w1); }
  const w2 = extractWaypointFromInput(plan?.extraLabel, plan?.extraUrl); if (w2) wp.push(w2);
  return wp;
}

/* ============================================================================
 * 1. 予定（旧ホーム）画面 — プロ目線の優先度順＆リンク整理版
 * ============================================================================ */
function renderHome(root) {
  const plan = state.plans.find((p) => p.id === state.selectedPlanId) || state.plans[0];
  const sch = plan ? computeSchedule(plan) : null;
  const camp = plan ? state.camps.find((c) => c.id === plan.campId) : null;
  const campName = plan?.campName || camp?.name || plan?.title || "未設定";
  const area = plan?.area || camp?.area || "";
  const lat = camp?.lat ?? 34.4859; const lng = camp?.lng ?? 133.3623;
  const gmapHomeUrl = buildGoogleMapsRouteUrl(`${campName} ${area}`, getPlanWaypoints(plan));
  const gmapNowUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${campName} ${area}`)}&travelmode=driving`;
  const tenkiUrl = buildTenkiCampUrl(camp?.weatherUrl);
  const wnUrl = (camp?.weathernewsUrl || "").trim();

  const facIds = camp ? getCampFacilityIds(camp) : [];
  const facIconsOnly = [
    ...facIds.map((id) => FACILITY_OPTIONS.find((o) => o.id === id)?.icon || ""),
    camp?.carEntry ? "🚗" : "",
    camp?.winterOpen ? "❄️" : ""
  ].filter(Boolean).join(" ");

  const basePrice = Number(plan?.priceEstimate !== "" && plan?.priceEstimate !== undefined ? plan.priceEstimate : (camp?.feeEstimate || 0));
  const powerAddYen = (plan?.addPower && camp) ? parseYenNumber(camp.powerFee) : 0;
  const totalPrice = basePrice + powerAddYen;
  const countdown = plan ? formatCountdown(plan.date) : "";

  const selectedGears = Array.isArray(plan?.selectedGears) ? plan.selectedGears : [];
  const remainGears = selectedGears.filter((g) => !g.checked).length;
  const planShopping = state.lists.filter((l) => l.planId === plan?.id && l.kind === "shopping");
  const remainShop = planShopping.filter((l) => !l.checked).length;
  const packingItems = state.templates.filter((t) => t.itemType === "packing");
  const remainPacking = packingItems.filter((t) => !t.checked).length;

  const mealSlots = plan ? getMealSlots(plan.nights || 1) : [];
  const filledMeals = mealSlots.map((s) => ({ label: s.label, val: (plan?.meals?.[s.key] || "").trim() })).filter((m) => m.val);

  const badgeStyle = (remain) => remain === 0
    ? "background:#dcfce7;color:#15803d;border:1px solid #86efac;"
    : "background:#fff;color:#1f2937;border:1px solid #d1d5db;";

  root.innerHTML = `
    <div class="card" style="border-left:5px solid #2d5a43;padding-top:12px;">
      ${plan ? `
        <div style="background:#2d5a43;color:#fff;border-radius:10px;padding:10px 14px;text-align:center;font-weight:800;font-size:1.15rem;letter-spacing:0.5px;margin-bottom:10px;">
          ${esc(countdown)}
        </div>
        <div class="muted" style="font-size:0.88rem;margin-bottom:2px;">${esc(formatStayRange(plan.date, plan.nights || 1))}</div>
        <p style="margin:2px 0 10px;font-size:1.25rem;font-weight:700;color:#2d5a43;text-decoration:underline;text-underline-offset:6px;"><strong>${esc(campName)}</strong></p>

        <!-- ★ 準備状況3ボタン（最上部で1タップ確認） -->
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px;">
          <button type="button" class="btn btn-sm" id="homeGearCheckBtn" style="padding:8px 4px;font-size:0.78rem;display:flex;flex-direction:column;align-items:center;gap:2px;${badgeStyle(remainGears)}">
            <span>🧰 ギア</span>
            <strong style="font-size:0.85rem;">${remainGears === 0 && selectedGears.length ? "✔ 完了" : `残${remainGears}`}</strong>
          </button>
          <button type="button" class="btn btn-sm" id="homeShopCheckBtn" style="padding:8px 4px;font-size:0.78rem;display:flex;flex-direction:column;align-items:center;gap:2px;${badgeStyle(remainShop)}">
            <span>🛒 買出</span>
            <strong style="font-size:0.85rem;">${remainShop === 0 && planShopping.length ? "✔ 完了" : `残${remainShop}`}</strong>
          </button>
          <button type="button" class="btn btn-sm" id="homePackingCheckBtn" style="padding:8px 4px;font-size:0.78rem;display:flex;flex-direction:column;align-items:center;gap:2px;${badgeStyle(remainPacking)}">
            <span>🎒 持物</span>
            <strong style="font-size:0.85rem;">${remainPacking === 0 && packingItems.length ? "✔ 完了" : `残${remainPacking}`}</strong>
          </button>
        </div>

        <!-- ★ 天気枠（tenki.jp / WN / 様子見を集約） -->
        <div class="weather-box">
          <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:4px;gap:8px;flex-wrap:wrap;">
            <div class="weather-title" style="margin:0;">🌤 現地の天気（前日〜日程）</div>
            <div class="row" style="gap:8px;margin:0;">
              <a href="${esc(tenkiUrl)}" target="_blank" rel="noopener" style="font-size:0.8rem;font-weight:700;">tenki.jp ↗</a>
              ${wnUrl ? `<a href="${esc(wnUrl)}" target="_blank" rel="noopener" style="font-size:0.8rem;font-weight:700;">WN ↗</a>` : ""}
            </div>
          </div>
          <div class="weather-body" id="homeWeather">読み込み中…</div>
          ${camp?.weatherCheckUrl ? `<a class="btn btn-sm btn-outline" href="${esc(camp.weatherCheckUrl)}" target="_blank" rel="noopener" style="width:100%;margin-top:6px;text-align:center;">📹 キャンプ様子見 ↗</a>` : ""}
        </div>

        <!-- ★ 出発目安・ルート枠（自宅から／現在地からの2ボタン） -->
        <div class="highlight-box">
          <div class="schedule-row"><span>出発目安${sch.isManual ? "（手動）" : "（余裕あり）"}</span><span class="schedule-time">${sch.depart}</span></div>
          <div class="${sch.isLate ? "limit-warn" : "muted"}">最終出発リミット（直行）：${sch.limitDepart} ${sch.isLate ? "⚠ 遅刻注意" : ""}</div>
          <div class="schedule-row" style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(0,0,0,0.12);font-size:0.92rem;">
            <span>ルート目安（合計）</span>
            <strong>約${sch.totalRouteMin}分</strong>
          </div>
          <div class="muted" style="font-size:0.8rem;margin-bottom:8px;">移動${sch.drive}分 / 朝+${sch.bakery}分 / 昼+${sch.lunch}分${sch.extra ? ` / 他+${sch.extra}分` : ""}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <a class="btn btn-sm btn-outline" href="${gmapHomeUrl}" target="_blank" rel="noopener" style="text-align:center;font-size:0.8rem;">🏠 自宅から経路 ↗</a>
            <a class="btn btn-sm btn-outline" href="${gmapNowUrl}" target="_blank" rel="noopener" style="text-align:center;font-size:0.8rem;">📍 現在地から ↗</a>
          </div>
        </div>

        ${filledMeals.length ? `<div class="memo-box" style="margin-top:8px;"><div class="memo-box-title">🍳 キャンプ飯メモ</div>${filledMeals.map((m) => `<div class="schedule-row" style="font-size:0.9rem;"><span class="muted">${esc(m.label)}</span><strong>${esc(m.val)}</strong></div>`).join("")}</div>` : ""}
        <div class="memo-box" style="margin-top:8px;"><div class="memo-box-title">📝 我が家メモ（今回の計画）</div><p>${esc(plan.familyMemo || "メモなし")}</p></div>

        <div class="detail-list" style="margin-top:8px;">
          <div class="detail-row"><span class="detail-key">IN / OUT</span><span class="detail-val"><strong>${esc(plan.checkIn || "13:00")} / ${esc(plan.checkOut || "11:00")}</strong></span></div>
          <div class="detail-row"><span class="detail-key">トータル料金</span><span class="detail-val"><strong>¥${totalPrice.toLocaleString()}</strong>${plan.addPower ? `（電源含）` : ""}</span></div>
          <div class="detail-row"><span class="detail-key">支払い</span><span class="detail-val">${esc(camp?.payment || "要確認")}</span></div>
          <div class="detail-row"><span class="detail-key">設備</span><span class="detail-val" style="font-size:1.1rem;letter-spacing:2px;">${facIconsOnly || "—"}</span></div>
        </div>
        <div class="memo-box" style="margin-top:8px;">
          <div class="memo-box-title">📋 キャンセル料</div>
          <p style="white-space:pre-wrap;font-size:0.88rem;line-height:1.45;margin:0;">${esc(plan.cancelPolicy || "要確認")}</p>
        </div>
      ` : "<p class='muted'>まだ計画がありません。「探す」タブからキャンプ場を選んで「計画する」を押してください。</p>"}
    </div>
  `;
  if (plan) {
    loadCampDatesWeather(lat, lng, plan.date, plan.nights || 1, "homeWeather");
    document.getElementById("homeGearCheckBtn")?.addEventListener("click", () => openHomeGearChecklistModal(plan));
    document.getElementById("homeShopCheckBtn")?.addEventListener("click", () => openPlanShoppingModal(plan));
    document.getElementById("homePackingCheckBtn")?.addEventListener("click", () => {
      state.tab = "lists";
      state.gearSubTab = "packing";
      setupBottomNav();
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }
}

function openHomeGearChecklistModal(plan) {
  const dlg = document.getElementById("modalDialog"); const box = document.getElementById("modalContent");
  const gears = Array.isArray(plan.selectedGears) ? plan.selectedGears : [];
  const pending = gears.filter((g) => !g.checked); const done = gears.filter((g) => g.checked);
  box.innerHTML = `
    <div class="row" style="justify-content:space-between;align-items:center;"><h3 style="margin:0;">🧰 今回のマイギア（残り${pending.length}点）</h3><button type="button" class="btn btn-sm btn-outline" id="openSelectGearFromHome">編集</button></div>
    <p class="muted" style="margin:6px 0;">チェックすると完了済み（下）へ移動します。</p>
    ${pending.length ? pending.map((g) => `<div class="list-item"><label class="row" style="margin:0;flex:1;gap:8px;"><input type="checkbox" data-home-gchk="${esc(g.gearId)}"><span>${esc(g.name)}</span></label></div>`).join("") : `<p class="muted">${gears.length ? "🎉 すべての荷物をチェック済みです！" : "まだ持参ギアが選ばれていません。「編集」から選んでください。"}</p>`}
    ${done.length ? `<details style="margin-top:10px;"><summary class="muted" style="cursor:pointer;">チェック済み（${done.length}点）</summary>${done.map((g) => `<div class="list-item"><label class="row" style="margin:0;flex:1;gap:8px;"><input type="checkbox" data-home-gchk="${esc(g.gearId)}" checked><span class="checked-text">${esc(g.name)}</span></label></div>`).join("")}</details>` : ""}
    <div class="row" style="margin-top:12px;"><button type="button" class="btn btn-sm btn-outline" id="closeHomeGchkBtn">閉じる</button></div>
  `;
  showModalClean(dlg, box);
  document.getElementById("closeHomeGchkBtn").onclick = () => { dlg.close(); render(); };
  document.getElementById("openSelectGearFromHome").onclick = () => openPlanGearSelectModal(plan);
  box.querySelectorAll("[data-home-gchk]").forEach((cb) => {
    cb.onchange = async () => {
      const target = plan.selectedGears.find((x) => x.gearId === cb.dataset.homeGchk); if (!target) return;
      target.checked = cb.checked; await putItem("plans", plan); await markChange(); openHomeGearChecklistModal(plan);
    };
  });
}

function openPlanGearSelectModal(plan) {
  const dlg = document.getElementById("modalDialog"); const box = document.getElementById("modalContent");
  const selectedIds = new Set((plan.selectedGears || []).map((g) => g.gearId));
  const gearItems = getSortedTemplates("gear");
  const consumableItems = getSortedTemplates("consumable");
  const renderCheckList = (items) => items.map((g) => `<div class="list-item"><label class="row" style="margin:0;flex:1;gap:8px;"><input type="checkbox" class="plan-gear-sel" value="${esc(g.id)}" data-name="${esc(normalizeGearName(g.name))}" ${selectedIds.has(g.id) ? "checked" : ""}><span>${esc(normalizeGearName(g.name))}</span></label></div>`).join("");

  box.innerHTML = `
    <h3 style="margin:0 0 6px;">今回持っていくギアを選択</h3>
    <p class="muted" style="margin:0 0 10px;">チェックを入れたギアが「予定」画面のリストに表示されます。</p>
    <div style="max-height:55vh;overflow-y:auto;">
      <div class="muted" style="font-size:0.8rem;font-weight:700;margin:6px 0 2px;">🧰 ギア（${gearItems.length}点）</div>
      ${gearItems.length ? renderCheckList(gearItems) : `<p class="muted">ギアが登録されていません。</p>`}
      ${consumableItems.length ? `<div class="muted" style="font-size:0.8rem;font-weight:700;margin:10px 0 2px;">🧴 消耗品（${consumableItems.length}点）</div>${renderCheckList(consumableItems)}` : ""}
    </div>
    <div class="row" style="margin-top:12px;"><button type="button" class="btn btn-sm" id="savePlanGearsBtn">保存する</button><button type="button" class="btn btn-sm btn-outline" id="cancelPlanGearsBtn">閉じる</button></div>
  `;
  showModalClean(dlg, box);
  document.getElementById("cancelPlanGearsBtn").onclick = () => dlg.close();
  document.getElementById("savePlanGearsBtn").onclick = async () => {
    const prevMap = new Map((plan.selectedGears || []).map((g) => [g.gearId, Boolean(g.checked)]));
    plan.selectedGears = Array.from(box.querySelectorAll(".plan-gear-sel:checked")).map((el) => ({ gearId: el.value, name: el.dataset.name, checked: prevMap.get(el.value) || false }));
    await putItem("plans", plan); await markChange(); dlg.close(); render();
  };
}

function openPlanShoppingModal(plan) {
  const dlg = document.getElementById("modalDialog"); const box = document.getElementById("modalContent");
  /* ★ 「残少」「要購入」の消耗品を買い出しリストへ自動追加（重複防止付き） */
  const needBuy = state.templates.filter((t) => (t.itemType || "gear") === "consumable" && (t.stockStatus === "low" || t.stockStatus === "buy"));
  needBuy.forEach((c) => {
    const label = `${c.name}${c.stockStatus === "buy" ? "（要購入）" : "（残少）"}`;
    const exists = state.lists.some((l) => l.planId === plan.id && l.kind === "shopping" && String(l.name || "").startsWith(c.name));
    if (!exists) {
      const item = { id: uid("item"), planId: plan.id, kind: "shopping", category: "消耗品", name: label, qty: "1", checked: false };
      upsertById(state.lists, item);
      putItem("lists", item);
    }
  });
  const rows = state.lists.filter((l) => l.planId === plan.id && l.kind === "shopping");
  const pending = rows.filter((r) => !r.checked); const done = rows.filter((r) => r.checked);
  box.innerHTML = `
    <h3 style="margin:0 0 6px;">🛒 今回の買い出し（残り${pending.length}点）</h3>
    <div class="row" style="margin-bottom:8px;">
      <input id="modalShopName" placeholder="例：ちょっと良い肉、キャベツ（Enterで追加）" style="flex:1;">
      <button type="button" class="btn btn-sm btn-outline" id="modalShopVoiceBtn">🎤</button>
      <button type="button" class="btn btn-sm" id="modalShopAddBtn">追加</button>
    </div>
    ${pending.length ? pending.map((r) => `<div class="list-item"><label class="row" style="margin:0;flex:1;gap:8px;"><input type="checkbox" data-mshop-chk="${r.id}"><span>${esc(r.name)}</span></label><button type="button" class="btn btn-sm btn-outline" data-mshop-del="${r.id}">削除</button></div>`).join("") : `<p class="muted">${rows.length ? "🎉 すべて購入済みです！" : "買い出し項目はまだありません。"}</p>`}
    ${done.length ? `<details style="margin-top:10px;"><summary class="muted" style="cursor:pointer;">購入済み（${done.length}点）</summary>${done.map((r) => `<div class="list-item"><label class="row" style="margin:0;flex:1;gap:8px;"><input type="checkbox" data-mshop-chk="${r.id}" checked><span class="checked-text">${esc(r.name)}</span></label><button type="button" class="btn btn-sm btn-outline" data-mshop-del="${r.id}">削除</button></div>`).join("")}</details>` : ""}
    <div class="row" style="margin-top:12px;"><button type="button" class="btn btn-sm btn-outline" id="closeModalShopBtn">閉じる</button></div>
  `;
  showModalClean(dlg, box);
  const inputEl = document.getElementById("modalShopName");
  const addBatch = async (rawText) => {
    const names = splitVoiceItems(rawText); if (!names.length) return;
    for (const name of names) {
      const item = { id: uid("item"), planId: plan.id, kind: "shopping", category: "食材", name, qty: "1", checked: false };
      upsertById(state.lists, item);
      await putItem("lists", item);
    }
    await markChange(); openPlanShoppingModal(plan);
    setTimeout(() => document.getElementById("modalShopName")?.focus(), 20);
  };
  document.getElementById("closeModalShopBtn").onclick = () => { dlg.close(); render(); };
  document.getElementById("modalShopAddBtn").onclick = () => addBatch(inputEl.value);
  /* ★ 改行（Enter）でそのまま追加（日本語変換確定のEnterは無視） */
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      addBatch(inputEl.value);
    }
  });
  const voiceBtn = document.getElementById("modalShopVoiceBtn");
  voiceBtn.onclick = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("入力欄をタップしてiPhoneキーボードの音声入力で話してください。"); inputEl.focus(); return; }
    const rec = new SR(); rec.lang = "ja-JP"; voiceBtn.textContent = "…";
    rec.onresult = async (e) => { voiceBtn.textContent = "🎤"; await addBatch(e.results[0][0].transcript); };
    rec.onerror = rec.onend = () => { voiceBtn.textContent = "🎤"; };
    rec.start();
  };
  box.querySelectorAll("[data-mshop-chk]").forEach((cb) => {
    cb.onchange = async () => {
      const item = state.lists.find((x) => x.id === cb.dataset.mshopChk); if (!item) return;
      item.checked = cb.checked;
      await putItem("lists", item);
      /* ★ 購入済みにしたら「持ち物」へ自動追加（重複防止＆（要購入）（残少）を自動カット） */
      if (item.checked) {
        const cleanName = String(item.name || "").replace(/[（(](要購入|残少)[）)]/g, "").trim();
        const exists = state.templates.some((t) => t.itemType === "packing" && t.name === cleanName);
        if (cleanName && !exists) {
          const maxOrder = state.templates.filter((t) => t.itemType === "packing").reduce((m, x) => Math.max(m, typeof x.order === "number" ? x.order : 0), -1);
          const packItem = { id: uid("pack"), name: cleanName, qty: "", memo: "", photoUrl: "", itemType: "packing", order: maxOrder + 1, checked: false, stockStatus: "ok" };
          upsertById(state.templates, packItem);
          await putItem("templates", packItem);
        }
      }
      await markChange();
      openPlanShoppingModal(plan);
    };
  });
  box.querySelectorAll("[data-mshop-del]").forEach((b) => {
    b.onclick = async () => {
      await delItem("lists", b.dataset.mshopDel); state.lists = state.lists.filter((x) => x.id !== b.dataset.mshopDel); await markChange(); openPlanShoppingModal(plan);
    };
  });
}

/* ============================================================================
 * 2. 探す画面（地図180px＆写真未登録時は仮画像を出さずコンパクト化）
 * ============================================================================ */
function getFilteredCamps() {
  const f = state.filters;
  return state.camps.filter((c) => {
    const facIds = getCampFacilityIds(c);
    if (!f.showExcluded && c.isExcluded) return false;
    if (f.onlyFav && !c.isFavorite) return false;
    if (f.wish && !c.isWish) return false;
    if (f.power && !c.power) return false;
    if (f.onsenOnly && (!c.onsen || c.onsen === "なし")) return false;
    if (f.shower && !c.shower && !facIds.includes("shower")) return false;
    if (f.playground && !c.playground && !facIds.includes("playground")) return false;
    if (f.winter && !c.winterOpen) return false;
    if (f.q && !`${c.name} ${c.area}`.toLowerCase().includes(f.q.toLowerCase())) return false;
    return true;
  }).sort((a, b) => a.driveMinutes - b.driveMinutes);
}

function renderCampCardsOnly() {
  const items = getFilteredCamps();
  const countEl = document.getElementById("campCountTitle");
  if (countEl) countEl.textContent = `キャンプ場を探す（${items.length}件）`;
  const listEl = document.getElementById("campListContainer"); if (!listEl) return;

  listEl.innerHTML = items.map((c) => {
    const realPhotos = Array.isArray(c.photos) && c.photos.length ? c.photos : [];
    const facIds = getCampFacilityIds(c);
    const facilityChips = facIds.map((id) => { const opt = FACILITY_OPTIONS.find((o) => o.id === id); return opt ? `<span class="fac-chip ok">${opt.icon} ${opt.label}</span>` : ""; }).join("");
    const chips = [
      facilityChips,
      `<span class="fac-chip ${c.toiletLevel === 3 ? "ok" : ""}">🚻 ${toiletLabel(c.toiletLevel)}</span>`,
      c.carEntry ? `<span class="fac-chip">🚗 乗入可</span>` : "",
      c.winterOpen ? `<span class="fac-chip">❄️ 冬営業</span>` : "",
      c.groundType && c.groundType !== "要確認" ? `<span class="fac-chip">🏕 ${esc(c.groundType)}</span>` : "",
      c.payment && c.payment !== "要確認" ? `<span class="fac-chip">💴 ${esc(c.payment)}</span>` : ""
    ].filter(Boolean).join("");
    return `
      <div class="card card-tap" data-open-camp="${c.id}">
        ${realPhotos.length ? `<div class="photo-carousel">${realPhotos.map((src, idx) => `<img src="${src}" class="list-photo-zoom" data-camp-id="${c.id}" data-photo-idx="${idx}" alt="${esc(c.name)}">`).join("")}</div>` : ""}
        <div class="row" style="justify-content:space-between;align-items:flex-start;">
          <div><strong style="font-size:1.02rem;">${c.isFavorite ? "★ " : ""}${c.isWish ? "📌 " : ""}${esc(c.name)}</strong><div class="muted">${esc(c.area || "")}${c.isExcluded ? "（非表示中）" : ""}</div></div>
          <span class="badge badge-green">🚗 約${c.driveMinutes}分</span>
        </div>
        <div class="row" style="margin-top:6px;"><span class="badge">IN ${esc(c.checkIn || "13:00")} / OUT ${esc(c.checkOut || "11:00")}</span></div>
        <div class="icon-row">${chips}</div>
        <div class="price-line">サイト料金：¥${Number(c.feeEstimate || 0).toLocaleString()}（電源 ${esc(c.powerFee || "要確認")}）</div>
      </div>
    `;
  }).join("");

  listEl.querySelectorAll(".list-photo-zoom").forEach((img) => {
    img.onclick = (e) => { e.stopPropagation(); const c = state.camps.find((x) => x.id === img.dataset.campId); if (c && c.photos?.length) openLightbox(c.photos, { startIndex: Number(img.dataset.photoIdx || 0) }); };
  });
  listEl.querySelectorAll("[data-open-camp]").forEach((el) => { el.onclick = () => openCampDetailModal(el.dataset.openCamp); });
}

function renderCamps(root) {
  const f = state.filters; const items = getFilteredCamps();
  root.innerHTML = `
    <div class="card">
      <div class="row" style="justify-content:space-between;"><h2 style="margin:0;" id="campCountTitle">キャンプ場を探す（${items.length}件）</h2><button type="button" class="btn btn-sm" id="addCampBtn">+ 追加</button></div>
      <div style="margin-top:8px;"><input id="campQ" placeholder="名称・エリア検索" value="${esc(f.q)}" style="width:100%;"></div>
      <div class="row" style="margin-top:8px;flex-wrap:wrap;">
        <label class="row" style="margin:0;"><input type="checkbox" id="fFav" ${f.onlyFav ? "checked" : ""}>★お気に入り</label>
        <label class="row" style="margin:0;"><input type="checkbox" id="fWish" ${f.wish ? "checked" : ""}>📌行ってみたい</label>
        <label class="row" style="margin:0;"><input type="checkbox" id="fPower" ${f.power ? "checked" : ""}>🔌電源</label>
        <label class="row" style="margin:0;"><input type="checkbox" id="fOnsen" ${f.onsenOnly ? "checked" : ""}>♨️温泉</label>
        <label class="row" style="margin:0;"><input type="checkbox" id="fShower" ${f.shower ? "checked" : ""}>🚿シャワー</label>
        <label class="row" style="margin:0;"><input type="checkbox" id="fPlayground" ${f.playground ? "checked" : ""}>🛝遊具</label>
        <label class="row" style="margin:0;"><input type="checkbox" id="fWinter" ${f.winter ? "checked" : ""}>❄️冬営業</label>
        <label class="row" style="margin:0;"><input type="checkbox" id="fExcl" ${f.showExcluded ? "checked" : ""}>非表示も表示</label>
      </div>
      <div id="mapBox" style="height:180px;"></div>
    </div>
    <div id="campListContainer"></div>
  `;
  renderCampCardsOnly();
  window.__openCampDetailFromMap = (id) => openCampDetailModal(id);
  if (window.L && navigator.onLine) {
    const map = L.map("mapBox").setView([34.85, 133.35], 8);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors", maxZoom: 18 }).addTo(map);
    items.filter((c) => c.lat && c.lng).forEach((c) => {
      L.marker([c.lat, c.lng]).addTo(map).bindPopup(`<strong>${esc(c.name)}</strong><br>車目安 ${c.driveMinutes}分<br><button type="button" onclick="window.__openCampDetailFromMap('${c.id}')">詳細を見る</button>`);
    });
  }
  document.getElementById("campQ").oninput = (e) => { f.q = e.target.value; renderCampCardsOnly(); };
  [["fFav","onlyFav"],["fWish","wish"],["fPower","power"],["fOnsen","onsenOnly"],["fShower","shower"],["fPlayground","playground"],["fWinter","winter"],["fExcl","showExcluded"]].forEach(([id, key]) => {
    document.getElementById(id).onchange = (e) => { f[key] = e.target.checked; renderCamps(root); };
  });
  document.getElementById("addCampBtn").onclick = () => openCampEditModal(null);
}

function openCampDetailModal(campId) {
  const c = state.camps.find((x) => x.id === campId); if (!c) return;
  const gmapUrl = buildGoogleMapsRouteUrl(`${c.name} ${c.area || ""}`);
  const tenkiUrl = buildTenkiCampUrl(c.weatherUrl);
  const wnUrl = (c.weathernewsUrl || "").trim();
  const facIds = getCampFacilityIds(c);
  const dlg = document.getElementById("modalDialog"); const box = document.getElementById("modalContent");
  box.innerHTML = `
    <div class="row" style="justify-content:space-between;align-items:center;gap:4px;margin-bottom:4px;">
      <h3 style="margin:0;flex:1;word-break:break-word;">${esc(c.name)}</h3>
      <button type="button" id="wishCampBtn" aria-label="行ってみたい切替" style="background:none;border:none;font-size:1.5rem;line-height:1;cursor:pointer;padding:2px 6px;opacity:${c.isWish ? "1" : "0.28"};">📌</button>
      <button type="button" id="favCampBtn" aria-label="お気に入り切替" style="background:none;border:none;font-size:1.7rem;line-height:1;cursor:pointer;padding:2px 6px;color:${c.isFavorite ? "#eab308" : "#9ca3af"};">${c.isFavorite ? "★" : "☆"}</button>
    </div>
    <p class="muted" style="margin:0 0 8px;">${esc(c.area || "")}</p>
    <div class="facility-badges" style="margin-bottom:8px;">
      ${facIds.map((id) => { const opt = FACILITY_OPTIONS.find((o) => o.id === id); return opt ? `<span class="facility-badge">${opt.icon} ${opt.label}</span>` : ""; }).join("")}
      ${c.carEntry ? `<span class="facility-badge">🚗 車乗入</span>` : ""}
      ${c.winterOpen ? `<span class="facility-badge">❄️ 冬営業</span>` : ""}
    </div>
    <div class="highlight-box">
      <div class="schedule-row"><span>チェックイン / アウト</span><strong>${esc(c.checkIn || "13:00")} / ${esc(c.checkOut || "11:00")}</strong></div>
      <div class="schedule-row"><span>サイト料金（電源）</span><strong>¥${Number(c.feeEstimate || 0).toLocaleString()}（${esc(c.powerFee || "要確認")}）</strong></div>
      <div class="schedule-row"><span>支払い</span><strong>${esc(c.payment || "要確認")}</strong></div>
      <div class="schedule-row"><span>所要時間目安</span><strong>約${c.driveMinutes}分</strong></div>
      <div class="schedule-row"><span>サイト地面</span><strong>${esc(c.groundType || "未登録")}</strong></div>
      <div class="schedule-row"><span>トイレ清潔度</span><strong>${toiletLabel(c.toiletLevel)}</strong></div>
    </div>
    <div class="memo-box" style="margin-top:8px;">
      <div class="memo-box-title">📋 キャンセル料</div>
      <p style="white-space:pre-wrap;font-size:0.88rem;line-height:1.45;margin:0;">${esc(c.cancelPolicy || "要確認")}</p>
    </div>
    <div class="memo-box"><div class="memo-box-title">📝 我が家メモ</div><p>${esc(c.memo || "メモなし")}</p></div>
    <div style="margin-top:10px;">
      <div class="row" style="justify-content:space-between;"><strong>📷 キャンプ場写真（最大6枚）</strong><label class="btn btn-sm btn-outline" style="margin:0;">追加<input type="file" id="campPhotosInput" accept="image/*" multiple hidden></label></div>
      ${(c.photos || []).length ? `<div class="photo-grid">${c.photos.map((src, i) => `<img src="${src}" class="camp-zoom-img" data-photo-idx="${i}" alt="キャンプ場写真">`).join("")}</div>` : `<p class="muted" style="margin:4px 0;">未登録</p>`}
    </div>
    <div style="margin-top:10px;">
      <div class="row" style="justify-content:space-between;"><strong>🗺 場内マップ</strong><label class="btn btn-sm btn-outline" style="margin:0;">📷 撮影・追加<input type="file" id="siteMapInput" accept="image/*" hidden></label></div>
      ${c.siteMapPhoto ? `<img src="${c.siteMapPhoto}" class="sitemap-img" id="siteMapImg" alt="場内マップ" style="width:100%;max-height:240px;object-fit:contain;margin-top:6px;border-radius:8px;cursor:pointer;">` : `<p class="muted" style="margin:6px 0;">場内マップ未登録です。</p>`}
    </div>
    <div class="row" style="margin-top:10px;">
      ${c.officialUrl ? `<a class="btn btn-sm btn-outline" href="${esc(c.officialUrl)}" target="_blank" rel="noopener">公式サイト ↗</a>` : ""}
      ${c.napUrl ? `<a class="btn btn-sm btn-outline" href="${esc(c.napUrl)}" target="_blank" rel="noopener">なっぷ ↗</a>` : ""}
      ${c.weatherCheckUrl ? `<a class="btn btn-sm btn-outline" href="${esc(c.weatherCheckUrl)}" target="_blank" rel="noopener">キャンプ様子見 ↗</a>` : ""}
      <a class="btn btn-sm btn-outline" href="${esc(tenkiUrl)}" target="_blank" rel="noopener">tenki.jp ↗</a>
      ${wnUrl ? `<a class="btn btn-sm btn-outline" href="${esc(wnUrl)}" target="_blank" rel="noopener">ウェザーニュース ↗</a>` : ""}
      <a class="btn btn-sm btn-outline" href="${gmapUrl}" target="_blank" rel="noopener">Googleマップ経路（自宅出発）</a>
    </div>
    <p class="muted" style="font-size:0.78rem;margin:10px 0 0;text-align:right;">最終更新日：${esc(c.checkedAt || "未記録")}</p>
    <div class="row" style="margin-top:10px;">
      <button type="button" class="btn" id="useForPlanBtn">🗓️ 計画する</button>
      <button type="button" class="btn btn-outline btn-sm" id="editCampBtn">編集</button>
      <button type="button" class="btn btn-secondary btn-sm" id="exclCampBtn">${c.isExcluded ? "再表示" : "非表示"}</button>
      <button type="button" class="btn btn-outline btn-sm" style="color:#b91c1c;border-color:#fca5a5;" id="delCampBtn">削除</button>
      <button type="button" class="btn btn-outline btn-sm" id="closeDlgBtn">閉じる</button>
    </div>
  `;
  showModalClean(dlg, box);

  const getLatestCamp = () => state.camps.find((x) => x.id === campId) || c;

  box.querySelectorAll(".camp-zoom-img").forEach((img) => {
    img.onclick = () => {
      const target = getLatestCamp();
      openLightbox(target.photos, {
        startIndex: Number(img.dataset.photoIdx),
        onReplace: async (file, activeIdx) => {
          target.photos[activeIdx] = await compressImage(file, 520, 0.48, 130000);
          await putItem("camps", target); await markChange(); openCampDetailModal(campId);
        },
        onDelete: async (activeIdx) => {
          target.photos.splice(activeIdx, 1);
          await putItem("camps", target); await markChange(); openCampDetailModal(campId);
        }
      });
    };
  });
  box.querySelector("#campPhotosInput").onchange = async (e) => {
    const files = Array.from(e.target.files || []); if (!files.length) return;
    const target = getLatestCamp();
    const current = Array.isArray(target.photos) ? [...target.photos] : [];
    for (const f of files) {
      if (current.length >= 6) break;
      current.push(await compressImage(f, 520, 0.48, 130000));
    }
    const updated = { ...target, photos: current.slice(0, 6) };
    upsertById(state.camps, updated);
    await putItem("camps", updated); await markChange(); openCampDetailModal(campId);
  };
  box.querySelector("#siteMapInput").onchange = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const dataUrl = await compressImage(file, 640, 0.5, 160000);
      const target = getLatestCamp();
      const updated = { ...target, siteMapPhoto: dataUrl };
      upsertById(state.camps, updated);
      await putItem("camps", updated); await markChange(); openCampDetailModal(campId);
    } catch (err) {
      alert("画像の読み込みに失敗しました。別の写真でお試しください。");
    }
  };
  const mapImg = box.querySelector("#siteMapImg");
  if (mapImg) {
    mapImg.onclick = () => {
      const target = getLatestCamp();
      openLightbox(target.siteMapPhoto, {
        onReplace: async (file) => {
          const dataUrl = await compressImage(file, 640, 0.5, 160000);
          const updated = { ...target, siteMapPhoto: dataUrl };
          upsertById(state.camps, updated);
          await putItem("camps", updated); await markChange(); openCampDetailModal(campId);
        },
        onDelete: async () => {
          const updated = { ...target, siteMapPhoto: "" };
          upsertById(state.camps, updated);
          await putItem("camps", updated); await markChange(); openCampDetailModal(campId);
        }
      });
    };
  }
  box.querySelector("#editCampBtn").onclick = () => openCampEditModal(getLatestCamp());
  box.querySelector("#closeDlgBtn").onclick = () => dlg.close();
  box.querySelector("#wishCampBtn").onclick = async () => {
    const target = getLatestCamp(); const nextVal = !target.isWish;
    const updated = { ...target, isWish: nextVal };
    upsertById(state.camps, updated);
    const btn = box.querySelector("#wishCampBtn"); if (btn) btn.style.opacity = nextVal ? "1" : "0.28";
    await putItem("camps", updated); await markChange(); render();
  };
  box.querySelector("#favCampBtn").onclick = async () => {
    const target = getLatestCamp(); const nextVal = !target.isFavorite;
    const updated = { ...target, isFavorite: nextVal };
    upsertById(state.camps, updated);
    const btn = box.querySelector("#favCampBtn");
    if (btn) { btn.style.color = nextVal ? "#eab308" : "#9ca3af"; btn.textContent = nextVal ? "★" : "☆"; }
    await putItem("camps", updated); await markChange(); render();
  };
  box.querySelector("#exclCampBtn").onclick = async () => {
    const target = getLatestCamp();
    const updated = { ...target, isExcluded: !target.isExcluded };
    upsertById(state.camps, updated);
    await putItem("camps", updated); await markChange(); dlg.close(); render();
  };
  box.querySelector("#delCampBtn").onclick = async () => {
    const target = getLatestCamp();
    if (!confirm(`「${target.name}」を削除しますか？`)) return;
    await delItem("camps", target.id); state.camps = state.camps.filter((x) => x.id !== target.id);
    await markChange(); dlg.close(); render();
  };
  box.querySelector("#useForPlanBtn").onclick = async () => {
    const target = getLatestCamp();
    const plan = state.plans.find((p) => p.id === state.selectedPlanId) || state.plans[0];
    if (plan) {
      const oldShopItems = state.lists.filter((l) => l.planId === plan.id && l.kind === "shopping");
      for (const item of oldShopItems) await delItem("lists", item.id);
      state.lists = state.lists.filter((l) => !(l.planId === plan.id && l.kind === "shopping"));

      Object.assign(plan, {
        campId: target.id, campName: target.name, title: target.name, area: target.area || "",
        checkIn: target.checkIn || "13:00", checkOut: target.checkOut || "11:00",
        cancelPolicy: target.cancelPolicy || "要確認", onsen: target.onsen || "なし",
        power: Boolean(target.power), winterOpen: Boolean(target.winterOpen),
        driveToCampMin: Number(target.driveMinutes || 90),
        priceEstimate: target.feeEstimate ?? "",
        addPower: false,
        breakfast: "home", bakeryMin: 0,
        lunch: "none", lunchMin: 0, lunchLabel: "", lunchUrl: "",
        extraLabel: "", extraUrl: "", extraMin: 0,
        meals: {}, familyMemo: "", memo: "", manualOverrides: {}
      });
      await putItem("plans", plan); await markChange();
    }
    dlg.close(); state.tab = "plan"; setupBottomNav(); render();
    window.scrollTo({ top: 0, behavior: "instant" });
  };
}

function openCampEditModal(existing = null) {
  const dlg = document.getElementById("modalDialog"); const box = document.getElementById("modalContent");
  const c = existing || {}; const currentFac = new Set(getCampFacilityIds(c));
  box.innerHTML = `
    <h3>${existing ? "キャンプ場を編集" : "キャンプ場を追加"}</h3>
    <div class="form-stack">
      <label>名称<input id="mName" value="${esc(c.name || "")}"></label>
      <label>エリア・住所<input id="mArea" value="${esc(c.area || "広島県/岡山県")}"></label>
      <label>車目安（分）<input id="mDrive" type="number" value="${c.driveMinutes ?? 90}"></label>
      <div class="grid-2">
        <label>サイト料金（円）<input id="mFee" type="number" value="${c.feeEstimate ?? 7000}"></label>
        <label>電源追加料金<input id="mPowerFee" value="${esc(c.powerFee || "要確認")}" placeholder="例：+¥1,000"></label>
      </div>
      <label>支払い<input id="mPayment" value="${esc(c.payment || "")}" placeholder="例：現金のみ / カード・PayPay可"></label>
      <div class="grid-2">
        <label>チェックイン<input id="mIn" type="time" value="${esc(c.checkIn || "13:00")}"></label>
        <label>チェックアウト<input id="mOut" type="time" value="${esc(c.checkOut || "11:00")}"></label>
      </div>
      <div style="margin:2px 0;">
        <div class="muted" style="font-size:0.85rem;margin-bottom:4px;">設備</div>
        <div class="row" style="flex-wrap:wrap;gap:8px;">
          ${FACILITY_OPTIONS.map((opt) => `<label class="row" style="margin:0;"><input type="checkbox" class="mFac" value="${opt.id}" ${currentFac.has(opt.id) ? "checked" : ""}>${opt.icon} ${opt.label}</label>`).join("")}
          <label class="row" style="margin:0;"><input type="checkbox" id="mCar" ${c.carEntry !== false ? "checked" : ""}>🚗乗入</label>
          <label class="row" style="margin:0;"><input type="checkbox" id="mWinter" ${c.winterOpen ? "checked" : ""}>❄️冬営業</label>
        </div>
      </div>
      <label>サイト地面<input id="mGround" value="${esc(c.groundType || "")}" placeholder="例：芝 / 土 / 砂利 / ウッドデッキ"></label>
      <div class="grid-2">
        <label>トイレ清潔度<select id="mToilet"><option value="3" ${(c.toiletLevel ?? 3) === 3 ? "selected" : ""}>綺麗</option><option value="2" ${c.toiletLevel === 2 ? "selected" : ""}>普通</option><option value="1" ${c.toiletLevel === 1 ? "selected" : ""}>✕</option></select></label>
        <label>温泉区分<select id="mOnsen"><option ${c.onsen === "近隣" ? "selected" : ""}>近隣</option><option ${c.onsen === "場内" ? "selected" : ""}>場内</option><option ${c.onsen === "なし" ? "selected" : ""}>なし</option></select></label>
      </div>
      <label>キャンセル料<textarea id="mCancelPolicy" placeholder="例：\n7日前〜：30%\n前日：50%\n当日：100%">${esc(c.cancelPolicy || "")}</textarea></label>
      <label>我が家メモ<textarea id="mMemo">${esc(c.memo || "")}</textarea></label>
      <label>公式サイトURL<input id="mOfficial" value="${esc(c.officialUrl || "")}"></label>
      <label>なっぷURL<input id="mNap" value="${esc(c.napUrl || "")}"></label>
      <label>キャンプ様子見URL<input id="mWeatherCheckUrl" type="url" value="${esc(c.weatherCheckUrl || "")}" placeholder="気象チェックサイトなどのURL"></label>
      <label>tenki.jp キャンプ場URL<input id="mWeatherUrl" type="url" value="${esc(c.weatherUrl || "")}" placeholder="https://tenki.jp/leisure/camp/..."></label>
      <label>ウェザーニュースURL<input id="mWeathernewsUrl" type="url" value="${esc(c.weathernewsUrl || "")}" placeholder="https://weathernews.jp/..."></label>
    </div>
    <div class="row" style="margin-top:12px;"><button type="button" class="btn" id="mSave">${existing ? "更新する" : "保存する"}</button><button type="button" class="btn btn-outline" id="mCancel">閉じる</button></div>
  `;
  showModalClean(dlg, box);
  setTimeout(() => { if (document.activeElement) document.activeElement.blur(); }, 10);

  box.querySelector("#mCancel").onclick = () => { if (existing) openCampDetailModal(existing.id); else dlg.close(); };
  box.querySelector("#mSave").onclick = async () => {
    const name = box.querySelector("#mName").value.trim(); if (!name) return;
    const rawWeatherCheckUrl = box.querySelector("#mWeatherCheckUrl").value.trim();
    if (rawWeatherCheckUrl && !/^https?:\/\//i.test(rawWeatherCheckUrl)) { alert("キャンプ様子見URLは http:// または https:// から始まるURLを入力してください。"); return; }
    const rawWeatherUrl = box.querySelector("#mWeatherUrl").value.trim();
    if (rawWeatherUrl && !/^https?:\/\//i.test(rawWeatherUrl)) { alert("tenki.jp URLは http:// または https:// から始まるURLを入力してください。"); return; }
    const rawWeathernewsUrl = box.querySelector("#mWeathernewsUrl").value.trim();
    if (rawWeathernewsUrl && !/^https?:\/\//i.test(rawWeathernewsUrl)) { alert("ウェザーニュースURLは http:// または https:// から始まるURLを入力してください。"); return; }
    const selectedFac = Array.from(box.querySelectorAll(".mFac:checked")).map((el) => el.value);
    const todayStr = toLocalIsoDate();
    const payload = {
      id: existing ? existing.id : uid("camp"),
      name,
      area: box.querySelector("#mArea").value.trim(),
      lat: existing?.lat ?? 34.85,
      lng: existing?.lng ?? 133.35,
      driveMinutes: Number(box.querySelector("#mDrive").value || 90),
      feeEstimate: Number(box.querySelector("#mFee").value || 0),
      powerFee: box.querySelector("#mPowerFee").value.trim() || "要確認",
      payment: box.querySelector("#mPayment").value.trim() || "要確認",
      checkIn: box.querySelector("#mIn").value || "13:00",
      checkOut: box.querySelector("#mOut").value || "11:00",
      hotWater: selectedFac.includes("hot_water"),
      shower: selectedFac.includes("shower"),
      power: selectedFac.includes("power"),
      playground: selectedFac.includes("playground"),
      facilities: selectedFac,
      carEntry: box.querySelector("#mCar").checked,
      winterOpen: box.querySelector("#mWinter").checked,
      groundType: box.querySelector("#mGround").value.trim(),
      toiletLevel: Number(box.querySelector("#mToilet").value || 2),
      onsen: box.querySelector("#mOnsen").value,
      cancelPolicy: box.querySelector("#mCancelPolicy").value.trim() || "要確認",
      memo: box.querySelector("#mMemo").value.trim(),
      officialUrl: box.querySelector("#mOfficial").value.trim(),
      napUrl: box.querySelector("#mNap").value.trim(),
      weatherCheckUrl: rawWeatherCheckUrl,
      weatherUrl: rawWeatherUrl,
      weathernewsUrl: rawWeathernewsUrl,
      checkedAt: todayStr,
      siteMapPhoto: existing?.siteMapPhoto || "",
      photos: existing?.photos || [],
      rating: existing?.rating ?? 3,
      isFavorite: existing?.isFavorite ?? false,
      isWish: existing?.isWish ?? false,
      isExcluded: existing?.isExcluded ?? false
    };
    upsertById(state.camps, payload);
    await putItem("camps", payload); await markChange(); render();
    if (existing) openCampDetailModal(existing.id); else dlg.close();
  };
}

/* ============================================================================
 * 3. 計画画面（出発目安強調＆保存ボタン全幅）
 * ============================================================================ */
function renderTimeOptions(selected) {
  return TIME_OPTIONS.map((m) => `<option value="${m}" ${Number(selected) === m ? "selected" : ""}>+${m}分</option>`).join("");
}
function renderPlan(root) {
  const plan = state.plans.find((p) => p.id === state.selectedPlanId) || state.plans[0];
  if (!plan) { root.innerHTML = `<div class="card"><p class="muted">計画がありません。</p></div>`; return; }
  const camp = state.camps.find((c) => c.id === plan.campId);
  const sch = computeSchedule(plan);
  const selectedGears = Array.isArray(plan.selectedGears) ? plan.selectedGears : [];
  const planShopping = state.lists.filter((l) => l.planId === plan.id && l.kind === "shopping");
  const gmapUrl = buildGoogleMapsRouteUrl(`${plan.campName || plan.title} ${plan.area || ""}`, getPlanWaypoints(plan));
  const powerAddYen = camp ? parseYenNumber(camp.powerFee) : 0;
  const calcTotal = () => Number(document.getElementById("pPrice")?.value || 0) + (document.getElementById("pAddPower")?.checked ? powerAddYen : 0);

  root.innerHTML = `
    <div class="card">
      <h2 style="margin-bottom:4px;">${esc(plan.campName || plan.title)}</h2>
      <div class="muted" style="margin-bottom:10px;">${esc(formatStayRange(plan.date, plan.nights || 1))}</div>
      <div class="form-stack">
        <div class="grid-2"><label>利用日<input id="pDate" type="date" value="${esc(plan.date)}"></label><label>泊数<input id="pNights" type="number" min="1" value="${plan.nights || 1}"></label></div>
        <div class="grid-2" style="align-items:end;">
          <label>概算料金（円）<input id="pPrice" type="number" value="${esc(plan.priceEstimate ?? camp?.feeEstimate ?? "")}" placeholder="例：6000"></label>
          <label class="row" style="margin:0 0 8px;gap:6px;"><input type="checkbox" id="pAddPower" ${plan.addPower ? "checked" : ""}><span>🔌 電源追加（${esc(camp?.powerFee || "要確認")}）</span></label>
        </div>
        <div class="muted" id="pTotalPreview" style="margin-top:-4px;font-size:0.88rem;">トータル目安：<strong>¥${(Number(plan.priceEstimate || 0) + (plan.addPower ? powerAddYen : 0)).toLocaleString()}</strong></div>
        <div class="grid-2">
          <label>朝食<select id="pBreak"><option value="home" ${plan.breakfast === "home" ? "selected" : ""}>自宅（+0分）</option><option value="bakery" ${plan.breakfast === "bakery" ? "selected" : ""}>パン屋に寄る</option><option value="shop" ${plan.breakfast === "shop" ? "selected" : ""}>途中購入</option></select></label>
          <label>朝食の滞在時間<select id="pBreakMin" ${plan.breakfast === "home" ? "disabled" : ""}>${renderTimeOptions(plan.breakfast === "home" ? 0 : (plan.bakeryMin ?? 20))}</select></label>
        </div>
        <div class="grid-2">
          <label>昼食/買い出し<select id="pLunch"><option value="shop" ${plan.lunch === "shop" ? "selected" : ""}>スーパーに寄る</option><option value="eat" ${plan.lunch === "eat" ? "selected" : ""}>昼食を食べる</option><option value="none" ${plan.lunch === "none" ? "selected" : ""}>寄らない（+0分）</option></select></label>
          <label>昼食/買出し時間<select id="pLunchMin" ${plan.lunch === "none" ? "disabled" : ""}>${renderTimeOptions(plan.lunch === "none" ? 0 : (plan.lunchMin ?? 15))}</select></label>
        </div>
        <div class="grid-2">
          <label>昼食・買出し店名<input id="pLunchLabel" value="${esc(plan.lunchLabel || "")}" placeholder="例：ハーツ / ○○食堂"></label>
          <label>昼食・店リンクURL<input id="pLunchUrl" type="url" value="${esc(plan.lunchUrl || "")}" placeholder="https://..."></label>
        </div>
        <div class="grid-2">
          <label>寄り道・観光<input id="pExtraLabel" value="${esc(plan.extraLabel || "")}" placeholder="例：ジョイフルパーク"></label>
          <label>所要時間<select id="pExtraMin">${renderTimeOptions(plan.extraMin ?? 0)}</select></label>
        </div>
        <label>寄り道リンクURL<input id="pExtraUrl" type="url" value="${esc(plan.extraUrl || "")}" placeholder="https://..."></label>
        <div class="memo-box" style="margin-top:4px;"><div class="memo-box-title">🍳 キャンプ飯メモ（泊数連動）</div><div id="planMealsContainer" class="form-stack">${renderMealInputsHtml(plan.nights || 1, plan.meals || {})}</div></div>
        <label>我が家メモ（今回の計画専用）<textarea id="pFamilyMemo" placeholder="今回のチェックアウト目安や寄りたい場所など">${esc(plan.familyMemo || "")}</textarea></label>
      </div>
      <div class="highlight-box" style="border-left:5px solid #2d5a43;background:#eef5f0;">
        <div class="schedule-row"><span>出発目安${sch.isManual ? "（手動指定）" : "（余裕あり）"}</span><span class="schedule-time" id="schDepart">${sch.depart}</span></div>
        <div class="${sch.isLate ? "limit-warn" : "muted"}" id="schLimit">最終出発リミット（直行）：${sch.limitDepart} ${sch.isLate ? "⚠ 遅刻注意" : ""}</div>
        <div class="muted" style="margin-top:4px;font-size:0.85rem;" id="schRouteTotal">ルート目安（合計）：約${sch.totalRouteMin}分</div>
      </div>
      <div class="grid-2" style="margin:8px 0;align-items:end;"><label>出発時刻を直接指定（任意）<input type="time" id="ovDepart" value="${plan.manualOverrides?.depart || ""}"></label><button type="button" class="btn btn-outline btn-sm" id="resetOvBtn">自動計算に戻す</button></div>
      <div class="row" style="margin:10px 0;flex-wrap:wrap;gap:6px;">
        <button type="button" class="btn btn-sm btn-outline" id="openPlanGearsBtn">🧰 持参ギアを選ぶ（${selectedGears.length}）</button>
        <button type="button" class="btn btn-sm btn-outline" id="openPlanShopBtn">🛒 買い出しリスト（${planShopping.length}）</button>
        <a class="btn btn-sm btn-outline" id="planRouteLink" href="${gmapUrl}" target="_blank" rel="noopener">経由地付きルート ↗</a>
        ${plan.lunchUrl ? `<a class="btn btn-sm btn-outline" href="${esc(plan.lunchUrl)}" target="_blank" rel="noopener">昼食リンク ↗</a>` : ""}
        ${plan.extraUrl ? `<a class="btn btn-sm btn-outline" href="${esc(plan.extraUrl)}" target="_blank" rel="noopener">寄り道リンク ↗</a>` : ""}
      </div>
      <button type="button" class="btn" id="savePlanBtn" style="width:100%;padding:12px;font-size:1rem;">計画を保存</button>
    </div>
  `;
  const collectMeals = () => {
    const next = { ...(plan.meals || {}) };
    root.querySelectorAll(".meal-input").forEach((el) => { next[el.dataset.mealKey] = el.value.trim(); });
    return next;
  };
  let autoSaveTimer = null;
  const scheduleAutoSave = () => { clearTimeout(autoSaveTimer); autoSaveTimer = setTimeout(async () => { await putItem("plans", plan); }, 300); };
  const bindMealAutoSave = () => { root.querySelectorAll(".meal-input").forEach((el) => { el.addEventListener("input", () => { plan.meals = collectMeals(); scheduleAutoSave(); }); }); };
  document.getElementById("pNights").addEventListener("change", (e) => {
    plan.meals = collectMeals(); plan.nights = Math.max(1, Number(e.target.value || 1));
    document.getElementById("planMealsContainer").innerHTML = renderMealInputsHtml(plan.nights, plan.meals);
    bindMealAutoSave(); scheduleAutoSave();
  });
  const syncLive = () => {
    plan.date = document.getElementById("pDate").value;
    plan.nights = Math.max(1, Number(document.getElementById("pNights").value || 1));
    plan.priceEstimate = document.getElementById("pPrice").value;
    plan.addPower = document.getElementById("pAddPower").checked;
    const tp = document.getElementById("pTotalPreview");
    if (tp) tp.innerHTML = `トータル目安：<strong>¥${calcTotal().toLocaleString()}</strong>`;

    const breakEl = document.getElementById("pBreak"); const breakMinEl = document.getElementById("pBreakMin");
    const lunchEl = document.getElementById("pLunch"); const lunchMinEl = document.getElementById("pLunchMin");
    plan.breakfast = breakEl.value;
    if (plan.breakfast === "home") { breakMinEl.value = "0"; breakMinEl.disabled = true; plan.bakeryMin = 0; }
    else { breakMinEl.disabled = false; plan.bakeryMin = Number(breakMinEl.value || 0); }
    plan.lunch = lunchEl.value;
    if (plan.lunch === "none") { lunchMinEl.value = "0"; lunchMinEl.disabled = true; plan.lunchMin = 0; }
    else { lunchMinEl.disabled = false; plan.lunchMin = Number(lunchMinEl.value || 0); }
    plan.lunchLabel = document.getElementById("pLunchLabel").value.trim();
    plan.lunchUrl = document.getElementById("pLunchUrl").value.trim();
    plan.extraLabel = document.getElementById("pExtraLabel").value.trim();
    plan.extraUrl = document.getElementById("pExtraUrl").value.trim();
    plan.extraMin = Number(document.getElementById("pExtraMin").value || 0);
    plan.meals = collectMeals(); plan.familyMemo = document.getElementById("pFamilyMemo").value.trim();
    plan.manualOverrides = { depart: document.getElementById("ovDepart").value || "" };
    const next = computeSchedule(plan);
    document.getElementById("schDepart").textContent = next.depart;
    document.getElementById("schLimit").textContent = `最終出発リミット（直行）：${next.limitDepart} ${next.isLate ? "⚠ 間に合わない可能性あり" : ""}`;
    const rt = document.getElementById("schRouteTotal");
    if (rt) rt.textContent = `ルート目安（合計）：約${next.totalRouteMin}分`;
    const routeLink = document.getElementById("planRouteLink");
    if (routeLink) routeLink.href = buildGoogleMapsRouteUrl(`${plan.campName || plan.title} ${plan.area || ""}`, getPlanWaypoints(plan));
    scheduleAutoSave();
  };
  ["pDate", "pNights", "pPrice", "pAddPower", "pBreak", "pBreakMin", "pLunch", "pLunchMin", "pLunchLabel", "pLunchUrl", "pExtraLabel", "pExtraUrl", "pExtraMin", "pFamilyMemo", "ovDepart"].forEach((id) => {
    document.getElementById(id).addEventListener("change", syncLive);
    document.getElementById(id).addEventListener("input", syncLive);
  });
  bindMealAutoSave();
  document.getElementById("planRouteLink")?.addEventListener("click", async () => { syncLive(); await putItem("plans", plan); });
  document.getElementById("openPlanGearsBtn").onclick = () => openPlanGearSelectModal(plan);
  document.getElementById("openPlanShopBtn").onclick = () => openPlanShoppingModal(plan);
  document.getElementById("savePlanBtn").onclick = async () => { syncLive(); await putItem("plans", plan); await markChange(); state.tab = "home"; setupBottomNav(); render(); window.scrollTo({ top: 0, behavior: "instant" }); };
  document.getElementById("resetOvBtn").onclick = async () => { plan.manualOverrides = {}; await putItem("plans", plan); await markChange(); renderPlan(root); };
}
/* ============================================================================
 * 4. マイギア画面（3タブ：ギア／消耗品／持ち物・写真拡大に名前とメモ渡し）
 * ============================================================================ */
function renderLists(root) {
  const activeType = ["gear", "consumable", "packing"].includes(state.gearSubTab) ? state.gearSubTab : "gear";
  const sorted = getSortedTemplates(activeType);
  const gearCount = getSortedTemplates("gear").length;
  const consumableCount = getSortedTemplates("consumable").length;
  const packingItems = getSortedTemplates("packing");
  const packingCount = packingItems.length;

  const isPacking = activeType === "packing";
  const pendingPack = isPacking ? packingItems.filter((x) => !x.checked) : [];
  const donePack = isPacking ? packingItems.filter((x) => x.checked) : [];

  const placeholderText = activeType === "gear"
    ? "ギア名を追加（例：マルチグリドル）"
    : activeType === "consumable"
    ? "消耗品を追加（例：紙コップ・ゴミ袋）"
    : "持ち物を追加（例：塩コショウ、毛布）";

  const renderPackingRow = (g, checked) => `
    <div class="list-item" style="display:flex;align-items:center;gap:8px;padding:8px 4px;border-bottom:1px solid rgba(0,0,0,0.08);background:#fff;">
      <label class="row" style="margin:0;flex:1;min-width:0;gap:8px;">
        <input type="checkbox" data-pack-chk="${esc(g.id)}" ${checked ? "checked" : ""}>
        <span class="${checked ? "checked-text" : ""}" style="word-break:break-word;font-size:0.95rem;">${esc(g.name)}</span>
      </label>
      <button type="button" class="btn btn-sm btn-outline" data-pack-del="${esc(g.id)}" style="flex-shrink:0;padding:4px 8px;color:#b91c1c;border-color:#fca5a5;">削除</button>
    </div>
  `;

  root.innerHTML = `
    <div class="card">
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-bottom:10px;">
        <button type="button" class="btn btn-sm ${activeType === "gear" ? "" : "btn-outline"}" id="subTabGear" style="padding:6px 2px;font-size:0.78rem;">🧰 ギア(${gearCount})</button>
        <button type="button" class="btn btn-sm ${activeType === "consumable" ? "" : "btn-outline"}" id="subTabConsumable" style="padding:6px 2px;font-size:0.78rem;">🧴 消耗品(${consumableCount})</button>
        <button type="button" class="btn btn-sm ${activeType === "packing" ? "" : "btn-outline"}" id="subTabPacking" style="padding:6px 2px;font-size:0.78rem;">🎒 持ち物(${packingCount})</button>
      </div>
      <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;">
        <h2 style="margin:0;font-size:1.1rem;">${activeType === "gear" ? `マイギア（${sorted.length}点）` : activeType === "consumable" ? `消耗品（${sorted.length}点）` : `持ち物（残り${pendingPack.length}点）`}</h2>
        ${isPacking && donePack.length ? `<button type="button" class="btn btn-sm btn-outline" id="clearDonePackingBtn" style="font-size:0.75rem;color:#b91c1c;border-color:#fca5a5;padding:4px 8px;">チェック済みを整理</button>` : ""}
      </div>
      <p class="muted" style="margin:0 0 10px;font-size:0.82rem;">
        ${isPacking
          ? "家にある調味料・鍋・毛布や、買い出しで買ったものが自動で入ります。準備したらチェックして下へ移動。"
          : `左端の <strong>≡</strong> を掴んで並び替えできます。${activeType === "consumable" ? "右のステータスはタップで切替（OK→残少→要購入）。" : "写真タップで拡大（名前・メモ表示）。"}`}
      </p>
      <div class="row" style="margin-bottom:10px;">
        <input id="newGearName" placeholder="${placeholderText}" style="flex:1;">
        <button type="button" class="btn btn-sm" id="addGearBtn">追加</button>
      </div>
      ${isPacking ? `
        <div id="packingListWrap">
          ${pendingPack.length ? pendingPack.map((g) => renderPackingRow(g, false)).join("") : `<p class="muted">${packingCount ? "🎉 すべての持ち物を準備済みです！" : "まだ持ち物がありません。上の入力欄や買い出しリストから追加されます。"}</p>`}
          ${donePack.length ? `<details style="margin-top:10px;"><summary class="muted" style="cursor:pointer;">準備済み（${donePack.length}点）</summary>${donePack.map((g) => renderPackingRow(g, true)).join("")}</details>` : ""}
        </div>
      ` : `
        <div id="gearDragList" style="display:flex;flex-direction:column;">
          ${sorted.length ? sorted.map((g) => `
            <div class="list-item gear-drag-row" data-gear-id="${esc(g.id)}" style="display:flex;align-items:center;gap:8px;padding:8px 4px;border-bottom:1px solid rgba(0,0,0,0.08);background:#fff;position:relative;">
              <span class="drag-handle" style="cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;font-size:1.35rem;color:#6b7280;padding:8px 10px;margin:-4px 0;flex-shrink:0;display:flex;align-items:center;">≡</span>
              ${g.photoUrl ? `<img src="${g.photoUrl}" class="gear-thumb" data-view-gear-photo="${esc(g.id)}" alt="${esc(g.name)}" style="width:40px;height:40px;object-fit:cover;border-radius:6px;flex-shrink:0;">` : ""}
              <div style="flex:1;min-width:0;word-break:break-word;font-size:0.95rem;line-height:1.3;">${esc(normalizeGearName(g.name))}</div>
              ${activeType === "consumable" ? (() => {
                const st = g.stockStatus || "ok";
                const cfg = st === "buy"
                  ? { label: "要購入", bg: "#fee2e2", color: "#b91c1c", border: "#fca5a5" }
                  : st === "low"
                  ? { label: "残少", bg: "#fef3c7", color: "#b45309", border: "#fcd34d" }
                  : { label: "OK", bg: "#dcfce7", color: "#15803d", border: "#86efac" };
                return `<button type="button" class="btn btn-sm" data-cycle-stock="${esc(g.id)}" style="flex-shrink:0;padding:4px 8px;font-size:0.75rem;background:${cfg.bg};color:${cfg.color};border:1px solid ${cfg.border};">${cfg.label}</button>`;
              })() : ""}
              <button type="button" class="btn btn-sm btn-outline" data-open-gear-edit="${esc(g.id)}" style="flex-shrink:0;padding:4px 10px;">編集</button>
            </div>
          `).join("") : `<p class="muted">まだ項目がありません。上の入力欄から追加してください。</p>`}
        </div>
      `}
    </div>
  `;

  document.getElementById("subTabGear").onclick = () => { state.gearSubTab = "gear"; renderLists(root); };
  document.getElementById("subTabConsumable").onclick = () => { state.gearSubTab = "consumable"; renderLists(root); };
  document.getElementById("subTabPacking").onclick = () => { state.gearSubTab = "packing"; renderLists(root); };

  /* 追加処理 */
  const inputEl = document.getElementById("newGearName");
  const addItem = async () => {
    const name = normalizeGearName(inputEl.value); if (!name) return;
    const maxOrder = sorted.reduce((m, x) => Math.max(m, typeof x.order === "number" ? x.order : 0), -1);
    const g = { id: uid(isPacking ? "pack" : "gear"), name, qty: "", memo: "", photoUrl: "", itemType: activeType, order: maxOrder + 1, checked: false, stockStatus: "ok" };
    upsertById(state.templates, g);
    await putItem("templates", g); await markChange(); renderLists(root);
  };
  document.getElementById("addGearBtn").onclick = addItem;
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); addItem(); }
  });

  if (isPacking) {
    /* 持ち物チェック切替 */
    root.querySelectorAll("[data-pack-chk]").forEach((cb) => {
      cb.onchange = async () => {
        const g = state.templates.find((x) => x.id === cb.dataset.packChk);
        if (!g) return;
        g.checked = cb.checked;
        await putItem("templates", g); await markChange(); renderLists(root);
      };
    });
    /* 持ち物個別削除 */
    root.querySelectorAll("[data-pack-del]").forEach((btn) => {
      btn.onclick = async () => {
        await delItem("templates", btn.dataset.packDel);
        state.templates = state.templates.filter((x) => x.id !== btn.dataset.packDel);
        await markChange(); renderLists(root);
      };
    });
    /* チェック済みを一括整理 */
    const clearBtn = document.getElementById("clearDonePackingBtn");
    if (clearBtn) {
      clearBtn.onclick = async () => {
        if (!confirm(`準備済み（チェック済み）の ${donePack.length} 点をまとめて削除しますか？`)) return;
        for (const item of donePack) await delItem("templates", item.id);
        const delIds = new Set(donePack.map((x) => x.id));
        state.templates = state.templates.filter((x) => !delIds.has(x.id));
        await markChange(); renderLists(root);
      };
    }
    return;
  }

  /* 写真サムネイル拡大（★ 名前・メモを表示） */
  root.querySelectorAll("[data-view-gear-photo]").forEach((img) => img.onclick = (e) => {
    e.preventDefault(); e.stopPropagation();
    const g = state.templates.find((x) => x.id === img.dataset.viewGearPhoto); if (!g?.photoUrl) return;
    openLightbox(g.photoUrl, {
      title: normalizeGearName(g.name),
      memo: g.memo || "",
      onDelete: async () => { g.photoUrl = ""; await putItem("templates", g); await markChange(); renderLists(root); }
    });
  });

  /* 編集モーダル */
  root.querySelectorAll("[data-open-gear-edit]").forEach((b) => {
    b.onclick = () => openGearEditModal(b.dataset.openGearEdit, root);
  });

  /* 消耗品ステータス切替 */
  root.querySelectorAll("[data-cycle-stock]").forEach((btn) => {
    btn.onclick = async () => {
      const g = state.templates.find((x) => x.id === btn.dataset.cycleStock);
      if (!g) return;
      const cur = g.stockStatus || "ok";
      g.stockStatus = cur === "ok" ? "low" : cur === "low" ? "buy" : "ok";
      await putItem("templates", g); await markChange(); renderLists(root);
    };
  });

  /* ドラッグ＆ドロップ並び替え */
  const listEl = document.getElementById("gearDragList");
  if (listEl) {
    let draggingRow = null;
    const getAfterElement = (y) => {
      const rows = Array.from(listEl.querySelectorAll(".gear-drag-row:not(.is-dragging)"));
      let closest = { offset: Number.NEGATIVE_INFINITY, element: null };
      for (const el of rows) {
        const box = el.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) closest = { offset, element: el };
      }
      return closest.element;
    };
    const startDrag = (row) => {
      draggingRow = row;
      row.classList.add("is-dragging");
      row.style.opacity = "0.75";
      row.style.background = "#eef5f0";
      row.style.boxShadow = "0 4px 12px rgba(0,0,0,0.18)";
      row.style.zIndex = "20";
    };
    const moveDrag = (clientY) => {
      if (!draggingRow) return;
      const afterEl = getAfterElement(clientY);
      if (afterEl == null) listEl.appendChild(draggingRow);
      else listEl.insertBefore(draggingRow, afterEl);
    };
    const endDrag = async () => {
      if (!draggingRow) return;
      draggingRow.classList.remove("is-dragging");
      draggingRow.style.opacity = "";
      draggingRow.style.background = "#fff";
      draggingRow.style.boxShadow = "";
      draggingRow.style.zIndex = "";
      draggingRow = null;
      const rows = Array.from(listEl.querySelectorAll(".gear-drag-row"));
      const updates = [];
      for (let i = 0; i < rows.length; i++) {
        const target = state.templates.find((t) => t.id === rows[i].dataset.gearId);
        if (target && target.order !== i) { target.order = i; updates.push(target); }
      }
      for (const item of updates) await putItem("templates", item);
      if (updates.length) await markChange();
    };
    listEl.querySelectorAll(".drag-handle").forEach((handle) => {
      const row = handle.closest(".gear-drag-row"); if (!row) return;
      handle.addEventListener("touchstart", (e) => { e.preventDefault(); startDrag(row); }, { passive: false });
      handle.addEventListener("touchmove", (e) => { if (!draggingRow) return; e.preventDefault(); const t = e.touches[0]; if (t) moveDrag(t.clientY); }, { passive: false });
      handle.addEventListener("touchend", () => endDrag());
      handle.addEventListener("touchcancel", () => endDrag());
      handle.addEventListener("mousedown", (e) => {
        e.preventDefault(); startDrag(row);
        const onMouseMove = (ev) => moveDrag(ev.clientY);
        const onMouseUp = () => { document.removeEventListener("mousemove", onMouseMove); document.removeEventListener("mouseup", onMouseUp); endDrag(); };
        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
      });
    });
  }
}
/* ============================================================================
 * 4. マイギア画面（シンプル1行／iPhone確実ドラッグ並び替え／消耗品ステータス）
 * ============================================================================ */
function renderLists(root) {
  const activeType = state.gearSubTab === "consumable" ? "consumable" : "gear";
  const sorted = getSortedTemplates(activeType);
  const gearCount = getSortedTemplates("gear").length;
  const consumableCount = getSortedTemplates("consumable").length;

  root.innerHTML = `
    <div class="card">
      <div class="row" style="gap:6px;margin-bottom:10px;">
        <button type="button" class="btn btn-sm ${activeType === "gear" ? "" : "btn-outline"}" id="subTabGear" style="flex:1;">🧰 ギア（${gearCount}）</button>
        <button type="button" class="btn btn-sm ${activeType === "consumable" ? "" : "btn-outline"}" id="subTabConsumable" style="flex:1;">🧴 消耗品（${consumableCount}）</button>
      </div>
      <h2 style="margin:0 0 6px;">${activeType === "gear" ? `マイギア（${sorted.length}点）` : `消耗品（${sorted.length}点）`}</h2>
      <p class="muted" style="margin:0 0 10px;font-size:0.82rem;">左端の <strong>≡</strong> を掴んで上下に動かすと並び替えできます。${activeType === "consumable" ? "右のステータスはタップで切替（OK→残少→要購入）。" : "写真・名前・メモ・削除は「編集」から行えます。"}</p>
      <div class="row" style="margin-bottom:10px;">
        <input id="newGearName" placeholder="${activeType === "gear" ? "ギア名を追加（例：マルチグリドル）" : "消耗品を追加（例：紙コップ・ゴミ袋）"}" style="flex:1;">
        <button type="button" class="btn btn-sm" id="addGearBtn">追加</button>
      </div>
      <div id="gearDragList" style="display:flex;flex-direction:column;">
        ${sorted.length ? sorted.map((g) => `
          <div class="list-item gear-drag-row" data-gear-id="${esc(g.id)}" style="display:flex;align-items:center;gap:8px;padding:8px 4px;border-bottom:1px solid rgba(0,0,0,0.08);background:#fff;position:relative;">
            <span class="drag-handle" style="cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;font-size:1.35rem;color:#6b7280;padding:8px 10px;margin:-4px 0;flex-shrink:0;display:flex;align-items:center;">≡</span>
            ${g.photoUrl ? `<img src="${g.photoUrl}" class="gear-thumb" data-view-gear-photo="${esc(g.id)}" alt="${esc(g.name)}" style="width:40px;height:40px;object-fit:cover;border-radius:6px;flex-shrink:0;">` : ""}
            <div style="flex:1;min-width:0;word-break:break-word;font-size:0.95rem;line-height:1.3;">${esc(normalizeGearName(g.name))}</div>
            ${activeType === "consumable" ? (() => {
              const st = g.stockStatus || "ok";
              const cfg = st === "buy"
                ? { label: "要購入", bg: "#fee2e2", color: "#b91c1c", border: "#fca5a5" }
                : st === "low"
                ? { label: "残少", bg: "#fef3c7", color: "#b45309", border: "#fcd34d" }
                : { label: "OK", bg: "#dcfce7", color: "#15803d", border: "#86efac" };
              return `<button type="button" class="btn btn-sm" data-cycle-stock="${esc(g.id)}" style="flex-shrink:0;padding:4px 8px;font-size:0.75rem;background:${cfg.bg};color:${cfg.color};border:1px solid ${cfg.border};">${cfg.label}</button>`;
            })() : ""}
            <button type="button" class="btn btn-sm btn-outline" data-open-gear-edit="${esc(g.id)}" style="flex-shrink:0;padding:4px 10px;">編集</button>
          </div>
        `).join("") : `<p class="muted">まだ項目がありません。上の入力欄から追加してください。</p>`}
      </div>
    </div>
  `;

  document.getElementById("subTabGear").onclick = () => { state.gearSubTab = "gear"; renderLists(root); };
  document.getElementById("subTabConsumable").onclick = () => { state.gearSubTab = "consumable"; renderLists(root); };

  /* 追加処理 */
  const inputEl = document.getElementById("newGearName");
  const addItem = async () => {
    const name = normalizeGearName(inputEl.value); if (!name) return;
    const maxOrder = sorted.reduce((m, x) => Math.max(m, typeof x.order === "number" ? x.order : 0), -1);
    const g = { id: uid("gear"), name, qty: "", memo: "", photoUrl: "", itemType: activeType, order: maxOrder + 1, checked: false, stockStatus: "ok" };
    upsertById(state.templates, g);
    await putItem("templates", g); await markChange(); renderLists(root);
  };
  document.getElementById("addGearBtn").onclick = addItem;
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); addItem(); }
  });

  /* 写真サムネイル拡大 */
  root.querySelectorAll("[data-view-gear-photo]").forEach((img) => img.onclick = (e) => {
    e.preventDefault(); e.stopPropagation();
    const g = state.templates.find((x) => x.id === img.dataset.viewGearPhoto); if (!g?.photoUrl) return;
    openLightbox(g.photoUrl, { onDelete: async () => { g.photoUrl = ""; await putItem("templates", g); await markChange(); renderLists(root); } });
  });

  /* 編集モーダル */
  root.querySelectorAll("[data-open-gear-edit]").forEach((b) => {
    b.onclick = () => openGearEditModal(b.dataset.openGearEdit, root);
  });

  /* ★ 消耗品ステータス切替（OK → 残少 → 要購入 → OK） */
  root.querySelectorAll("[data-cycle-stock]").forEach((btn) => {
    btn.onclick = async () => {
      const g = state.templates.find((x) => x.id === btn.dataset.cycleStock);
      if (!g) return;
      const cur = g.stockStatus || "ok";
      g.stockStatus = cur === "ok" ? "low" : cur === "low" ? "buy" : "ok";
      await putItem("templates", g);
      await markChange();
      renderLists(root);
    };
  });

  /* ★ iPhone Safari完全対応のドラッグ＆ドロップ並び替え */
  const listEl = document.getElementById("gearDragList");
  if (listEl) {
    let draggingRow = null;

    const getAfterElement = (y) => {
      const rows = Array.from(listEl.querySelectorAll(".gear-drag-row:not(.is-dragging)"));
      let closest = { offset: Number.NEGATIVE_INFINITY, element: null };
      for (const el of rows) {
        const box = el.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
          closest = { offset, element: el };
        }
      }
      return closest.element;
    };

    const startDrag = (row) => {
      draggingRow = row;
      row.classList.add("is-dragging");
      row.style.opacity = "0.75";
      row.style.background = "#eef5f0";
      row.style.boxShadow = "0 4px 12px rgba(0,0,0,0.18)";
      row.style.zIndex = "20";
    };

    const moveDrag = (clientY) => {
      if (!draggingRow) return;
      const afterEl = getAfterElement(clientY);
      if (afterEl == null) listEl.appendChild(draggingRow);
      else listEl.insertBefore(draggingRow, afterEl);
    };

    const endDrag = async () => {
      if (!draggingRow) return;
      draggingRow.classList.remove("is-dragging");
      draggingRow.style.opacity = "";
      draggingRow.style.background = "#fff";
      draggingRow.style.boxShadow = "";
      draggingRow.style.zIndex = "";
      draggingRow = null;

      /* ローカルの順番を即時確定させてから同期保存（巻き戻り防止） */
      const rows = Array.from(listEl.querySelectorAll(".gear-drag-row"));
      const updates = [];
      for (let i = 0; i < rows.length; i++) {
        const target = state.templates.find((t) => t.id === rows[i].dataset.gearId);
        if (target && target.order !== i) {
          target.order = i;
          updates.push(target);
        }
      }
      for (const item of updates) {
        await putItem("templates", item);
      }
      if (updates.length) await markChange();
    };

    listEl.querySelectorAll(".drag-handle").forEach((handle) => {
      const row = handle.closest(".gear-drag-row");
      if (!row) return;

      /* スマホ用タッチ操作（scroll防止を強制） */
      handle.addEventListener("touchstart", (e) => {
        e.preventDefault();
        startDrag(row);
      }, { passive: false });

      handle.addEventListener("touchmove", (e) => {
        if (!draggingRow) return;
        e.preventDefault();
        const touch = e.touches[0];
        if (touch) moveDrag(touch.clientY);
      }, { passive: false });

      handle.addEventListener("touchend", () => endDrag());
      handle.addEventListener("touchcancel", () => endDrag());

      /* PC用マウス操作 */
      handle.addEventListener("mousedown", (e) => {
        e.preventDefault();
        startDrag(row);
        const onMouseMove = (ev) => moveDrag(ev.clientY);
        const onMouseUp = () => {
          document.removeEventListener("mousemove", onMouseMove);
          document.removeEventListener("mouseup", onMouseUp);
          endDrag();
        };
        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
      });
    });
  }
}

/* ★ ギア／消耗品の編集モーダル（写真追加・削除、名前・種別・メモ変更、削除を集約） */
function openGearEditModal(gearId, root) {
  const g = state.templates.find((x) => x.id === gearId); if (!g) return;
  const dlg = document.getElementById("modalDialog"); const box = document.getElementById("modalContent");
  box.innerHTML = `
    <h3 style="margin:0 0 10px;">アイテムを編集</h3>
    <div class="form-stack">
      <label>名前<input id="geName" value="${esc(g.name)}"></label>
      <label>カテゴリー
        <select id="geType">
          <option value="gear" ${(g.itemType || "gear") === "gear" ? "selected" : ""}>🧰 ギア</option>
          <option value="consumable" ${g.itemType === "consumable" ? "selected" : ""}>🧴 消耗品</option>
        </select>
      </label>
      <label>メモ<textarea id="geMemo" placeholder="内容物や注意点など">${esc(g.memo || "")}</textarea></label>
      <div>
        <div class="muted" style="font-size:0.85rem;margin-bottom:4px;">写真</div>
        <div class="row" style="align-items:center;gap:8px;">
          ${g.photoUrl ? `<img src="${g.photoUrl}" id="gePhotoPreview" style="width:64px;height:64px;object-fit:cover;border-radius:8px;">` : `<span class="muted" style="font-size:0.85rem;">未登録</span>`}
          <label class="btn btn-sm btn-outline" style="margin:0;">📷 写真を選ぶ<input type="file" id="gePhotoInput" accept="image/*" hidden></label>
          ${g.photoUrl ? `<button type="button" class="btn btn-sm btn-outline" id="gePhotoDelBtn" style="color:#b91c1c;border-color:#fca5a5;">写真を外す</button>` : ""}
        </div>
      </div>
    </div>
    <div class="row" style="margin-top:14px;justify-content:space-between;flex-wrap:wrap;gap:6px;">
      <button type="button" class="btn btn-sm btn-outline" id="geDeleteItemBtn" style="color:#b91c1c;border-color:#fca5a5;">🗑 削除</button>
      <div class="row" style="gap:6px;margin:0;">
        <button type="button" class="btn btn-sm btn-outline" id="geCancelBtn">閉じる</button>
        <button type="button" class="btn btn-sm" id="geSaveBtn">保存する</button>
      </div>
    </div>
  `;
  showModalClean(dlg, box);

  const photoInput = document.getElementById("gePhotoInput");
  if (photoInput) {
    photoInput.onchange = async (e) => {
      const file = e.target.files?.[0]; if (!file) return;
      g.photoUrl = await compressImage(file, 520, 0.48, 130000);
      await putItem("templates", g);
      await markChange();
      openGearEditModal(gearId, root);
    };
  }
  const photoDelBtn = document.getElementById("gePhotoDelBtn");
  if (photoDelBtn) {
    photoDelBtn.onclick = async () => {
      g.photoUrl = "";
      await putItem("templates", g);
      await markChange();
      openGearEditModal(gearId, root);
    };
  }
  document.getElementById("geCancelBtn").onclick = () => { dlg.close(); renderLists(root); };
  document.getElementById("geSaveBtn").onclick = async () => {
    const nextName = normalizeGearName(document.getElementById("geName").value);
    if (!nextName) return;
    g.name = nextName;
    g.itemType = document.getElementById("geType").value === "consumable" ? "consumable" : "gear";
    g.memo = document.getElementById("geMemo").value.trim();
    await putItem("templates", g);
    await markChange();
    dlg.close();
    renderLists(root);
  };
  document.getElementById("geDeleteItemBtn").onclick = async () => {
    if (!confirm(`「${g.name}」を削除しますか？`)) return;
    await delItem("templates", g.id);
    state.templates = state.templates.filter((x) => x.id !== g.id);
    await markChange();
    dlg.close();
    renderLists(root);
  };
}

/* ============================================================================
 * 5. 記録画面（説明文なし＆高画質1200px保存＆写真1枚ずつ削除対応）
 * ============================================================================ */
function renderLogs(root) {
  root.innerHTML = `
    <div class="card"><div class="row" style="justify-content:space-between;"><h2 style="margin:0;">キャンプ記録（${state.logs.length}件）</h2><button type="button" class="btn btn-sm" id="addLogBtn">+ 記録を追加</button></div></div>
    <div class="log-grid">
      ${state.logs.map((l) => `
        <div class="log-tile" data-open-log="${l.id}">
          ${l.photos && l.photos[0] ? `<img src="${l.photos[0]}" alt="${esc(l.campName || "")}">` : `<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 120'%3E%3Crect width='200' height='120' fill='%23dcebe2'/%3E%3Ctext x='50%25' y='55%25' dominant-baseline='middle' text-anchor='middle' font-size='32'%3E%E2%9B%BA%3C/text%3E%3C/svg%3E" alt="写真なし">`}
          <div class="log-tile-body"><div class="log-tile-title">${esc(l.campName || "キャンプ記録")}</div><div class="log-tile-date">${esc(l.date || "")}</div></div>
        </div>
      `).join("")}
    </div>
  `;
  document.getElementById("addLogBtn").onclick = () => openLogEditModal();
  root.querySelectorAll("[data-open-log]").forEach((el) => { el.onclick = () => openLogDetailModal(el.dataset.openLog); });
}
function openLogDetailModal(logId) {
  const l = state.logs.find((x) => x.id === logId); if (!l) return;
  const dlg = document.getElementById("modalDialog"); const box = document.getElementById("modalContent");
  box.innerHTML = `
    <h3>${esc(l.campName || "キャンプ記録")}</h3><p class="muted">${esc(l.date || "")}</p><p style="white-space:pre-wrap;">${esc(l.memo || "メモなし")}</p>
    <div class="photo-grid">${(l.photos || []).map((src, i) => `<img src="${src}" class="zoomable-photo" data-photo-idx="${i}" alt="記録写真">`).join("")}</div>
    <div class="row" style="margin-top:14px;"><button type="button" class="btn btn-sm" id="editLogBtn">編集</button><button type="button" class="btn btn-sm btn-outline" style="color:#b91c1c;border-color:#fca5a5;" id="delLogBtn">削除</button><button type="button" class="btn btn-sm btn-outline" id="closeLogBtn">閉じる</button></div>
  `;
  showModalClean(dlg, box);
  /* ★ 写真拡大時に「🗑 削除」ボタンで1枚ずつ削除できる */
  box.querySelectorAll(".zoomable-photo").forEach((img) => {
    img.onclick = (e) => {
      e.stopPropagation();
      const target = state.logs.find((x) => x.id === logId); if (!target) return;
      openLightbox(target.photos || [], {
        startIndex: Number(img.dataset.photoIdx || 0),
        onDelete: async (activeIdx) => {
          if (!confirm("この写真を削除しますか？（投稿自体は残ります）")) return;
          target.photos.splice(activeIdx, 1);
          await putItem("logs", target);
          await markChange();
          render();
          openLogDetailModal(logId);
        }
      });
    };
  });
  document.getElementById("closeLogBtn").onclick = () => dlg.close();
  document.getElementById("editLogBtn").onclick = () => openLogEditModal(l);
  document.getElementById("delLogBtn").onclick = async () => {
    if (!confirm("この記録を削除しますか？")) return;
    await delItem("logs", l.id); state.logs = state.logs.filter((x) => x.id !== l.id); await markChange(); dlg.close(); render();
  };
}
function openLogEditModal(existing = null) {
  const dlg = document.getElementById("modalDialog"); const box = document.getElementById("modalContent");
  box.innerHTML = `
    <h3>${existing ? "記録を編集" : "記録を追加"}</h3>
    <div class="form-stack">
      <div class="grid-2"><label>日付<input id="lDate" type="date" value="${esc(existing?.date || toLocalIsoDate())}"></label><label>キャンプ場名<input id="lCamp" value="${esc(existing?.campName || "")}"></label></div>
      <label>感想・メモ<textarea id="lMemo">${esc(existing?.memo || "")}</textarea></label>
      <label>写真を追加（高画質で保存）<input id="lPhotos" type="file" accept="image/*" multiple></label>
    </div>
    <div class="row" style="margin-top:12px;"><button type="button" class="btn" id="saveLogBtn">${existing ? "更新する" : "保存する"}</button><button type="button" class="btn btn-outline" id="cancelLogBtn">閉じる</button></div>
  `;
  showModalClean(dlg, box);
  document.getElementById("cancelLogBtn").onclick = () => { if (existing) openLogDetailModal(existing.id); else dlg.close(); };
  document.getElementById("saveLogBtn").onclick = async () => {
    const files = Array.from(document.getElementById("lPhotos").files || []);
    /* ★ 拡大しても顔が潰れない高画質圧縮（最大1200px / 上限約280KB） */
    const newPhotos = []; for (const f of files) newPhotos.push(await compressImage(f, 1200, 0.78, 280000));
    if (existing) {
      existing.date = document.getElementById("lDate").value; existing.campName = document.getElementById("lCamp").value.trim();
      existing.memo = document.getElementById("lMemo").value.trim(); existing.photos = [...(existing.photos || []), ...newPhotos];
      await putItem("logs", existing); await markChange(); render(); openLogDetailModal(existing.id);
    } else {
      const log = { id: uid("log"), date: document.getElementById("lDate").value, campName: document.getElementById("lCamp").value.trim(), memo: document.getElementById("lMemo").value.trim(), photos: newPhotos };
      upsertById(state.logs, log);
      state.logs.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
      await putItem("logs", log); await markChange(); dlg.close(); render();
    }
  };
}

/* ============================================================================
 * 6. 設定・クラウド同期・バックアップ画面（スリム化）
 * ============================================================================ */
function renderSettings(root) {
  const est = state.meta.storageEstimate;
  const usedMB = est ? ((est.usage || 0) / 1048576).toFixed(1) : "不明";
  root.innerHTML = `
    <div class="card">
      <h2>出発設定</h2>
      <p class="muted">自宅住所はGoogleマップ経路の出発地に、休憩バッファは出発目安の計算に使われます。</p>
      <div class="form-stack">
        <label>自宅（Googleマップ経路の出発地）<input id="sHome" value="${esc(state.meta.homeAddress)}" placeholder="例：広島県福山市〇〇（空欄なら現在地から検索）"></label>
        <label>休憩バッファ（分）<input id="sRest" type="number" value="${state.meta.restMin ?? 15}"></label>
      </div>
      <div class="row" style="margin-top:10px;">
        <button type="button" class="btn" id="saveSetBtn">設定を保存</button>
      </div>
    </div>
    <div class="card">
      <h2>クラウド同期＆バックアップ</h2>
      <p class="muted">現在はFirebase（Firestore）とリアルタイム同期しています。下のボタンは初回移行時や念のための保存に使えます。</p>
      <p class="muted">使用量目安: ${usedMB} MB / 最終保存: ${state.meta.lastBackupAt ? new Date(state.meta.lastBackupAt).toLocaleString("ja-JP") : "未実施"}</p>
      <div class="row" style="flex-wrap:wrap;gap:6px;">
        <button type="button" class="btn" id="syncUploadBtn">☁️ この端末のデータをクラウドへ初回送信</button>
        <button type="button" class="btn btn-outline" id="expBtn">JSONエクスポート</button>
        <label class="btn btn-outline" style="margin:0;">JSONインポート<input type="file" id="impInput" accept="application/json" hidden></label>
      </div>
    </div>
  `;
  document.getElementById("syncUploadBtn").onclick = async () => {
    if (!fsDb) { alert("クラウドに接続できていません。ページを再読み込みしてください。"); return; }
    if (!confirm("この端末に今あるデータ（キャンプ場20件など）をFirebaseクラウドへ一括送信しますか？")) return;
    for (const c of state.camps) await fsDb.collection("camps").doc(String(c.id)).set(c, { merge: true });
    for (const p of state.plans) await fsDb.collection("plans").doc(String(p.id)).set(p, { merge: true });
    for (const t of state.templates) await fsDb.collection("templates").doc(String(t.id)).set(t, { merge: true });
    for (const l of state.lists) await fsDb.collection("lists").doc(String(l.id)).set(l, { merge: true });
    for (const g of state.logs) await fsDb.collection("logs").doc(String(g.id)).set(g, { merge: true });
    await fsDb.collection("meta").doc("settings").set({ id: "settings", ...state.meta }, { merge: true });
    alert("クラウドへの初回送信が完了しました！");
  };
  document.getElementById("saveSetBtn").onclick = async () => {
    state.meta.homeAddress = document.getElementById("sHome").value.trim();
    state.meta.restMin = Number(document.getElementById("sRest").value || 15);
    await putItem("meta", { id: "settings", ...state.meta }); render();
  };
  document.getElementById("expBtn").onclick = exportJSON;
  document.getElementById("impInput").onchange = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const raw = JSON.parse(await file.text());
    const mode = confirm("OK：既存データを上書き復元\nキャンセル：既存データとマージ") ? "replace" : "merge";
    if (mode === "replace") {
      for (const s of ["camps", "plans", "templates", "lists", "logs"]) {
        const tx = state.db.transaction(s, "readwrite"); tx.objectStore(s).clear();
      }
    }
    for (const key of ["camps", "plans", "templates", "lists", "logs"]) { for (const item of raw[key] || []) await putItem(key, item); }
    if (raw.meta) { state.meta = { ...state.meta, ...raw.meta, id: "settings" }; await putItem("meta", state.meta); }
    location.reload();
  };
}
async function exportJSON() {
  const payload = {
    schemaVersion: "p1-6", exportedAt: new Date().toISOString(), meta: { ...state.meta, id: "settings" },
    camps: state.camps, plans: state.plans, templates: state.templates, lists: state.lists, logs: state.logs
  };
  const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = `camp-nav-v3-backup-${toLocalIsoDate()}.json`; a.click(); URL.revokeObjectURL(a.href);
  state.meta.lastBackupAt = new Date().toISOString(); state.meta.changesSinceBackup = 0;
  await putItem("meta", { id: "settings", ...state.meta }); render();
}

init();
