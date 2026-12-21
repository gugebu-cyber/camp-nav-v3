(() => {
  'use strict';

  const DB_NAME = 'camp_nav_v3_db';
  const DB_VERSION = 1;
  const STORE = 'kv';

  // 初期データ（ペット項目なし・我が家専用）
  const DEFAULT_CAMPS = [
    {
      id: 'keigamaru',
      name: '経ヶ丸オートキャンプ場',
      address: '岡山県井原市笹賀町',
      driveMinutes: 45,
      checkIn: '15:00',
      checkOut: '14:00',
      priceText: '¥3,500〜¥4,500（電源+¥1,000）',
      cancelNote: '前日50%・当日100%',
      hotWater: true,
      power: true,
      powerFee: '¥1,000',
      toiletLevel: 3, // 1: まあまあ, 2: 普通, 3: 綺麗
      onsenNearby: true,
      playground: true,
      carEntry: true,
      winterOpen: true,
      officialUrl: 'https://www.ibarakankou.jp/',
      napUrl: 'https://www.nap-camp.com/',
      photos: [
        'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=70',
        'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=800&q=70',
        'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=800&q=70'
      ],
      siteMapUrl: '',
      memo: '洗い場にお湯あり！冬キャンプも安心。\nドラゴンハウスなど大型遊具が子供に大人気。\n車の乗り入れ可。電源は+1,000円。',
      favorite: true
    },
    {
      id: 'hiruzen',
      name: '蒜山高原キャンプ場',
      address: '岡山県真庭市蒜山上福田',
      driveMinutes: 120,
      checkIn: '13:00',
      checkOut: '11:00',
      priceText: '¥5,000〜（電源オプションあり）',
      cancelNote: '公式サイト要確認',
      hotWater: true,
      power: true,
      powerFee: '要確認',
      toiletLevel: 3,
      onsenNearby: true,
      playground: false,
      carEntry: true,
      winterOpen: true,
      officialUrl: 'https://www.qkamura.or.jp/hiruzen/',
      napUrl: 'https://www.nap-camp.com/',
      photos: [
        'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=70',
        'https://images.unsplash.com/photo-1496545672447-f699b503d270?auto=format&fit=crop&w=800&q=70'
      ],
      siteMapUrl: '',
      memo: 'ひるぜんジャージーランドやジョイフルパークが近く観光にも便利。\n冬は積雪・凍結注意。',
      favorite: false
    }
  ];

  const state = {
    tab: 'home',
    coverPhoto: '',
    camps: DEFAULT_CAMPS,
    siteMaps: {}, // campId -> dataURL
    plan: {
      campId: 'keigamaru',
      campName: '経ヶ丸オートキャンプ場',
      date: '2026-12-31',
      nights: 1,
      checkIn: '15:00',
      driveMinutes: 45,
      prepMinutes: 60,
      stopBakery: true,
      bakeryMinutes: 20,
      stopMarket: true,
      marketMinutes: 15,
      memo: '朝はリーパスでパン購入、途中で買い出し。'
    },
    records: [
      {
        id: 'r1',
        date: '2026-11-21',
        title: '蒜山高原 雪中キャンプ',
        photo: 'https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=600&q=70'
      },
      {
        id: 'r2',
        date: '2026-10-12',
        title: '経ヶ丸オートキャンプ場',
        photo: 'https://images.unsplash.com/photo-1537905569824-f89f14cceb68?auto=format&fit=crop&w=600&q=70'
      }
    ],
    searchText: '',
    filter: 'all',
    selectedCampId: null
  };

  // IndexedDB ヘルパー
  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) {
          req.result.createObjectStore(STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGet(key) {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(undefined);
    });
  }

  async function idbSet(key, val) {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(val, key);
      tx.oncomplete = () => resolve();
    });
  }

  async function loadAll() {
    const saved = await idbGet('app_state');
    if (saved) {
      if (saved.coverPhoto) state.coverPhoto = saved.coverPhoto;
      if (saved.plan) state.plan = { ...state.plan, ...saved.plan };
      if (saved.siteMaps) state.siteMaps = saved.siteMaps;
      if (saved.records) state.records = saved.records;
      if (saved.camps) state.camps = saved.camps;
    }
  }

  async function saveAll() {
    await idbSet('app_state', {
      coverPhoto: state.coverPhoto,
      plan: state.plan,
      siteMaps: state.siteMaps,
      records: state.records,
      camps: state.camps
    });
  }

  // 出発時刻の自動逆算
  function calcSchedule(p) {
    const [h, m] = (p.checkIn || '15:00').split(':').map(Number);
    const inTotal = h * 60 + m;
    const stop1 = p.stopBakery ? Number(p.bakeryMinutes || 20) : 0;
    const stop2 = p.stopMarket ? Number(p.marketMinutes || 15) : 0;
    const drive = Number(p.driveMinutes || 45);
    const prep = Number(p.prepMinutes || 60);

    const departTotal = inTotal - drive - stop1 - stop2;
    const wakeTotal = departTotal - prep;

    const fmt = (mins) => {
      const n = ((mins % 1440) + 1440) % 1440;
      return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
    };

    const routeParts = ['自宅発'];
    if (p.stopBakery) routeParts.push(`パン屋(+${stop1}分)`);
    if (p.stopMarket) routeParts.push(`買い出し(+${stop2}分)`);
    routeParts.push(`移動(${drive}分) → ${p.campName}`);

    return {
      depart: fmt(departTotal),
      wake: fmt(wakeTotal),
      routeText: routeParts.join(' → ')
    };
  }

  function toiletBadge(level) {
    const label = level === 3 ? 'トイレ綺麗' : level === 2 ? 'トイレ普通' : 'トイレ△';
    const cls = level === 3 ? 'fac-badge good' : 'fac-badge';
    return `<span class="${cls}"><span class="ico">🚻</span>${label}</span>`;
  }

  function renderFacilities(c) {
    const list = [];
    if (c.hotWater) list.push('<span class="fac-badge good"><span class="ico">♨️</span>お湯/給湯</span>');
    if (c.power) list.push('<span class="fac-badge good"><span class="ico">🔌</span>電源可</span>');
    list.push(toiletBadge(c.toiletLevel));
    if (c.onsenNearby) list.push('<span class="fac-badge"><span class="ico">🛁</span>近隣温泉</span>');
    if (c.playground) list.push('<span class="fac-badge"><span class="ico">🛝</span>遊具あり</span>');
    if (c.carEntry) list.push('<span class="fac-badge"><span class="ico">🚗</span>乗り入れ可</span>');
    if (c.winterOpen) list.push('<span class="fac-badge"><span class="ico">❄️</span>冬営業</span>');
    return `<div class="facility-grid">${list.join('')}</div>`;
  }

  function fileToDataUrl(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  // ライトボックス
  function openLightbox(src) {
    const lb = document.getElementById('lightbox');
    document.getElementById('lightbox-img').src = src;
    lb.classList.add('open');
  }

  function closeLightbox() {
    document.getElementById('lightbox').classList.remove('open');
  }

  // 初期HTML骨格の生成
  function mountShell() {
    document.body.innerHTML = `
      <header class="app-header">
        <div>
          <h1>我が家のキャンプナビ v3</h1>
          <div class="sub">オンライン・ローカル保存</div>
        </div>
        <button class="header-btn" id="btn-export-json">JSON保存</button>
      </header>

      <main class="container" id="view-root"></main>

      <nav class="bottom-nav">
        <button class="nav-item active" data-tab="home"><span class="ico">🏠</span>ホーム</button>
        <button class="nav-item" data-tab="search"><span class="ico">⛺</span>探す</button>
        <button class="nav-item" data-tab="plan"><span class="ico">📅</span>計画</button>
      </nav>

      <div class="modal-backdrop" id="detail-modal">
        <div class="modal-sheet" id="detail-sheet"></div>
      </div>

      <div class="lightbox" id="lightbox">
        <button class="lightbox-close" id="lightbox-close">✕</button>
        <img id="lightbox-img" src="" alt="拡大写真">
      </div>
      <input type="file" id="cover-file-input" accept="image/*" class="hidden">
      <input type="file" id="sitemap-file-input" accept="image/*" class="hidden">
    `;

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tab = btn.dataset.tab;
        document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b === btn));
        render();
        window.scrollTo(0, 0);
      });
    });

    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
    document.getElementById('lightbox').addEventListener('click', (e) => {
      if (e.target.id === 'lightbox') closeLightbox();
    });

    document.getElementById('detail-modal').addEventListener('click', (e) => {
      if (e.target.id === 'detail-modal') closeDetail();
    });

    document.getElementById('cover-file-input').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      state.coverPhoto = await fileToDataUrl(file);
      await saveAll();
      render();
      e.target.value = '';
    });

    document.getElementById('sitemap-file-input').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file || !state.selectedCampId) return;
      state.siteMaps[state.selectedCampId] = await fileToDataUrl(file);
      await saveAll();
      openDetail(state.selectedCampId);
      e.target.value = '';
    });

    document.getElementById('btn-export-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'camp-nav-backup.json';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // ホーム描画
  function renderHome(root) {
    const coverSrc =
      state.coverPhoto ||
      'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1000&q=75';
    const calc = calcSchedule(state.plan);

    root.innerHTML = `
      <div class="cover-wrapper">
        <img src="${coverSrc}" id="home-cover-img" alt="カバー写真">
        <div class="cover-actions">
          <button class="cover-btn" id="btn-edit-cover">📷 変更</button>
          ${state.coverPhoto ? '<button class="cover-btn danger" id="btn-del-cover">🗑 削除</button>' : ''}
        </div>
      </div>

      <div class="card">
        <div class="card-title">📅 次回のキャンプ予定</div>
        <div style="font-size:1.05rem;font-weight:700;">${state.plan.campName}</div>
        <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:8px;">
          ${state.plan.date}（${state.plan.nights}泊） / IN ${state.plan.checkIn}
        </div>
        <div class="calc-summary">
          <div class="calc-times">
            <div class="calc-time-item">
              <div class="label">起床目安</div>
              <div class="val">${calc.wake}</div>
            </div>
            <div class="calc-time-item">
              <div class="label">出発目安</div>
              <div class="val">${calc.depart}</div>
            </div>
          </div>
          <div class="calc-route">${calc.routeText}</div>
        </div>
        <div class="memo-card">
          <div class="memo-card-title">📝 我が家メモ</div>
          <p>${state.plan.memo || 'メモはまだありません'}</p>
        </div>
        <div class="btn-row">
          <button class="btn primary full" id="btn-go-plan">計画・逆算を編集する</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">📸 最近のキャンプ記録（タップで拡大）</div>
        <div class="photo-grid">
          ${state.records
            .map((r) => `<img src="${r.photo}" data-zoom="${r.photo}" alt="${r.title}">`)
            .join('')}
        </div>
      </div>
    `;

    document.getElementById('home-cover-img').addEventListener('click', () => openLightbox(coverSrc));
    document.getElementById('btn-edit-cover').addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('cover-file-input').click();
    });
    const delBtn = document.getElementById('btn-del-cover');
    if (delBtn) {
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!confirm('カバー写真を削除しますか？')) return;
        state.coverPhoto = '';
        await saveAll();
        render();
      });
    }
    document.getElementById('btn-go-plan').addEventListener('click', () => {
      state.tab = 'plan';
      document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'plan'));
      render();
    });
    root.querySelectorAll('[data-zoom]').forEach((img) => {
      img.addEventListener('click', () => openLightbox(img.dataset.zoom));
    });
  }

  // 探す描画（なっぷ風）
  function renderSearch(root) {
    const filtered = state.camps.filter((c) => {
      const q = state.searchText.trim().toLowerCase();
      const matchText = !q || c.name.toLowerCase().includes(q) || c.address.toLowerCase().includes(q);
      const matchFilter =
        state.filter === 'all' ||
        (state.filter === 'fav' && c.favorite) ||
        (state.filter === 'hot' && c.hotWater) ||
        (state.filter === 'power' && c.power) ||
        (state.filter === 'toilet' && c.toiletLevel === 3) ||
        (state.filter === 'winter' && c.winterOpen);
      return matchText && matchFilter;
    });

    root.innerHTML = `
      <input type="search" class="search-input" id="camp-search-input" placeholder="岡山・広島 / 2時間半以内..." value="${state.searchText}">
      <div class="filter-scroll">
        <button class="chip ${state.filter === 'all' ? 'active' : ''}" data-filter="all">すべて</button>
        <button class="chip ${state.filter === 'fav' ? 'active' : ''}" data-filter="fav">★ お気に入り</button>
        <button class="chip ${state.filter === 'hot' ? 'active' : ''}" data-filter="hot">♨️ お湯あり</button>
        <button class="chip ${state.filter === 'power' ? 'active' : ''}" data-filter="power">🔌 電源可</button>
        <button class="chip ${state.filter === 'toilet' ? 'active' : ''}" data-filter="toilet">🚻 トイレ綺麗</button>
        <button class="chip ${state.filter === 'winter' ? 'active' : ''}" data-filter="winter">❄️ 冬営業</button>
      </div>

      ${filtered
        .map(
          (c) => `
        <div class="card">
          <div class="photo-carousel">
            ${c.photos.map((p) => `<img src="${p}" data-zoom="${p}" alt="${c.name}">`).join('')}
          </div>
          <div class="camp-header">
            <div>
              <h3 class="camp-name">${c.name}</h3>
              <div class="camp-addr">${c.address}</div>
            </div>
            <span class="chip ${c.favorite ? 'active' : ''}" style="font-size:0.7rem;">${c.favorite ? '★ お気に入り' : '☆'}</span>
          </div>
          <div class="meta-row">
            <span class="meta-pill">🚗 約${c.driveMinutes}分（福山から）</span>
            <span class="meta-pill">IN ${c.checkIn} / OUT ${c.checkOut}</span>
          </div>
          ${renderFacilities(c)}
          <div class="price-box">概算料金：${c.priceText}</div>
          <div style="font-size:0.74rem;color:var(--text-muted);">キャンセル料：${c.cancelNote}</div>
          <div class="btn-row">
            <a class="btn" href="${c.officialUrl}" target="_blank" rel="noopener">公式サイト ↗</a>
            <a class="btn" href="${c.napUrl}" target="_blank" rel="noopener">なっぷ ↗</a>
            <button class="btn" data-detail="${c.id}">🗺 場内マップ・詳細</button>
            <button class="btn primary" data-use="${c.id}">📅 このキャンプ場で計画</button>
          </div>
        </div>
      `
        )
        .join('')}
    `;

    document.getElementById('camp-search-input').addEventListener('input', (e) => {
      state.searchText = e.target.value;
      renderSearch(root);
    });
    root.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter;
        renderSearch(root);
      });
    });
    root.querySelectorAll('[data-zoom]').forEach((img) => {
      img.addEventListener('click', () => openLightbox(img.dataset.zoom));
    });
    root.querySelectorAll('[data-detail]').forEach((btn) => {
      btn.addEventListener('click', () => openDetail(btn.dataset.detail));
    });
    root.querySelectorAll('[data-use]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const c = state.camps.find((x) => x.id === btn.dataset.use);
        if (!c) return;
        state.plan.campId = c.id;
        state.plan.campName = c.name;
        state.plan.checkIn = c.checkIn;
        state.plan.driveMinutes = c.driveMinutes;
        await saveAll();
        state.tab = 'plan';
        document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'plan'));
        render();
      });
    });
  }

  // 詳細モーダル（場内マップ＋写真追加・我が家メモ）
  function openDetail(campId) {
    const c = state.camps.find((x) => x.id === campId);
    if (!c) return;
    state.selectedCampId = campId;
    const customMap = state.siteMaps[campId] || c.siteMapUrl;

    const sheet = document.getElementById('detail-sheet');
    sheet.innerHTML = `
      <div class="modal-head">
        <h3 style="margin:0;font-size:1.05rem;">${c.name} 詳細</h3>
        <button class="btn" id="btn-close-detail">✕</button>
      </div>
      ${renderFacilities(c)}
      <div style="margin-top:12px;">
        <div style="font-weight:700;font-size:0.86rem;">🗺 場内マップ</div>
        ${
          customMap
            ? `<img src="${customMap}" class="site-map-img" id="detail-map-img" alt="場内マップ">`
            : `<div style="font-size:0.8rem;color:var(--text-muted);padding:14px;background:#f4f1ea;border-radius:10px;margin:8px 0;">場内マップ画像がまだありません。公式画像や現地で撮った写真を追加できます。</div>`
        }
        <button class="btn full" id="btn-add-sitemap">📷 場内マップを撮影・写真追加</button>
      </div>
      <div class="memo-card">
        <div class="memo-card-title">📝 我が家メモ</div>
        <p>${c.memo}</p>
      </div>
      <div class="btn-row" style="margin-top:12px;">
        <a class="btn" style="flex:1;" href="${c.officialUrl}" target="_blank" rel="noopener">公式サイトへ ↗</a>
        <a class="btn" style="flex:1;" href="${c.napUrl}" target="_blank" rel="noopener">なっぷサイトへ ↗</a>
      </div>
    `;

    document.getElementById('btn-close-detail').addEventListener('click', closeDetail);
    document.getElementById('btn-add-sitemap').addEventListener('click', () => {
      document.getElementById('sitemap-file-input').click();
    });
    const mapImg = document.getElementById('detail-map-img');
    if (mapImg) {
      mapImg.addEventListener('click', () => openLightbox(customMap));
    }

    document.getElementById('detail-modal').classList.add('open');
  }

  function closeDetail() {
    document.getElementById('detail-modal').classList.remove('open');
  }

  // 計画・逆算フォーム描画
  function renderPlan(root) {
    const p = state.plan;
    const calc = calcSchedule(p);

    root.innerHTML = `
      <div class="card">
        <div class="card-title">📅 キャンプ計画・逆算スケジュール</div>
        <div class="form-group">
          <label>キャンプ場・計画名</label>
          <input type="text" class="form-control" id="p-name" value="${p.campName}">
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>利用日</label>
            <input type="date" class="form-control" id="p-date" value="${p.date}">
          </div>
          <div class="form-group">
            <label>泊数</label>
            <input type="number" min="1" class="form-control" id="p-nights" value="${p.nights}">
          </div>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>チェックイン</label>
            <input type="time" class="form-control" id="p-checkin" value="${p.checkIn}">
          </div>
          <div class="form-group">
            <label>移動目安（分）</label>
            <input type="number" class="form-control" id="p-drive" value="${p.driveMinutes}">
          </div>
        </div>
        <div class="form-grid" style="margin-bottom:10px;">
          <label class="check-row">
            <input type="checkbox" id="p-bakery" ${p.stopBakery ? 'checked' : ''}>
            パン屋に寄る(+${p.bakeryMinutes}分)
          </label>
          <label class="check-row">
            <input type="checkbox" id="p-market" ${p.stopMarket ? 'checked' : ''}>
            買い出し(+${p.marketMinutes}分)
          </label>
        </div>

        <div class="calc-summary">
          <div class="calc-times">
            <div class="calc-time-item">
              <div class="label">起床目安</div>
              <div class="val" id="calc-wake">${calc.wake}</div>
            </div>
            <div class="calc-time-item">
              <div class="label">出発目安</div>
              <div class="val" id="calc-depart">${calc.depart}</div>
            </div>
          </div>
          <div class="calc-route" id="calc-route">${calc.routeText}</div>
        </div>

        <div class="form-group">
          <label>我が家メモ</label>
          <textarea class="form-control" rows="3" id="p-memo">${p.memo}</textarea>
        </div>
        <button class="btn primary full" id="btn-save-plan">計画を保存する</button>
      </div>
    `;

    const sync = () => {
      p.campName = document.getElementById('p-name').value;
      p.date = document.getElementById('p-date').value;
      p.nights = Number(document.getElementById('p-nights').value || 1);
      p.checkIn = document.getElementById('p-checkin').value;
      p.driveMinutes = Number(document.getElementById('p-drive').value || 45);
      p.stopBakery = document.getElementById('p-bakery').checked;
      p.stopMarket = document.getElementById('p-market').checked;
      p.memo = document.getElementById('p-memo').value;

      const c = calcSchedule(p);
      document.getElementById('calc-wake').textContent = c.wake;
      document.getElementById('calc-depart').textContent = c.depart;
      document.getElementById('calc-route').textContent = c.routeText;
    };

    ['p-name', 'p-date', 'p-nights', 'p-checkin', 'p-drive', 'p-bakery', 'p-market', 'p-memo'].forEach((id) => {
      document.getElementById(id).addEventListener('input', sync);
      document.getElementById(id).addEventListener('change', sync);
    });

    document.getElementById('btn-save-plan').addEventListener('click', async () => {
      sync();
      await saveAll();
      alert('計画を保存しました！');
    });
  }

  function render() {
    const root = document.getElementById('view-root');
    if (state.tab === 'home') renderHome(root);
    else if (state.tab === 'search') renderSearch(root);
    else renderPlan(root);
  }

  (async () => {
    await loadAll();
    mountShell();
    render();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    }
  })();
})();
