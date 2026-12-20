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

const SAMPLE_CAMPS = [
  {
    id: "camp-sample-1",
    name: "【サンプル】蒜山高原キャンプ場",
    area: "岡山県真庭市",
    lat: 35.308, lng: 133.668,
    driveMinutes: 120,
    isFavorite: true, isExcluded: false, visited: false, rating: 4,
    feeType: "サイト＋人数制（仮）", feeEstimate: 8000,
    power: true, onsen: "近隣", winterOpen: false, largeTentOk: true, playground: true, siteType: "区画",
    checkedAt: "2026-12-01",
    officialUrl: "", napUrl: "", mapUrl: "", weatherUrl: "",
    memo: "仮データです。公式情報・料金は確認日をもとに更新してください。"
  },
  {
    id: "camp-sample-2",
    name: "【サンプル】帝釈峡スコラ高原",
    area: "広島県庄原市",
    lat: 34.864, lng: 133.204,
    driveMinutes: 80,
    isFavorite: false, isExcluded: false, visited: false, rating: 4,
    feeType: "区画料（仮）", feeEstimate: 6500,
    power: true, onsen: "場内", winterOpen: true, largeTentOk: true, playground: false, siteType: "区画",
    checkedAt: "2026-11-15",
    officialUrl: "", napUrl: "", mapUrl: "", weatherUrl: "",
    memo: "仮データです。"
  }
];

const state = {
  tab: "home",
  db: null,
  camps: [], plans: [], templates: [], lists: [], logs: [],
  meta: {
    homeAddress: "",
    bakeryName: "",
    prepMin: 60,
    bakeryStayMin: 25,
    shopMin: 30,
    lunchMin: 40,
    restMin: 15,
    lastBackupAt: null,
    changesSinceBackup: 0,
    persistGranted: null,
    storageEstimate: null
  },
  filters: { q: "", sort: "drive", onlyFav: false, showExcluded: false, power: false, onsenOnly: false, winter: false, largeTent: false },
  listTab: "packing",
  selectedPlanId: null
};

function uid(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
function esc(s = "") {
  return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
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
  updateBackupBanner();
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

  if (state.camps.length === 0) {
    for (const c of SAMPLE_CAMPS) await putItem("camps", c);
    state.camps = [...SAMPLE_CAMPS];
  }
  if (state.templates.length === 0) {
    const seeded = DEFAULT_TEMPLATE_ITEMS.map((t, i) => ({ id: `tpl-${i + 1}`, ...t }));
    for (const t of seeded) await putItem("templates", t);
    state.templates = seeded;
  }
  if (state.plans.length === 0) {
    const p = {
      id: "plan-default",
      title: "次回ファミリーキャンプ",
      campId: state.camps[0]?.id || "",
      date: new Date().toISOString().slice(0, 10),
      nights: 1,
      checkIn: "13:00",
      targetArrival: "12:30",
      breakfast: "bakery",
      lunch: "shop",
      driveToCampMin: state.camps[0]?.driveMinutes || 90,
      manualOverrides: {}
    };
    await putItem("plans", p);
    state.plans = [p];
  }
  state.selectedPlanId = state.plans[0].id;

  if (navigator.storage?.persist) {
    state.meta.persistGranted = await navigator.storage.persist();
  }
  if (navigator.storage?.estimate) {
    state.meta.storageEstimate = await navigator.storage.estimate();
  }
  await putItem("meta", { id: "settings", ...state.meta });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }
  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);
  updateOnlineStatus();

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tab = btn.dataset.tab;
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b === btn));
      render();
    });
  });
  document.getElementById("quickBackupBtn").addEventListener("click", exportJSON);
  render();
}

function updateOnlineStatus() {
  const el = document.getElementById("statusLine");
  el.textContent = navigator.onLine
    ? "オンライン・ローカル保存（地図表示可）"
    : "オフライン中・ローカル保存で編集可能";
}

function updateBackupBanner() {
  const el = document.getElementById("backupBanner");
  const days = state.meta.lastBackupAt
    ? Math.floor((Date.now() - new Date(state.meta.lastBackupAt).getTime()) / 86400000)
    : 999;
  const changes = state.meta.changesSinceBackup || 0;
  if (!state.meta.lastBackupAt || days >= 14 || changes >= 10) {
    el.classList.remove("hidden");
    el.textContent = `バックアップ推奨：最終保存 ${state.meta.lastBackupAt ? new Date(state.meta.lastBackupAt).toLocaleString("ja-JP") : "未実施"} / 未保存変更 ${changes}件（自宅住所等の個人情報を含むためJSONの保管場所にご注意ください）`;
  } else {
    el.classList.add("hidden");
  }
}

function computeSchedule(plan) {
  const toMin = (t) => { const [h, m] = (t || "12:00").split(":").map(Number); return h * 60 + m; };
  const toStr = (m) => {
    const norm = ((m % 1440) + 1440) % 1440;
    return `${String(Math.floor(norm / 60)).padStart(2, "0")}:${String(norm % 60).padStart(2, "0")}`;
  };
  const arrival = toMin(plan.targetArrival || plan.checkIn || "13:00");
  const drive = Number(plan.driveToCampMin || 90);
  const bakery = plan.breakfast === "bakery" ? Number(state.meta.bakeryStayMin || 25) : 0;
  const shop = plan.lunch === "shop" ? Number(state.meta.shopMin || 30) : 0;
  const lunch = plan.lunch === "stop" ? Number(state.meta.lunchMin || 40) : 0;
  const rest = Number(state.meta.restMin || 15);
  const prep = Number(state.meta.prepMin || 60);

  const autoDepart = arrival - drive - bakery - shop - lunch - rest;
  const autoWake = autoDepart - prep;
  const ov = plan.manualOverrides || {};
  const depart = ov.depart || toStr(autoDepart);
  const wake = ov.wake || toStr(autoWake);
  const limitDepart = toStr(toMin(plan.checkIn || "13:00") - drive);
  const isLate = toMin(depart) > toMin(limitDepart);

  return { wake, depart, limitDepart, isLate, hasManualWake: Boolean(ov.wake), hasManualDepart: Boolean(ov.depart) };
}

function render() {
  updateBackupBanner();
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
  const favs = state.camps.filter((c) => !c.isExcluded && c.isFavorite);
  root.innerHTML = `
    <div class="card">
      <h2>次回のキャンプ予定</h2>
      ${plan ? `
        <p><strong>${esc(plan.title)}</strong>（${esc(plan.date)} / ${plan.nights}泊）</p>
        <div class="highlight-box">
          <div>おすすめ起床：<strong>${sch.wake}</strong> ${sch.hasManualWake ? '<span class="badge">手動固定</span>' : '<span class="badge badge-green">自動</span>'}</div>
          <div>おすすめ出発：<strong>${sch.depart}</strong> ${sch.hasManualDepart ? '<span class="badge">手動固定</span>' : '<span class="badge badge-green">自動</span>'}</div>
          <div class="${sch.isLate ? "limit-warn" : ""}">最終出発リミット：${sch.limitDepart} ${sch.isLate ? "（チェックイン間に合わない可能性あり）" : ""}</div>
        </div>
      ` : "<p class='muted'>計画未登録</p>"}
    </div>
    <div class="card">
      <h2>お気に入りキャンプ場（${favs.length}件）</h2>
      ${favs.length ? favs.map((c) => `<div class="list-item"><span>${esc(c.name)}</span><span class="badge">車目安 ${c.driveMinutes}分</span></div>`).join("") : "<p class='muted'>お気に入りはまだありません。</p>"}
    </div>
    <div class="card">
      <h2>最近のキャンプ記録（${state.logs.length}件）</h2>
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
    if (f.onsenOnly && c.onsen === "なし") return false;
    if (f.winter && !c.winterOpen) return false;
    if (f.largeTent && !c.largeTentOk) return false;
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
        <label class="row"><input type="checkbox" id="fFav" ${f.onlyFav ? "checked" : ""}>お気に入り</label>
        <label class="row"><input type="checkbox" id="fPower" ${f.power ? "checked" : ""}>電源</label>
        <label class="row"><input type="checkbox" id="fOnsen" ${f.onsenOnly ? "checked" : ""}>温泉あり</label>
        <label class="row"><input type="checkbox" id="fWinter" ${f.winter ? "checked" : ""}>冬営業</label>
        <label class="row"><input type="checkbox" id="fLarge" ${f.largeTent ? "checked" : ""}>大型2ルーム可</label>
        <label class="row"><input type="checkbox" id="fExcl" ${f.showExcluded ? "checked" : ""}>候補外も表示</label>
      </div>
      <div id="mapBox"></div>
      <p class="muted">※地図はオンライン時のみ表示（© OpenStreetMap contributors）。候補外は非表示です。</p>
    </div>
    ${items.map((c) => {
      const origin = encodeURIComponent(state.meta.homeAddress || "福山市");
      const dest = encodeURIComponent(`${c.name} ${c.area}`);
      const gmapUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}`;
      return `
        <div class="card">
          <div class="row" style="justify-content:space-between;">
            <strong>${esc(c.name)}</strong>
            <span class="badge">車目安 ${c.driveMinutes}分 / ★${c.rating || 0}</span>
          </div>
          <p class="muted">${esc(c.area)} / 温泉: ${esc(c.onsen || "なし")} / 概算 ¥${Number(c.feeEstimate || 0).toLocaleString()} / 確認日: ${esc(c.checkedAt || "未記録")}</p>
          <p>${esc(c.memo || "")}</p>
          <div class="row">
            <a class="btn btn-sm btn-outline" href="${gmapUrl}" target="_blank" rel="noopener">Googleマップ経路</a>
            <button type="button" class="btn btn-sm btn-outline" data-fav="${c.id}">${c.isFavorite ? "★解除" : "☆お気に入り"}</button>
            <button type="button" class="btn btn-sm btn-secondary" data-excl="${c.id}">${c.isExcluded ? "候補復帰" : "候補外"}</button>
          </div>
        </div>
      `;
    }).join("")}
  `;

  if (window.L && navigator.onLine) {
    const map = L.map("mapBox").setView([34.95, 133.4], 8);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18
    }).addTo(map);
    items.filter((c) => c.lat && c.lng).forEach((c) => {
      L.marker([c.lat, c.lng]).addTo(map).bindPopup(`<strong>${esc(c.name)}</strong><br>車目安 ${c.driveMinutes}分`);
    });
  }

  document.getElementById("campQ").oninput = (e) => { f.q = e.target.value; renderCamps(root); };
  document.getElementById("campSort").onchange = (e) => { f.sort = e.target.value; renderCamps(root); };
  [["fFav","onlyFav"],["fPower","power"],["fOnsen","onsenOnly"],["fWinter","winter"],["fLarge","largeTent"],["fExcl","showExcluded"]].forEach(([id, key]) => {
    document.getElementById(id).onchange = (e) => { f[key] = e.target.checked; renderCamps(root); };
  });
  document.getElementById("addCampBtn").onclick = openCampModal;
  root.querySelectorAll("[data-fav]").forEach((b) => b.onclick = async () => {
    const c = state.camps.find((x) => x.id === b.dataset.fav);
    c.isFavorite = !c.isFavorite;
    await putItem("camps", c); await markChange(); renderCamps(root);
  });
  root.querySelectorAll("[data-excl]").forEach((b) => b.onclick = async () => {
    const c = state.camps.find((x) => x.id === b.dataset.excl);
    c.isExcluded = !c.isExcluded;
    await putItem("camps", c); await markChange(); renderCamps(root);
  });
}

function openCampModal() {
  const dlg = document.getElementById("modalDialog");
  const box = document.getElementById("modalContent");
  box.innerHTML = `
    <h3>キャンプ場を追加</h3>
    <label>名称<input id="mName" required></label>
    <label>エリア・住所<input id="mArea" value="広島県/岡山県"></label>
    <div class="grid-2">
      <label>車目安（分）<input id="mDrive" type="number" value="90"></label>
      <label>概算料金（円）<input id="mFee" type="number" value="7000"></label>
    </div>
    <div class="grid-2">
      <label>温泉区分<select id="mOnsen"><option>場内</option><option>近隣</option><option>なし</option></select></label>
      <label>確認日<input id="mDate" type="date" value="${new Date().toISOString().slice(0,10)}"></label>
    </div>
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
      onsen: document.getElementById("mOnsen").value,
      checkedAt: document.getElementById("mDate").value,
      power: true, winterOpen: false, largeTentOk: true, rating: 3, isFavorite: false, isExcluded: false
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
        <label>計画名<input id="pTitle" value="${esc(plan.title)}"></label>
        <label>利用日<input id="pDate" type="date" value="${esc(plan.date)}"></label>
        <label>チェックイン<input id="pIn" type="time" value="${esc(plan.checkIn)}"></label>
        <label>到着目標<input id="pArr" type="time" value="${esc(plan.targetArrival)}"></label>
        <label>車目安（分）<input id="pDrive" type="number" value="${plan.driveToCampMin}"></label>
        <label>朝食<select id="pBreak">
          <option value="home" ${plan.breakfast === "home" ? "selected" : ""}>A: 自宅</option>
          <option value="bakery" ${plan.breakfast === "bakery" ? "selected" : ""}>B: お気に入りパン屋</option>
          <option value="shop" ${plan.breakfast === "shop" ? "selected" : ""}>C: 途中購入</option>
        </select></label>
      </div>
      <div class="highlight-box">
        <div>おすすめ起床：<strong>${sch.wake}</strong>（手動固定: <input type="time" id="ovWake" value="${plan.manualOverrides?.wake || ""}" style="width:auto;display:inline-block;">）</div>
        <div>おすすめ出発：<strong>${sch.depart}</strong>（手動固定: <input type="time" id="ovDepart" value="${plan.manualOverrides?.depart || ""}" style="width:auto;display:inline-block;">）</div>
        <div class="${sch.isLate ? "limit-warn" : ""}">最終出発リミット：${sch.limitDepart} ${sch.isLate ? "⚠ 間に合わない可能性あり" : ""}</div>
      </div>
      <div class="row">
        <button type="button" class="btn" id="savePlanBtn">計画を保存</button>
        <button type="button" class="btn btn-outline" id="resetOvBtn">手動固定を解除</button>
      </div>
    </div>
  `;
  document.getElementById("savePlanBtn").onclick = async () => {
    plan.title = document.getElementById("pTitle").value;
    plan.date = document.getElementById("pDate").value;
    plan.checkIn = document.getElementById("pIn").value;
    plan.targetArrival = document.getElementById("pArr").value;
    plan.driveToCampMin = Number(document.getElementById("pDrive").value || 90);
    plan.breakfast = document.getElementById("pBreak").value;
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
        <button type="button" class="btn btn-sm ${state.listTab === "packing" ? "" : "btn-outline"}" id="ltPack">今回の持ち物（${planPacking.length}）</button>
        <button type="button" class="btn btn-sm ${state.listTab === "shopping" ? "" : "btn-outline"}" id="ltShop">今回の買い出し（${planShopping.length}）</button>
        <button type="button" class="btn btn-sm ${state.listTab === "template" ? "" : "btn-outline"}" id="ltTpl">基本装備テンプレ（${state.templates.length}）</button>
      </div>
      <div class="row" style="margin-top:10px;">
        <button type="button" class="btn btn-sm btn-secondary" id="applyTplBtn">テンプレから今回の持ち物を作成（未チェック）</button>
        <button type="button" class="btn btn-sm btn-outline" id="copyPrevBtn">前回リストをコピー（未チェック）</button>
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

  document.getElementById("copyPrevBtn").onclick = async () => {
    const kind = state.listTab === "shopping" ? "shopping" : "packing";
    const source = state.lists.filter((l) => l.kind === kind && l.planId !== planId);
    for (const s of source) {
      const item = { ...s, id: uid("item"), planId, checked: false };
      await putItem("lists", item); state.lists.push(item);
    }
    await markChange(); renderLists(root);
  };

  const body = document.getElementById("listBody");
  if (state.listTab === "template") {
    body.innerHTML = `
      <h3>基本装備テンプレート（2ルーム・3人家族前提）</h3>
      <div class="row">
        <input id="newTplName" placeholder="項目名を追加" style="flex:1;">
        <button type="button" class="btn btn-sm" id="addTplBtn">追加</button>
      </div>
      ${state.templates.map((t) => `
        <div class="list-item">
          <div><strong>${esc(t.name)}</strong> <span class="badge">${esc(t.category)}</span> <span class="muted">${esc(t.qty)}</span></div>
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
  const rows = state.lists.filter((l) => l.planId === planId && l.kind === kind);
  const doneCount = rows.filter((r) => r.checked).length;
  body.innerHTML = `
    <h3>${kind === "packing" ? "今回の持ち物" : "今回の買い出し"}（${doneCount}/${rows.length} 完了）</h3>
    <div class="row">
      <input id="newListName" placeholder="追加する項目" style="flex:1;">
      <button type="button" class="btn btn-sm" id="addListBtn">追加</button>
    </div>
    ${rows.map((r) => `
      <div class="list-item">
        <label class="row" style="margin:0;flex:1;">
          <input type="checkbox" data-chk="${r.id}" ${r.checked ? "checked" : ""} style="width:auto;">
          <span class="${r.checked ? "checked-text" : ""}">${esc(r.name)} <span class="muted">(${esc(r.qty || "1")})</span></span>
        </label>
        <button type="button" class="btn btn-sm btn-outline" data-del-list="${r.id}">削除</button>
      </div>
    `).join("")}
  `;
  document.getElementById("addListBtn").onclick = async () => {
    const name = document.getElementById("newListName").value.trim();
    if (!name) return;
    const item = { id: uid("item"), planId, kind, category: kind === "shopping" ? "食材" : "その他キャンプ用品", name, qty: "1", checked: false };
    await putItem("lists", item); state.lists.push(item); await markChange(); renderLists(root);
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

function renderLogs(root) {
  root.innerHTML = `
    <div class="card">
      <h2>キャンプ記録を追加（縮小写真もJSON同梱）</h2>
      <div class="grid-2">
        <label>日付<input id="lDate" type="date" value="${new Date().toISOString().slice(0,10)}"></label>
        <label>キャンプ場名<input id="lCamp" placeholder="例：蒜山高原キャンプ場"></label>
      </div>
      <label>感想・メモ<textarea id="lMemo" placeholder="良かったこと、次回改善したいこと"></textarea></label>
      <label>写真（撮影/選択・自動縮小）<input id="lPhotos" type="file" accept="image/*" multiple></label>
      <button type="button" class="btn" id="saveLogBtn" style="margin-top:8px;">記録を保存</button>
    </div>
    ${state.logs.map((l) => `
      <div class="card">
        <div class="row" style="justify-content:space-between;">
          <strong>${esc(l.date)} ${esc(l.campName || "")}</strong>
          <button type="button" class="btn btn-sm btn-danger" data-del-log="${l.id}">削除</button>
        </div>
        <p>${esc(l.memo || "")}</p>
        <div class="photo-grid">${(l.photos || []).map((src) => `<img src="${src}" alt="記録写真">`).join("")}</div>
      </div>
    `).join("")}
  `;
  document.getElementById("saveLogBtn").onclick = async () => {
    const files = Array.from(document.getElementById("lPhotos").files || []);
    const photos = [];
    for (const f of files) photos.push(await compressImage(f));
    const log = {
      id: uid("log"),
      date: document.getElementById("lDate").value,
      campName: document.getElementById("lCamp").value.trim(),
      memo: document.getElementById("lMemo").value.trim(),
      photos
    };
    await putItem("logs", log); state.logs.unshift(log); await markChange(); renderLogs(root);
  };
  root.querySelectorAll("[data-del-log]").forEach((b) => b.onclick = async () => {
    await delItem("logs", b.dataset.delLog);
    state.logs = state.logs.filter((x) => x.id !== b.dataset.delLog);
    await markChange(); renderLogs(root);
  });
}

function renderSettings(root) {
  const est = state.meta.storageEstimate;
  const usedMB = est ? ((est.usage || 0) / 1048576).toFixed(1) : "不明";
  root.innerHTML = `
    <div class="card">
      <h2>出発・移動設定（個人情報注意）</h2>
      <p class="muted">※自宅住所等はJSONバックアップに含まれます。外部共有・公開リポジトリには入れないでください。</p>
      <label>自宅住所（Googleマップ経路の出発地）<input id="sHome" value="${esc(state.meta.homeAddress)}"></label>
      <div class="grid-2">
        <label>準備時間（分）<input id="sPrep" type="number" value="${state.meta.prepMin}"></label>
        <label>パン屋滞在（分）<input id="sBakery" type="number" value="${state.meta.bakeryStayMin}"></label>
      </div>
      <button type="button" class="btn" id="saveSetBtn" style="margin-top:8px;">設定を保存</button>
    </div>
    <div class="card">
      <h2>ストレージ＆JSONバックアップ</h2>
      <p class="muted">永続化要求: ${state.meta.persistGranted ? "許可済み" : "未確認/制限中"} / 使用量目安: ${usedMB} MB / 最終保存: ${state.meta.lastBackupAt ? new Date(state.meta.lastBackupAt).toLocaleString("ja-JP") : "未実施"}</p>
      <div class="row">
        <button type="button" class="btn" id="expBtn">JSONエクスポート（写真含む）</button>
        <label class="btn btn-outline" style="margin:0;">JSONインポート<input type="file" id="impInput" accept="application/json" hidden></label>
      </div>
    </div>
  `;
  document.getElementById("saveSetBtn").onclick = async () => {
    state.meta.homeAddress = document.getElementById("sHome").value.trim();
    state.meta.prepMin = Number(document.getElementById("sPrep").value || 60);
    state.meta.bakeryStayMin = Number(document.getElementById("sBakery").value || 25);
    await putItem("meta", { id: "settings", ...state.meta });
    renderSettings(root);
  };
  document.getElementById("expBtn").onclick = exportJSON;
  document.getElementById("impInput").onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = JSON.parse(await file.text());
    const mode = confirm("OK：既存データを上書き復元\nキャンセル：既存データとマージ") ? "replace" : "merge";
    if (!confirm(`バックアップ作成日: ${raw.exportedAt || "不明"}\n記録: ${(raw.logs || []).length}件\n${mode === "replace" ? "既存データは消去されます。" : "既存データに追加/更新します。"}実行しますか？`)) return;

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
    schemaVersion: "p0-1",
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
