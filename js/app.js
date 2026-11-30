/* ==========================================================================
   PetBed — Router de Vistas Independientes, Motor 3D, Carrito Visual & Compra 50%
   ========================================================================== */

(function () {
  const DATA = window.PETBED_DATA;
  const SIM = window.PETBED_SIM;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  const mod = (n, m) => ((n % m) + m) % m;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function toThumb(photoPath) {
    return photoPath ? photoPath.replace('assets/photos/', 'assets/thumbs/') : '';
  }

  let currency = 'COP';
  function fmtMoney(copVal) {
    const val = Math.round(copVal);
    if (currency === 'USD') {
      const usd = Math.max(1, Math.round(val / DATA.BRAND.exchangeRateUSD));
      return `$${usd.toLocaleString('en-US')} USD`;
    }
    return `$${val.toLocaleString('es-CO')}`;
  }

  function swatchGradient(tones) {
    const list = (tones || []).map((id) => DATA.PALETTE_MAP[id]?.hex || '#ccc');
    if (list.length <= 1) return list[0] || '#ccc';
    if (list.length === 2) {
      return `linear-gradient(135deg, ${list[0]} 50%, ${list[1]} 50%)`;
    }
    return `conic-gradient(${list[0]} 0deg 120deg, ${list[1]} 120deg 240deg, ${list[2]} 240deg 360deg)`;
  }

  function showToast(msg) {
    const toast = $('#toast');
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  // ---------- Estado Global ----------
  let activeView = 'stage'; // 'stage' | 'custom' | 'gallery' | 'requests' | 'blog' | 'checkout' | 'contact'
  let heroViewMode = 'photo';
  let customPreviewMode = 'sim';
  let ckPreviewMode = 'sim';
  let showCatScale = false;
  let activeZone = 0;
  let activeCartTab = 'items';
  let activeReqTab = 'new';
  let focusedCartIdx = 0;
  let discountRate = 0;
  let promoCodeApplied = '';
  let shippingZoneId = (DATA.SHIPPING_ZONES && DATA.SHIPPING_ZONES[0].id) || 'Bogota';
  let selectedPetProfile = null;
  let activeBlogCat = 'all';
  let blogSearchQuery = '';
  let activeBlogPostId = null;
  let galSearchQuery = '';

  const defaultModel = DATA.MODELS[0];
  const currentBuild = {
    modelId: defaultModel.id,
    presetIdx: 0,
    sizeId: 'M',
    tonesCount: defaultModel.defaultTonesCount,
    tones: [...defaultModel.presets[0].tones],
    dims: { ...defaultModel.defaultDims },
    textileId: 'waffle',
    extras: [],
    petName: 'KODA',
    customEdited: false
  };

  let cart = [];
  let favorites = [];
  let savedTickets = [...(DATA.SAMPLE_ORDERS || [])];

  try {
    const saved = localStorage.getItem('petbed_cart_v2');
    if (saved) cart = JSON.parse(saved);
    const favSaved = localStorage.getItem('petbed_favs_v1');
    if (favSaved) favorites = JSON.parse(favSaved);
    const tSaved = localStorage.getItem('petbed_tickets_v1');
    if (tSaved) {
      const parsed = JSON.parse(tSaved);
      if (Array.isArray(parsed) && parsed.length) {
        const ids = new Set(parsed.map((x) => x.id));
        savedTickets = [...parsed, ...(DATA.SAMPLE_ORDERS || []).filter((s) => !ids.has(s.id))];
      }
    }
  } catch (_) {}

  function saveCart() {
    try {
      localStorage.setItem('petbed_cart_v2', JSON.stringify(cart));
    } catch (_) {}
    renderCartBadge();
  }

  function saveFavorites() {
    try {
      localStorage.setItem('petbed_favs_v1', JSON.stringify(favorites));
    } catch (_) {}
    syncFavButtons();
  }

  function saveTicket(ticket) {
    savedTickets = [ticket, ...savedTickets.filter((t) => t.id !== ticket.id)].slice(0, 12);
    try {
      localStorage.setItem('petbed_tickets_v1', JSON.stringify(savedTickets));
    } catch (_) {}
  }

  function buildKey(build = currentBuild) {
    return `${build.modelId}|${build.tones.slice(0, build.tonesCount).join(',')}|${build.dims.height}x${build.dims.width}|${build.textileId}`;
  }

  function isCurrentFavorite() {
    const k = buildKey(currentBuild);
    return favorites.some((f) => f.key === k);
  }

  function toggleCurrentFavorite() {
    const model = getModel(currentBuild.modelId);
    const k = buildKey(currentBuild);
    const existingIdx = favorites.findIndex((f) => f.key === k);
    if (existingIdx >= 0) {
      favorites.splice(existingIdx, 1);
      showToast('Eliminado de tus Favoritos');
    } else {
      const p = calculateBuildPricing(currentBuild);
      favorites.unshift({
        key: k,
        modelId: currentBuild.modelId,
        name: model.name,
        photo: getBuildPhoto(currentBuild),
        tones: currentBuild.tones.slice(0, currentBuild.tonesCount),
        tonesCount: currentBuild.tonesCount,
        tonesText: getTonesSummaryText(currentBuild.tones, currentBuild.tonesCount),
        dims: { ...currentBuild.dims },
        textileId: currentBuild.textileId,
        extras: [...currentBuild.extras],
        petName: currentBuild.petName,
        price: p.total
      });
      if (favorites.length > 16) favorites.length = 16;
      showToast(`Guardado en Favoritos: ${model.name}`);
    }
    saveFavorites();
    if (activeView === 'custom') renderFavShelf();
    if (activeView === 'gallery') renderGallery();
  }

  function syncFavButtons() {
    const isFav = isCurrentFavorite();
    const stBtn = $('#stageFavBtn');
    if (stBtn) {
      stBtn.classList.toggle('is-fav', isFav);
      stBtn.textContent = isFav ? '♥' : '♡';
    }
    const cuBtn = $('#custSaveFavBtn');
    if (cuBtn) {
      cuBtn.classList.toggle('is-fav', isFav);
      cuBtn.textContent = isFav ? '♥ En Favoritos' : '♡ Guardar Favorito';
    }
    const galFavEl = $('#galFavCount');
    if (galFavEl) galFavEl.textContent = favorites.length;
  }

  function updateStageAura() {
    const aura = $('#heroAura');
    if (!aura) return;
    const c1 = DATA.PALETTE_MAP[currentBuild.tones[0]]?.hex || '#d97f4c';
    const c2 = DATA.PALETTE_MAP[currentBuild.tones[1] || currentBuild.tones[0]]?.hex || '#f2a679';
    aura.style.setProperty('--aura-a', `${c1}58`);
    aura.style.setProperty('--aura-b', `${c2}4a`);
  }

  function getModel(id) {
    return DATA.MODELS.find((m) => m.id === id) || DATA.MODELS[0];
  }

  function calculateBuildPricing(build = currentBuild) {
    const model = getModel(build.modelId);
    const size = DATA.SIZES.find((s) => s.id === build.sizeId) || DATA.SIZES[1];
    const textile = DATA.TEXTILES.find((t) => t.id === build.textileId) || DATA.TEXTILES[0];

    let base = model.basePrice;
    if (build.sizeId === 'CUSTOM' || build.customEdited) {
      const def = model.defaultDims;
      const hDiff = (build.dims.height - def.height) * 1450;
      const wDiff = (build.dims.width - def.width) * 1800;
      const dDiff = (build.dims.depth - def.depth) * 1200;
      const lvlDiff = ((build.dims.levels || 1) - (def.levels || 1)) * 45000;
      const postDiff = (build.dims.postDiam >= 12 && def.postDiam < 12) ? 32000 : 0;
      base = Math.max(Math.round(model.basePrice * 0.78), model.basePrice + hDiff + wDiff + dDiff + lvlDiff + postDiff);
    } else {
      base = model.basePrice + size.delta;
    }

    const extrasSum = (build.extras || []).reduce((acc, exId) => {
      const ex = DATA.EXTRAS.find((e) => e.id === exId);
      return acc + (ex ? ex.price : 0);
    }, 0);

    const total = Math.round((base * textile.mult) + extrasSum);
    const deposit50 = Math.round(total * 0.5);
    const balance50 = total - deposit50;
    return { total, deposit50, balance50 };
  }

  function getBuildPhoto(build = currentBuild) {
    const model = getModel(build.modelId);
    const preset = model.presets[build.presetIdx] || model.presets[0];
    return preset.photo;
  }

  function getTonesSummaryText(tonesList, count) {
    const c = count || tonesList.length;
    const names = [];
    for (let i = 0; i < c; i++) {
      const sw = DATA.PALETTE_MAP[tonesList[i]];
      if (sw) names.push(sw.name);
    }
    return names.join(' / ');
  }

  // ---------- Router de Vistas Independientes (Sin Modales) ----------
  const viewIds = {
    stage: 'viewStage',
    custom: 'viewCustom',
    gallery: 'viewGallery',
    requests: 'viewRequests',
    blog: 'viewBlog',
    checkout: 'viewCheckout',
    contact: 'viewContact'
  };

  function switchView(nextView, opts = {}) {
    if (!viewIds[nextView]) return;
    activeView = nextView;
    document.body.dataset.view = nextView;

    Object.entries(viewIds).forEach(([key, elId]) => {
      const el = $(`#${elId}`);
      if (!el) return;
      const isTarget = key === nextView;
      el.hidden = !isTarget;
      el.classList.remove('is-entering');
      if (isTarget && key !== 'stage' && !reducedMotion) {
        void el.offsetWidth;
        el.classList.add('is-entering');
      }
      if (isTarget && key !== 'stage') {
        el.scrollTop = 0;
      }
    });

    $$('.rail-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.nav === nextView));

    if (nextView === 'stage') {
      startLoops();
    } else if (nextView === 'custom') {
      renderCustomizerFull();
    } else if (nextView === 'gallery') {
      renderGallery();
    } else if (nextView === 'requests') {
      if (opts.rtab) switchRequestTab(opts.rtab);
      else renderRequestsView();
    } else if (nextView === 'blog') {
      renderBlogView();
    } else if (nextView === 'checkout') {
      if (opts.tab) switchCartTab(opts.tab);
      else renderCart();
    } else if (nextView === 'contact') {
      renderContactView();
    }
    updateWhatsAppLinks();
  }

  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      e.preventDefault();
      switchView(navBtn.dataset.nav);
    }
  });

  $('#brandLogoBtn').addEventListener('click', (e) => {
    e.preventDefault();
    switchView('stage');
  });

  // ---------- Arco 3D ----------
  let arcCardsData = [];
  function buildArcDataset(cat) {
    const basePool = cat === 'all' || cat === 'custom'
      ? [
          { model: DATA.MODELS[0], presetIdx: 0 },
          { model: DATA.MODELS[1], presetIdx: 0 },
          { model: DATA.MODELS[3], presetIdx: 0 },
          { model: DATA.MODELS[2], presetIdx: 0 },
          { model: DATA.MODELS[5], presetIdx: 0 },
          { model: DATA.MODELS[6], presetIdx: 0 },
          { model: DATA.MODELS[4], presetIdx: 0 },
          { model: DATA.MODELS[1], presetIdx: 1 },
          { model: DATA.MODELS[3], presetIdx: 1 },
          { model: DATA.MODELS[7], presetIdx: 0 }
        ]
      : DATA.MODELS.filter((m) => m.category === cat).flatMap((m) =>
          m.presets.map((_, idx) => ({ model: m, presetIdx: idx }))
        );

    const out = [];
    for (let i = 0; i < 10; i++) {
      out.push(basePool[i % basePool.length]);
    }
    arcCardsData = out;
  }

  const arcEl = $('#arc');
  let cardEls = [];
  let cardCache = [];

  function renderArcCards() {
    arcEl.innerHTML = '';
    cardCache = [];
    cardEls = arcCardsData.map((entry, idx) => {
      const m = entry.model;
      const preset = m.presets[entry.presetIdx] || m.presets[0];
      const tonesHtml = preset.tones.slice(0, 3).map((tid) => {
        const c = DATA.PALETTE_MAP[tid];
        return `<i style="background:${c ? c.hex : '#fff'}" title="${c ? c.name : ''}"></i>`;
      }).join('');

      const card = document.createElement('div');
      card.className = 'card glass';
      card.dataset.idx = idx;
      card.innerHTML = `
        <div class="g-wrap">
          <img class="g-img" src="${toThumb(preset.photo)}" alt="${m.name}" decoding="async">
        </div>
        <div class="card-tones">${tonesHtml}</div>
        <span class="card-badge">${preset.tones.length === 3 ? '3 Tonos' : '2 Tonos'}</span>
        <div class="card-name">${m.name}</div>
        <div class="card-price"><small>Desde </small>${fmtMoney(m.basePrice)}</div>
        <div class="sheen"></div>
      `;

      card.addEventListener('mouseenter', () => {
        if (reducedMotion) return;
        card.classList.remove('is-sheen');
        void card.offsetWidth;
        card.classList.add('is-sheen');
      });

      cardCache.push({ vis: '', op: '', z: '', blur: '', tf: '', far: false });
      return card;
    });

    const frag = document.createDocumentFragment();
    cardEls.forEach((el) => frag.appendChild(el));
    arcEl.appendChild(frag);
  }

  // ---------- Fisica del Arco 3D ----------
  let pos = 0;
  let target = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartPos = 0;
  let dragMoved = 0;
  let lastDragX = 0;
  let lastDragT = 0;
  let velocity = 0;
  let intro = reducedMotion ? 1 : 0;
  let introStarted = false;
  let sx = 0;
  let sy = 0;
  let targetSx = 0;
  let targetSy = 0;
  let settledKey = '';
  let winW = window.innerWidth;
  let winH = window.innerHeight;
  let XS = getXS(winW);
  let frameRaf = null;
  let cursorRaf = null;

  const seeds = Array.from({ length: 10 }, (_, i) => i * 1.37 + 0.4);

  function getXS(W) {
    return W <= 767
      ? [0, 0.36 * W, 0.50 * W, 0.56 * W, 0.60 * W, 0.62 * W]
      : [0, 0.215 * W, 0.345 * W, 0.432 * W, 0.49 * W, 0.52 * W];
  }

  function xAt(a) {
    const idx = Math.min(4, Math.floor(a));
    const frac = Math.min(1, a - idx);
    return XS[idx] + (XS[idx + 1] - XS[idx]) * frac;
  }

  function updateViewportMetrics() {
    winW = window.innerWidth;
    winH = window.innerHeight;
    XS = getXS(winW);
    const cw = winW <= 767 ? Math.min(0.30 * winW, 170) : Math.min(0.148 * winW, 0.33 * winH);
    document.documentElement.style.setProperty('--CW', `${cw}px`);
  }
  updateViewportMetrics();
  window.addEventListener('resize', () => {
    updateViewportMetrics();
    updateTabPill();
  });

  const ghostEl = $('#ghost');
  function setGhostWord(word) {
    const clean = (word || 'PETBED').toUpperCase();
    if (ghostEl.dataset.word === clean) return;
    ghostEl.dataset.word = clean;
    ghostEl.innerHTML = clean.split('').map((ch) => `<span>${ch}</span>`).join('');
  }

  // ---------- Scan 950ms en Escenario Central ----------
  const mCur = $('#mCur');
  const mNext = $('#mNext');
  const scanGrid = $('#scanGrid');
  const scanLine = $('#scanLine');
  let activeAnims = [];

  function buildHeroHTML(build = currentBuild) {
    const model = getModel(build.modelId);
    const preset = model.presets[build.presetIdx] || model.presets[0];

    if (heroViewMode === 'studio' || build.customEdited) {
      return SIM.renderSVG({
        model,
        tones: build.tones,
        tonesCount: build.tonesCount,
        dims: build.dims,
        extras: build.extras,
        petName: build.petName,
        showCatScale: false
      });
    }

    const cutoutUrl = preset.cutout || (build.presetIdx === 0 ? model.heroCutout : null);
    if (cutoutUrl && !build.customEdited) {
      return `<img class="hero-cutout-img" src="${cutoutUrl}" alt="${model.name}" decoding="async">`;
    }

    const dotsHtml = build.tones.slice(0, build.tonesCount).map((tid) => {
      const sw = DATA.PALETTE_MAP[tid];
      return `<i style="background:${sw ? sw.hex : '#fff'}"></i>`;
    }).join('');

    return `
      <div class="hero-framed-card">
        <img src="${preset.photo}" alt="${model.name}" decoding="async">
        <div class="hero-framed-tag">
          <span>${build.dims.height}×${build.dims.width} cm · ${preset.label}</span>
          <div class="hero-framed-dots">${dotsHtml}</div>
        </div>
      </div>
    `;
  }

  function runScanTransition(html, instant = false) {
    activeAnims.forEach((a) => a.cancel());
    activeAnims = [];

    if (reducedMotion || instant || !mCur.innerHTML.trim()) {
      mCur.innerHTML = html;
      mNext.innerHTML = '';
      mNext.style.clipPath = 'inset(0 0 100% 0)';
      scanGrid.style.clipPath = 'inset(0 0 100% 0)';
      scanLine.style.opacity = '0';
      return;
    }

    mNext.innerHTML = html;
    const easeScan = 'cubic-bezier(.65,0,.35,1)';

    const aClip = mNext.animate(
      [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }],
      { duration: 950, easing: easeScan, fill: 'forwards' }
    );
    const aGrid = scanGrid.animate(
      [
        { clipPath: 'inset(0 0 100% 0)', offset: 0 },
        { clipPath: 'inset(0 0 0% 0)', offset: 0.5 },
        { clipPath: 'inset(100% 0 0 0)', offset: 1 }
      ],
      { duration: 1092, easing: easeScan }
    );
    const aScan = scanLine.animate(
      [
        { top: '0%', transform: 'scaleX(.2)', opacity: 0, offset: 0 },
        { top: '6%', transform: 'scaleX(1)', opacity: 1, offset: 0.08 },
        { top: '94%', transform: 'scaleX(1)', opacity: 1, offset: 0.92 },
        { top: '100%', transform: 'scaleX(.2)', opacity: 0, offset: 1 }
      ],
      { duration: 950, easing: easeScan }
    );
    const aSettle = mNext.animate(
      [{ transform: 'scale(1.012)' }, { transform: 'scale(1)' }],
      { duration: 1250, easing: 'ease-out' }
    );

    activeAnims = [aClip, aGrid, aScan, aSettle];
    aClip.onfinish = () => {
      mCur.innerHTML = html;
      activeAnims.forEach((a) => a.cancel());
      activeAnims = [];
      mNext.innerHTML = '';
      mNext.style.clipPath = 'inset(0 0 100% 0)';
    };
  }

  function rollText(el, nextText) {
    if (!el || el.textContent === nextText) return;
    if (reducedMotion || activeView !== 'stage') {
      el.textContent = nextText;
      return;
    }
    const aOut = el.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-110%)' }],
      { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }
    );
    aOut.onfinish = () => {
      el.textContent = nextText;
      el.animate(
        [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
        { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
    };
  }

  function updateBuyCard(animateThumb = true) {
    const model = getModel(currentBuild.modelId);
    const pricing = calculateBuildPricing(currentBuild);
    const thumbPhoto = toThumb(getBuildPhoto(currentBuild));
    const thumb = $('#buyThumb');

    if (thumb.getAttribute('src') !== thumbPhoto) {
      thumb.src = thumbPhoto;
      if (animateThumb && !reducedMotion && activeView === 'stage') {
        thumb.animate(
          [
            { transform: 'translateY(70%) scale(.8)', opacity: 0.2 },
            { transform: 'translateY(0) scale(1)', opacity: 1 }
          ],
          { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }
        );
      }
    }

    rollText($('#buyName'), model.name);
    rollText($('#buyPrice'), `${fmtMoney(pricing.total)} · 50%: ${fmtMoney(pricing.deposit50)}`);
    $('#buySpecs').textContent = `${currentBuild.dims.height}×${currentBuild.dims.width}×${currentBuild.dims.depth} cm · ${currentBuild.tonesCount} tonos${currentBuild.customEdited ? ' · A Medida' : ''}`;
    rollText($('#colorLabel'), `Tonos · ${getTonesSummaryText(currentBuild.tones, currentBuild.tonesCount)}`);

    $('#sizeChips').innerHTML = DATA.SIZES.map((s) => `
      <button type="button" class="chip ${currentBuild.sizeId === s.id ? 'is-active' : ''}" data-size="${s.id}" title="${s.desc}">${s.label}</button>
    `).join('');

    $('#colorDots').innerHTML = model.presets.map((p, idx) => `
      <button type="button" class="dot ${!currentBuild.customEdited && currentBuild.presetIdx === idx ? 'is-active' : ''}" data-pidx="${idx}" style="background:${swatchGradient(p.tones)}" title="${p.label}" aria-label="${p.label}"></button>
    `).join('') + `<button type="button" class="dot dot-custom ${currentBuild.customEdited ? 'is-active' : ''}" id="dotOpenCustom" title="Elegir mis 2 o 3 tonos a medida">+</button>`;
    updateStageAura();
    syncFavButtons();
  }

  function syncFromArcIndex(idx, forceScan = false) {
    const entry = arcCardsData[idx];
    if (!entry) return;
    const key = `${entry.model.id}:${entry.presetIdx}`;
    if (key === settledKey && !forceScan) return;
    settledKey = key;

    const m = entry.model;
    const preset = m.presets[entry.presetIdx] || m.presets[0];

    currentBuild.modelId = m.id;
    currentBuild.presetIdx = entry.presetIdx;
    currentBuild.sizeId = 'M';
    currentBuild.tonesCount = Math.min(3, Math.max(2, preset.tones.length));
    currentBuild.tones = [...preset.tones];
    currentBuild.dims = { ...m.defaultDims };
    currentBuild.extras = m.simType === 'sofa' ? ['placa'] : [];
    currentBuild.customEdited = false;

    setGhostWord(m.ghostWord);
    updateBuyCard(true);
    runScanTransition(buildHeroHTML(currentBuild));
    updateWhatsAppLinks();
  }

  // ---------- Bucle de Animacion (Auto-Pausa fuera del Escaparate 3D) ----------
  const roomEl = $('#room');
  let lastRoomTf = '';
  let lastGhostTf = '';

  function isStagePaused() {
    return document.hidden || activeView !== 'stage' || document.body.classList.contains('has-lightbox');
  }

  function startLoops() {
    if (!frameRaf && !isStagePaused()) {
      frameRaf = requestAnimationFrame(frame);
    }
    if (isFinePointer && !cursorRaf && !isStagePaused()) {
      cursorRaf = requestAnimationFrame(cursorLoop);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) startLoops();
  });

  function frame(now) {
    if (isStagePaused()) {
      frameRaf = null;
      return;
    }

    const t = now * 0.001;
    if (introStarted && intro < 1) {
      intro = Math.min(1, intro + 0.015);
    }
    const ie = 1 - Math.pow(1 - intro, 3);

    if (!dragging) {
      if (reducedMotion) {
        pos = target;
      } else {
        const diff = target - pos;
        if (Math.abs(diff) > 0.0004) pos += diff * 0.11;
        else pos = target;
      }
    }

    sx += (targetSx - sx) * 0.06;
    sy += (targetSy - sy) * 0.06;

    const roomTf = `translate3d(${(-sx * 22).toFixed(1)}px, ${(-sy * 14).toFixed(1)}px, 0) scale(${(1.08 - 0.03 * ie).toFixed(4)})`;
    if (roomTf !== lastRoomTf) {
      roomEl.style.transform = roomTf;
      lastRoomTf = roomTf;
    }

    const ghostTf = `translate(calc(-50% - ${(sx * 40).toFixed(1)}px), ${(-sy * 16).toFixed(1)}px)`;
    if (ghostTf !== lastGhostTf) {
      ghostEl.style.transform = ghostTf;
      lastGhostTf = ghostTf;
    }

    if (intro < 1 || !ghostEl._lettersSettled) {
      const letters = ghostEl.children;
      for (let i = 0; i < letters.length; i++) {
        letters[i].style.transform = intro >= 1 ? 'translateY(0)' : `translateY(${((1 - ie) * (60 + 30 * i)).toFixed(1)}px)`;
      }
      if (intro >= 1) ghostEl._lettersSettled = true;
    }

    const n = cardEls.length;
    for (let i = 0; i < n; i++) {
      const el = cardEls[i];
      const cache = cardCache[i];
      const u = mod(i - pos + 5, 10) - 5;
      const a = Math.abs(u);
      const sg = u >= 0 ? 1 : -1;
      const x = sg * xAt(a) * ie;

      let s, z, op, ry, blur = 0;
      if (a < 1) {
        s = 0.55 + 0.45 * a;
        z = -260 * (1 - a);
        op = a;
        ry = -sg * 16 * a;
      } else {
        s = 1 / (1 + 0.3 * Math.pow(a - 1, 1.15));
        z = -110 * (a - 1);
        ry = -sg * (16 + 9 * Math.min(2, a - 1));
        blur = Math.max(0, a - 1.6) * 2.2;
      }

      if (a > 3.4) op *= Math.max(0, 1 - (a - 3.4) / 0.8);

      const bob = reducedMotion ? 0 : Math.sin(t * 1.1 + seeds[i]) * winH * 0.006 * Math.min(1, a);
      const y = bob - (1 - s) * winH * 0.04;
      ry += sx * 10;

      const finalOp = op * ie;
      if (finalOp < 0.01) {
        if (cache.vis !== 'hidden') {
          el.style.visibility = 'hidden';
          cache.vis = 'hidden';
        }
      } else {
        if (cache.vis !== 'visible') {
          el.style.visibility = 'visible';
          cache.vis = 'visible';
        }

        const isFar = a >= 2.15;
        if (cache.far !== isFar) {
          el.classList.toggle('is-far', isFar);
          cache.far = isFar;
        }

        const opStr = finalOp.toFixed(2);
        if (cache.op !== opStr) {
          el.style.opacity = opStr;
          cache.op = opStr;
        }

        const zStr = a < 1 ? '1' : String(Math.round(100 - 10 * a));
        if (cache.z !== zStr) {
          el.style.zIndex = zStr;
          cache.z = zStr;
        }

        const blurStep = blur > 0.25 ? `blur(${(Math.round(blur * 2) / 2).toFixed(1)}px)` : 'none';
        if (cache.blur !== blurStep) {
          el.style.filter = blurStep;
          cache.blur = blurStep;
        }

        const tfStr = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) perspective(1300px) translateZ(${z.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) rotateX(${(-sy * 6).toFixed(1)}deg) scale(${(s * (0.6 + 0.4 * ie)).toFixed(3)})`;
        if (cache.tf !== tfStr) {
          el.style.transform = tfStr;
          cache.tf = tfStr;
        }
      }
    }

    if (!dragging && Math.abs(target - pos) < 0.03) {
      const centerIdx = mod(Math.round(target), arcCardsData.length);
      syncFromArcIndex(centerIdx);
    }

    frameRaf = requestAnimationFrame(frame);
  }

  // ---------- Cursor Espacial Glass ----------
  const curEl = $('#cur');
  let cx = winW / 2;
  let cy = winH / 2;
  let tx = cx;
  let ty = cy;

  function cursorLoop() {
    if (isStagePaused()) {
      cursorRaf = null;
      return;
    }
    cx += (tx - cx) * 0.22;
    cy += (ty - cy) * 0.22;
    curEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    cursorRaf = requestAnimationFrame(cursorLoop);
  }

  window.addEventListener('pointermove', (e) => {
    if (!document.body.classList.contains('has-pointer')) {
      document.body.classList.add('has-pointer');
    }
    tx = e.clientX;
    ty = e.clientY;
    targetSx = (e.clientX / winW) - 0.5;
    targetSy = (e.clientY / winH) - 0.5;

    if (dragging) {
      const dx = e.clientX - dragStartX;
      dragMoved = Math.max(dragMoved, Math.abs(dx));
      pos = dragStartPos - dx / Math.max(80, XS[1]);

      const dt = Math.max(8, performance.now() - lastDragT);
      velocity = (e.clientX - lastDragX) / dt;
      lastDragX = e.clientX;
      lastDragT = performance.now();
    }

    if (isStagePaused()) return;
    curEl.classList.remove('is-try', 'is-drag', 'is-btn');
    if (dragging) {
      curEl.classList.add('is-drag');
      return;
    }
    const targetEl = e.target;
    if (targetEl.closest('button, a, input, select, .buy, .tabs, .rail, .wa-fab')) {
      curEl.classList.add('is-btn');
    } else if (targetEl.closest('.card')) {
      curEl.classList.add('is-try');
    } else if (targetEl.closest('#stage')) {
      curEl.classList.add('is-drag');
    }
  }, { passive: true });

  window.addEventListener('pointerdown', () => curEl.classList.add('is-down'));
  window.addEventListener('pointerup', () => curEl.classList.remove('is-down'));

  // ---------- Interaccion Stage ----------
  const stageEl = $('#stage');
  stageEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || activeView !== 'stage') return;
    dragging = true;
    dragStartX = e.clientX;
    lastDragX = e.clientX;
    lastDragT = performance.now();
    dragStartPos = pos;
    dragMoved = 0;
    velocity = 0;
  });

  window.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    if (dragMoved < 6) {
      const clickedCard = e.target.closest('.card');
      if (clickedCard) {
        const idx = Number(clickedCard.dataset.idx);
        const u = mod(idx - pos + 5, 10) - 5;
        target = Math.round(pos + u);
      }
    } else {
      target = Math.round(pos - velocity * 3.2);
    }
  });

  let wheelAcc = 0;
  let lastWheelStep = 0;
  stageEl.addEventListener('wheel', (e) => {
    if (activeView !== 'stage') return;
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    wheelAcc += delta;
    const now = performance.now();
    if (Math.abs(wheelAcc) > 60 && now - lastWheelStep > 260) {
      target += wheelAcc > 0 ? 1 : -1;
      wheelAcc = 0;
      lastWheelStep = now;
    }
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (document.body.classList.contains('has-lightbox') && e.key === 'Escape') {
      $('#lightbox').hidden = true;
      document.body.classList.remove('has-lightbox');
      return;
    }
    if (activeView !== 'stage') return;
    if (e.key === 'ArrowRight') target += 1;
    if (e.key === 'ArrowLeft') target -= 1;
  });

  $('#prevBtn').addEventListener('click', () => { target -= 1; });
  $('#nextBtn').addEventListener('click', () => { target += 1; });

  // ---------- Tabs Superiores ----------
  const tabPill = $('#tabPill');
  function updateTabPill() {
    const activeTab = $('.tab.is-active');
    if (!activeTab) return;
    tabPill.style.width = `${activeTab.offsetWidth}px`;
    tabPill.style.transform = `translateX(${activeTab.offsetLeft}px)`;
  }

  $$('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      if (cat === 'custom') {
        switchView('custom');
        return;
      }
      $$('.tab').forEach((t) => t.classList.remove('is-active'));
      btn.classList.add('is-active');
      updateTabPill();

      if (activeView !== 'stage') switchView('stage');
      settledKey = '';
      buildArcDataset(cat);
      renderArcCards();
      target += 5;
      const nextCenter = mod(Math.round(target), arcCardsData.length);
      syncFromArcIndex(nextCenter, true);
    });
  });

  // ---------- Hero & Buy Card Controls ----------
  $$('#heroModeBar .mode-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('#heroModeBar .mode-chip').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      heroViewMode = btn.dataset.view;
      runScanTransition(buildHeroHTML(currentBuild));
    });
  });

  $('#sizeChips').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const sid = chip.dataset.size;
    if (sid === 'CUSTOM') {
      switchView('custom');
      return;
    }
    const sizeObj = DATA.SIZES.find((s) => s.id === sid);
    const model = getModel(currentBuild.modelId);
    currentBuild.sizeId = sid;
    currentBuild.customEdited = false;
    currentBuild.dims = {
      ...model.defaultDims,
      height: Math.round(model.defaultDims.height * sizeObj.scale),
      width: Math.round(model.defaultDims.width * sizeObj.scale)
    };
    updateBuyCard(false);
    updateWhatsAppLinks();
  });

  $('#colorDots').addEventListener('click', (e) => {
    const dot = e.target.closest('.dot');
    if (!dot) return;
    if (dot.id === 'dotOpenCustom') {
      switchView('custom');
      return;
    }
    const pidx = Number(dot.dataset.pidx);
    const model = getModel(currentBuild.modelId);
    const preset = model.presets[pidx];
    if (!preset) return;
    currentBuild.presetIdx = pidx;
    currentBuild.tones = [...preset.tones];
    currentBuild.tonesCount = Math.min(3, Math.max(2, preset.tones.length));
    currentBuild.customEdited = false;
    updateBuyCard(true);
    runScanTransition(buildHeroHTML(currentBuild));
    updateWhatsAppLinks();
  });

  $('#openCustomFromBuy').addEventListener('click', () => switchView('custom'));
  $('#addToCartFromBuy').addEventListener('click', () => addCurrentToCart());
  $('#orderNowBtn').addEventListener('click', () => {
    addCurrentToCart();
    focusedCartIdx = cart.length - 1;
    switchView('checkout', { tab: 'checkout' });
  });
  $('#stageFavBtn').addEventListener('click', () => toggleCurrentFavorite());

  // Topbar actions
  $('#currencyToggleBtn').addEventListener('click', () => {
    currency = currency === 'COP' ? 'USD' : 'COP';
    $('#currencyLabel').textContent = currency;
    renderArcCards();
    updateBuyCard(false);
    if (activeView === 'custom') updateCustomizerState();
    if (activeView === 'checkout') renderCart();
    if (activeView === 'contact') renderContactView();
    showToast(`Moneda cambiada a ${currency}`);
  });

  $('#openQuoteBtn').addEventListener('click', () => {
    if (cart.length === 0) addCurrentToCart(true);
    switchView('checkout', { tab: 'quote' });
  });
  $('#openCartTopBtn').addEventListener('click', () => switchView('checkout', { tab: 'items' }));
  $('#openContactTopBtn').addEventListener('click', () => switchView('contact'));

  function applyBuildPayload(cfg, toastMsg) {
    const m = getModel(cfg.modelId);
    currentBuild.modelId = m.id;
    currentBuild.presetIdx = cfg.presetIdx || 0;
    currentBuild.tones = [...(cfg.tones || m.presets[0].tones)];
    currentBuild.tonesCount = Math.min(3, Math.max(1, cfg.tonesCount || currentBuild.tones.length));
    currentBuild.dims = { ...(cfg.dims || m.defaultDims) };
    if (cfg.textileId) currentBuild.textileId = cfg.textileId;
    if (Array.isArray(cfg.extras)) currentBuild.extras = [...cfg.extras];
    if (cfg.petName !== undefined) currentBuild.petName = cfg.petName;
    currentBuild.customEdited = true;
    currentBuild.sizeId = 'CUSTOM';
    heroViewMode = 'studio';
    $$('#heroModeBar .mode-chip').forEach((b) => b.classList.toggle('is-active', b.dataset.view === 'studio'));
    switchView('custom');
    if (toastMsg) showToast(toastMsg);
  }

  function renderPetProfiles() {
    const grid = $('#petProfilesGrid');
    if (!grid || !DATA.PET_PROFILES) return;
    grid.innerHTML = DATA.PET_PROFILES.map((p) => `
      <button type="button" class="pet-prof-btn ${selectedPetProfile === p.id ? 'is-active' : ''}" data-pid="${p.id}">
        <span class="pp-tag">${p.badge}</span>
        <strong>${p.label}</strong>
        <small>${p.desc}</small>
      </button>
    `).join('');
  }

  function renderFavShelf() {
    const wrap = $('#custFavShelfWrap');
    const shelf = $('#custFavShelf');
    const countLbl = $('#custFavCountLabel');
    if (!wrap || !shelf) return;
    if (favorites.length === 0) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    countLbl.textContent = `${favorites.length} guardado${favorites.length === 1 ? '' : 's'}`;
    shelf.innerHTML = favorites.map((fav, idx) => `
      <div class="fav-chip-card">
        <div class="fav-chip-top">
          <strong>${fav.name}</strong>
          <small style="font-weight:800;color:#933c12;">${fmtMoney(fav.price)}</small>
        </div>
        <small style="font-size:10.5px;color:var(--muted);">${fav.tonesText}</small>
        <div class="fav-chip-actions">
          <button type="button" class="fc-load" data-fload="${idx}">Cargar</button>
          <button type="button" data-fdel="${idx}">Quitar</button>
        </div>
      </div>
    `).join('');
  }

  // ==========================================================================
  // VISTA 2: ESTUDIO PERSONALIZADOR A MEDIDA (Sin Modales)
  // ==========================================================================
  function renderCustomizerFull() {
    const model = getModel(currentBuild.modelId);
    renderPetProfiles();
    renderFavShelf();
    syncFavButtons();

    $('#custModelPills').innerHTML = DATA.MODELS.map((m) => `
      <button type="button" class="mp-btn ${m.id === model.id ? 'is-active' : ''}" data-mid="${m.id}">
        <img src="${toThumb(m.presets[0].photo)}" alt="${m.name}">
        <span>${m.name}</span>
      </button>
    `).join('');

    $('#custPaletteGrid').innerHTML = DATA.PALETTE.map((c) => `
      <button type="button" class="pal-btn" data-cid="${c.id}">
        <span class="pal-dot" style="background:${c.pattern === 'leopard' ? 'radial-gradient(circle, #3a2312 22%, #c59864 24%)' : c.hex}"></span>
        <span>${c.name}</span>
      </button>
    `).join('');

    $('#custPresetChips').innerHTML = model.presets.map((p, i) => `
      <button type="button" class="pre-btn" data-pre="${i}">
        <span class="pre-sw" style="background:${swatchGradient(p.tones)}"></span>
        <span>${p.label}</span>
      </button>
    `).join('');

    const lim = model.dimLimits;
    const d = currentBuild.dims;
    const sliderRow = (dim, label, min, max, step, val, unit = ' cm') => `
      <div class="sl-item" data-sdim="${dim}">
        <div class="sl-top">
          <span>${label}</span>
          <strong class="sl-val">${val}${unit}</strong>
        </div>
        <div class="sl-ctrl-row">
          <button type="button" class="sl-step" data-step="-${step}" data-dim="${dim}" aria-label="Reducir ${label}">−</button>
          <input type="range" class="sl-range" min="${min}" max="${max}" step="${step}" value="${val}" data-dim="${dim}">
          <button type="button" class="sl-step" data-step="${step}" data-dim="${dim}" aria-label="Aumentar ${label}">+</button>
        </div>
      </div>
    `;

    let slidersHtml =
      sliderRow('height', 'Alto total', lim.height[0], lim.height[1], 1, d.height) +
      sliderRow('width', 'Ancho / Largo', lim.width[0], lim.width[1], 1, d.width) +
      sliderRow('depth', 'Profundidad', lim.depth[0], lim.depth[1], 1, d.depth);

    if (lim.levels[1] > 1) {
      slidersHtml += sliderRow('levels', model.simType === 'escalera' ? 'Peldanos' : 'Niveles / Pisos', lim.levels[0], lim.levels[1], 1, d.levels, '');
    }
    if (model.defaultDims.postDiam > 0) {
      slidersHtml += sliderRow('postDiam', 'Postes cabuya', 9, 12, 3, d.postDiam, ' cm');
    }
    $('#custSlidersGrid').innerHTML = slidersHtml;

    $('#custTextiles').innerHTML = DATA.TEXTILES.map((t) => `
      <button type="button" class="tx-btn" data-tx="${t.id}">
        <strong>${t.short}</strong>
        <small>${t.badge}</small>
      </button>
    `).join('');

    $('#custExtras').innerHTML = DATA.EXTRAS.map((ex) => `
      <label class="ex-item">
        <input type="checkbox" value="${ex.id}" ${currentBuild.extras.includes(ex.id) ? 'checked' : ''}>
        <div>
          <strong>${ex.name} (+${fmtMoney(ex.price)})</strong>
          <small>${ex.desc}</small>
        </div>
      </label>
    `).join('');

    $('#petNameInput').value = currentBuild.petName;
    updateCustomizerState();
  }

  let simSvgRaf = null;
  function updateCustomizerState() {
    const model = getModel(currentBuild.modelId);
    const pricing = calculateBuildPricing(currentBuild);
    const textile = DATA.TEXTILES.find((t) => t.id === currentBuild.textileId);

    $$('.mp-btn', $('#custModelPills')).forEach((b) => b.classList.toggle('is-active', b.dataset.mid === model.id));
    $$('#toneCountSwitch button').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.count) === currentBuild.tonesCount));

    if (currentBuild.tonesCount < 3 && activeZone === 2) activeZone = 1;
    if (currentBuild.tonesCount === 1) activeZone = 0;

    $$('.zone-tab').forEach((zt) => {
      const z = Number(zt.dataset.zone);
      zt.classList.toggle('is-active', z === activeZone);
      zt.classList.toggle('is-disabled', z >= currentBuild.tonesCount);
    });

    [0, 1, 2].forEach((z) => {
      const sw = DATA.PALETTE_MAP[currentBuild.tones[z] || currentBuild.tones[0]];
      const el = $(`#zoneSw${z}`);
      if (el && sw) el.style.background = sw.hex;
    });

    const activeToneId = currentBuild.tones[activeZone] || currentBuild.tones[0];
    $$('.pal-btn', $('#custPaletteGrid')).forEach((b) => b.classList.toggle('is-active', b.dataset.cid === activeToneId));

    $$('.sl-item', $('#custSlidersGrid')).forEach((item) => {
      const dim = item.dataset.sdim;
      const inp = $('.sl-range', item);
      const val = currentBuild.dims[dim];
      inp.value = val;
      const min = Number(inp.min);
      const max = Number(inp.max);
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 100;
      inp.style.setProperty('--pct', `${pct.toFixed(1)}%`);
      const suffix = dim === 'levels' ? '' : (dim === 'postDiam' && val >= 12 ? ' cm XXL' : ' cm');
      $('.sl-val', item).textContent = `${val}${suffix}`;
    });

    $$('.tx-btn', $('#custTextiles')).forEach((b) => b.classList.toggle('is-active', b.dataset.tx === currentBuild.textileId));
    $$('input[type="checkbox"]', $('#custExtras')).forEach((cb) => {
      cb.checked = currentBuild.extras.includes(cb.value);
    });

    const chips = [];
    for (let i = 0; i < currentBuild.tonesCount; i++) {
      const sw = DATA.PALETTE_MAP[currentBuild.tones[i]];
      if (sw) chips.push(`<span class="ts-chip"><i style="background:${sw.hex}"></i>T${i + 1}: ${sw.name}</span>`);
    }
    $('#customToneSummary').innerHTML = chips.join('');
    $('#telDims').textContent = `${currentBuild.dims.height} × ${currentBuild.dims.width} × ${currentBuild.dims.depth} cm`;
    $('#telTextile').textContent = textile ? textile.short : 'Waffle';

    $('#custTotalVal').textContent = `${fmtMoney(pricing.total)} ${currency}`;
    $('#custDepositVal').textContent = `${fmtMoney(pricing.deposit50)} ${currency}`;
    $('#custBalanceVal').textContent = `${fmtMoney(pricing.balance50)} ${currency}`;
    const cmsT = $('#cmsTitle');
    const cmsS = $('#cmsSpecs');
    if (cmsT) cmsT.textContent = model.name;
    if (cmsS) cmsS.textContent = `${currentBuild.dims.height}×${currentBuild.dims.width} cm · 50%: ${fmtMoney(pricing.deposit50)}`;
    syncFavButtons();

    if (simSvgRaf) cancelAnimationFrame(simSvgRaf);
    simSvgRaf = requestAnimationFrame(() => {
      const stage = $('#customPreviewStage');
      if (customPreviewMode === 'sim') {
        stage.innerHTML = SIM.renderSVG({
          model,
          tones: currentBuild.tones,
          tonesCount: currentBuild.tonesCount,
          dims: currentBuild.dims,
          extras: currentBuild.extras,
          petName: currentBuild.petName,
          showCatScale
        });
      } else {
        stage.innerHTML = `<img class="pv-real-img" src="${getBuildPhoto(currentBuild)}" alt="${model.name}">`;
      }
      updateBuyCard(false);
      runScanTransition(buildHeroHTML(currentBuild), true);
      updateWhatsAppLinks();
    });
  }

  $('#pvSimBtn').addEventListener('click', () => {
    customPreviewMode = 'sim';
    $('#pvSimBtn').classList.add('is-active');
    $('#pvRealBtn').classList.remove('is-active');
    updateCustomizerState();
  });

  $('#pvRealBtn').addEventListener('click', () => {
    customPreviewMode = 'real';
    $('#pvRealBtn').classList.add('is-active');
    $('#pvSimBtn').classList.remove('is-active');
    updateCustomizerState();
  });

  $('#catScaleToggle').addEventListener('click', (e) => {
    showCatScale = !showCatScale;
    e.currentTarget.classList.toggle('is-active', showCatScale);
    if (customPreviewMode !== 'sim') {
      customPreviewMode = 'sim';
      $('#pvSimBtn').classList.add('is-active');
      $('#pvRealBtn').classList.remove('is-active');
    }
    updateCustomizerState();
  });

  $('#custModelPills').addEventListener('click', (e) => {
    const btn = e.target.closest('.mp-btn');
    if (!btn) return;
    const m = getModel(btn.dataset.mid);
    currentBuild.modelId = m.id;
    currentBuild.presetIdx = 0;
    currentBuild.dims = { ...m.defaultDims };
    currentBuild.tonesCount = m.defaultTonesCount;
    currentBuild.tones = [...m.presets[0].tones];
    currentBuild.customEdited = true;
    currentBuild.sizeId = 'CUSTOM';
    renderCustomizerFull();
  });

  $('#toneCountSwitch').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    currentBuild.tonesCount = Number(btn.dataset.count);
    currentBuild.customEdited = true;
    currentBuild.sizeId = 'CUSTOM';
    updateCustomizerState();
  });

  $('#zoneTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.zone-tab');
    if (!tab || tab.classList.contains('is-disabled')) return;
    activeZone = Number(tab.dataset.zone);
    updateCustomizerState();
  });

  $('#custPaletteGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('.pal-btn');
    if (!btn) return;
    currentBuild.tones[activeZone] = btn.dataset.cid;
    currentBuild.customEdited = true;
    currentBuild.sizeId = 'CUSTOM';
    heroViewMode = 'studio';
    $$('#heroModeBar .mode-chip').forEach((b) => b.classList.toggle('is-active', b.dataset.view === 'studio'));
    updateCustomizerState();
  });

  $('#custPresetChips').addEventListener('click', (e) => {
    const btn = e.target.closest('.pre-btn');
    if (!btn) return;
    const idx = Number(btn.dataset.pre);
    const m = getModel(currentBuild.modelId);
    const preset = m.presets[idx];
    if (!preset) return;
    currentBuild.presetIdx = idx;
    currentBuild.tones = [...preset.tones];
    currentBuild.tonesCount = Math.min(3, preset.tones.length);
    currentBuild.customEdited = false;
    updateCustomizerState();
  });

  $('#custSlidersGrid').addEventListener('input', (e) => {
    const inp = e.target.closest('.sl-range');
    if (!inp) return;
    currentBuild.dims[inp.dataset.dim] = Number(inp.value);
    currentBuild.sizeId = 'CUSTOM';
    currentBuild.customEdited = true;
    updateCustomizerState();
  });

  $('#custSlidersGrid').addEventListener('click', (e) => {
    const stepBtn = e.target.closest('.sl-step');
    if (!stepBtn) return;
    const dim = stepBtn.dataset.dim;
    const delta = Number(stepBtn.dataset.step);
    const inp = $(`.sl-range[data-dim="${dim}"]`, $('#custSlidersGrid'));
    if (!inp) return;
    currentBuild.dims[dim] = Math.max(Number(inp.min), Math.min(Number(inp.max), currentBuild.dims[dim] + delta));
    currentBuild.sizeId = 'CUSTOM';
    currentBuild.customEdited = true;
    updateCustomizerState();
  });

  $('#resetDimsBtn').addEventListener('click', () => {
    const m = getModel(currentBuild.modelId);
    currentBuild.dims = { ...m.defaultDims };
    updateCustomizerState();
  });

  $('#custTextiles').addEventListener('click', (e) => {
    const btn = e.target.closest('.tx-btn');
    if (!btn) return;
    currentBuild.textileId = btn.dataset.tx;
    currentBuild.customEdited = true;
    updateCustomizerState();
  });

  $('#petNameInput').addEventListener('input', (e) => {
    currentBuild.petName = e.target.value;
    if (e.target.value.trim() && !currentBuild.extras.includes('placa')) {
      currentBuild.extras.push('placa');
    }
    currentBuild.customEdited = true;
    updateCustomizerState();
  });

  $('#custExtras').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    if (cb.checked && !currentBuild.extras.includes(cb.value)) currentBuild.extras.push(cb.value);
    else if (!cb.checked) currentBuild.extras = currentBuild.extras.filter((x) => x !== cb.value);
    currentBuild.customEdited = true;
    updateCustomizerState();
  });

  const buyExpressNow = () => {
    addCurrentToCart();
    focusedCartIdx = cart.length - 1;
    switchView('checkout', { tab: 'checkout' });
  };

  $('#custBuyNowBtn').addEventListener('click', buyExpressNow);
  $('#cmsBuyBtn').addEventListener('click', buyExpressNow);
  $('#custSaveFavBtn').addEventListener('click', () => toggleCurrentFavorite());

  $('#custAddOnlyBtn').addEventListener('click', () => addCurrentToCart());

  $('#custQuoteBtn').addEventListener('click', () => {
    addCurrentToCart(true);
    switchView('checkout', { tab: 'quote' });
  });

  $('#petProfilesGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('.pet-prof-btn');
    if (!btn || !DATA.PET_PROFILES) return;
    const prof = DATA.PET_PROFILES.find((p) => p.id === btn.dataset.pid);
    if (!prof) return;
    selectedPetProfile = prof.id;
    const tipEl = $('#petRecTip');
    if (tipEl) {
      tipEl.textContent = prof.tip;
      tipEl.hidden = false;
    }
    const m = getModel(prof.modelId);
    const clampedH = Math.max(m.dimLimits.height[0], Math.min(m.dimLimits.height[1], prof.height));
    const clampedW = Math.max(m.dimLimits.width[0], Math.min(m.dimLimits.width[1], prof.width));
    const clampedD = Math.max(m.dimLimits.depth[0], Math.min(m.dimLimits.depth[1], prof.depth));
    applyBuildPayload({
      modelId: m.id,
      tones: [...m.presets[0].tones],
      tonesCount: m.defaultTonesCount,
      dims: {
        height: clampedH,
        width: clampedW,
        depth: clampedD,
        levels: m.defaultDims.levels,
        postDiam: m.defaultDims.postDiam > 0 ? prof.postDiam : 0
      },
      extras: [...prof.extras]
    }, `Recomendacion aplicada: ${prof.label}`);
  });

  $('#custFavShelf').addEventListener('click', (e) => {
    const loadBtn = e.target.closest('[data-fload]');
    if (loadBtn) {
      const fav = favorites[Number(loadBtn.dataset.fload)];
      if (fav) applyBuildPayload(fav, `Favorito cargado: ${fav.name}`);
      return;
    }
    const delBtn = e.target.closest('[data-fdel]');
    if (delBtn) {
      favorites.splice(Number(delBtn.dataset.fdel), 1);
      saveFavorites();
      renderFavShelf();
      showToast('Favorito eliminado');
    }
  });

  // ==========================================================================
  // VISTA 3: GALERIA REAL DEL TALLER
  // ==========================================================================
  let activeGalFilter = 'all';
  let lightboxEntry = null;

  function renderGallery() {
    syncFavButtons();
    const q = galSearchQuery.trim().toLowerCase();
    const favPhotos = new Set(favorites.map((f) => f.photo));

    const list = DATA.REAL_GALLERY.filter((item) => {
      if (activeGalFilter === 'favs') {
        if (!favPhotos.has(item.photo)) return false;
      } else if (activeGalFilter === 'tricolor') {
        if (item.tones.length < 3) return false;
      } else if (activeGalFilter !== 'all') {
        if (item.cat !== activeGalFilter) return false;
      }
      if (!q) return true;
      const tonesTxt = item.tones.map((t) => DATA.PALETTE_MAP[t]?.name || '').join(' ').toLowerCase();
      return item.title.toLowerCase().includes(q) || tonesTxt.includes(q) || item.cat.includes(q);
    });

    if (list.length === 0) {
      $('#galGrid').innerHTML = `
        <div class="glass-pane" style="grid-column:1/-1;padding:28px;text-align:center;">
          <strong>No encontramos fotos para este filtro</strong>
          <p style="font-size:13px;color:var(--muted);margin-top:6px;">${activeGalFilter === 'favs' ? 'Guarda diseños con el corazon ♥ desde el escaparate o la galeria.' : 'Prueba otra busqueda o selecciona Todas.'}</p>
        </div>
      `;
      return;
    }

    $('#galGrid').innerHTML = list.map((item) => {
      const dots = item.tones.map((tid) => {
        const sw = DATA.PALETTE_MAP[tid];
        return `<i style="background:${sw ? sw.hex : '#fff'}" title="${sw ? sw.name : ''}"></i>`;
      }).join('');
      const realIdx = DATA.REAL_GALLERY.indexOf(item);
      const isFav = favPhotos.has(item.photo);
      return `
        <article class="gal-card" data-gidx="${realIdx}">
          <div class="gal-thumb" data-zoom="${realIdx}">
            <button type="button" class="gal-thumb-fav ${isFav ? 'is-fav' : ''}" data-gfav="${realIdx}" aria-label="Guardar favorito">${isFav ? '♥' : '♡'}</button>
            <img src="${toThumb(item.photo)}" alt="${item.title}" decoding="async">
          </div>
          <div class="gal-info">
            <strong>${item.title}</strong>
            <div class="gal-foot">
              <div class="gal-dots">${dots}</div>
              <div class="gal-actions-pair">
                <button type="button" class="gal-express-btn" data-gexpress="${realIdx}" title="Comprar con este mismo diseno (50%)">⚡ 50%</button>
                <button type="button" class="gal-use-btn" data-use="${realIdx}">Personalizar</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function loadGalleryDesign(entry, goCheckout = false) {
    const m = getModel(entry.modelId);
    const payload = {
      modelId: m.id,
      presetIdx: 0,
      tones: [...entry.tones],
      tonesCount: Math.min(3, Math.max(2, entry.tones.length)),
      dims: { ...m.defaultDims }
    };
    if (goCheckout) {
      currentBuild.modelId = payload.modelId;
      currentBuild.tones = payload.tones;
      currentBuild.tonesCount = payload.tonesCount;
      currentBuild.dims = payload.dims;
      currentBuild.customEdited = true;
      currentBuild.sizeId = 'CUSTOM';
      addCurrentToCart();
      focusedCartIdx = cart.length - 1;
      switchView('checkout', { tab: 'checkout' });
      return;
    }
    applyBuildPayload(payload, `Diseno cargado: ${entry.title}`);
  }

  $('#galSearchInput').addEventListener('input', (e) => {
    galSearchQuery = e.target.value;
    renderGallery();
  });

  $('#galFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('.gf-btn');
    if (!btn) return;
    $$('.gf-btn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    activeGalFilter = btn.dataset.filter;
    renderGallery();
  });

  $('#galGrid').addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-gfav]');
    if (favBtn) {
      e.stopPropagation();
      const entry = DATA.REAL_GALLERY[Number(favBtn.dataset.gfav)];
      if (!entry) return;
      const m = getModel(entry.modelId);
      const existIdx = favorites.findIndex((f) => f.photo === entry.photo);
      if (existIdx >= 0) {
        favorites.splice(existIdx, 1);
        showToast('Quitado de Favoritos');
      } else {
        favorites.unshift({
          key: `gal|${entry.photo}`,
          modelId: m.id,
          name: entry.title,
          photo: entry.photo,
          tones: [...entry.tones],
          tonesCount: entry.tones.length,
          tonesText: getTonesSummaryText(entry.tones, entry.tones.length),
          dims: { ...m.defaultDims },
          textileId: 'waffle',
          extras: [],
          petName: 'PETBED',
          price: m.basePrice
        });
        showToast(`Guardado en Favoritos: ${entry.title}`);
      }
      saveFavorites();
      renderGallery();
      return;
    }
    const expBtn = e.target.closest('[data-gexpress]');
    if (expBtn) {
      const entry = DATA.REAL_GALLERY[Number(expBtn.dataset.gexpress)];
      if (entry) loadGalleryDesign(entry, true);
      return;
    }
    const useBtn = e.target.closest('[data-use]');
    if (useBtn) {
      const entry = DATA.REAL_GALLERY[Number(useBtn.dataset.use)];
      if (entry) loadGalleryDesign(entry);
      return;
    }
    const zoom = e.target.closest('[data-zoom]');
    if (zoom) {
      const entry = DATA.REAL_GALLERY[Number(zoom.dataset.zoom)];
      if (!entry) return;
      lightboxEntry = entry;
      $('#lbImg').src = entry.photo;
      $('#lbTitle').textContent = entry.title;
      $('#lbTones').innerHTML = entry.tones.map((tid) => {
        const sw = DATA.PALETTE_MAP[tid];
        return `<span class="ts-chip"><i style="background:${sw ? sw.hex : '#fff'}"></i>${sw ? sw.name : ''}</span>`;
      }).join('');
      $('#lightbox').hidden = false;
      document.body.classList.add('has-lightbox');
    }
  });

  $('#lbClose').addEventListener('click', () => {
    $('#lightbox').hidden = true;
    document.body.classList.remove('has-lightbox');
  });
  $('#lbLoadBtn').addEventListener('click', () => {
    if (lightboxEntry) {
      $('#lightbox').hidden = true;
      document.body.classList.remove('has-lightbox');
      loadGalleryDesign(lightboxEntry);
    }
  });
  $('#lbExpressBtn').addEventListener('click', () => {
    if (lightboxEntry) {
      $('#lightbox').hidden = true;
      document.body.classList.remove('has-lightbox');
      loadGalleryDesign(lightboxEntry, true);
    }
  });

  // ==========================================================================
  // VISTA 4: CARRITO VISUAL, COTIZADOR & COMPRA INDEPENDIENTE (50%)
  // ==========================================================================
  function addCurrentToCart(silentDuplicateCheck = false) {
    const model = getModel(currentBuild.modelId);
    const pricing = calculateBuildPricing(currentBuild);
    const textile = DATA.TEXTILES.find((t) => t.id === currentBuild.textileId);
    const itemPayload = {
      uid: Date.now() + Math.random(),
      modelId: model.id,
      name: model.name,
      photo: getBuildPhoto(currentBuild),
      thumb: toThumb(getBuildPhoto(currentBuild)),
      tones: currentBuild.tones.slice(0, currentBuild.tonesCount),
      tonesCount: currentBuild.tonesCount,
      tonesText: getTonesSummaryText(currentBuild.tones, currentBuild.tonesCount),
      dimsObj: { ...currentBuild.dims },
      dims: `${currentBuild.dims.height}×${currentBuild.dims.width}×${currentBuild.dims.depth} cm (${currentBuild.dims.levels || 1} niv)`,
      textile: textile ? textile.short : 'Waffle',
      extrasIds: [...currentBuild.extras],
      extras: currentBuild.extras.map((id) => DATA.EXTRAS.find((x) => x.id === id)?.name).filter(Boolean),
      petName: currentBuild.extras.includes('placa') ? (currentBuild.petName || 'PETBED') : '',
      unitPrice: pricing.total,
      qty: 1
    };

    if (silentDuplicateCheck && cart.length > 0) return;
    cart.push(itemPayload);
    focusedCartIdx = cart.length - 1;
    saveCart();
    showToast(`${model.name} agregado al carrito (50%: ${fmtMoney(pricing.deposit50)})`);
  }

  function renderCartBadge() {
    const count = cart.reduce((s, x) => s + x.qty, 0);
    const badge = $('#cartBadge');
    badge.textContent = count;
    badge.hidden = count === 0;
    $('#cnCount').textContent = count;
    const topC = $('#topCartCount');
    if (topC) topC.textContent = count;
  }

  function getShippingZone() {
    return (DATA.SHIPPING_ZONES || []).find((z) => z.id === shippingZoneId) || (DATA.SHIPPING_ZONES && DATA.SHIPPING_ZONES[0]) || { id: 'Bogota', label: 'Bogota', days: '1-2 dias', cost: 0, freeFrom: 0 };
  }

  function getCartTotals() {
    const subtotal = cart.reduce((s, it) => s + it.unitPrice * it.qty, 0);
    const totalUnits = cart.reduce((s, it) => s + it.qty, 0);
    const comboDiscount = totalUnits >= 2 ? Math.round(subtotal * 0.05) : 0;
    const promoDiscount = Math.round(subtotal * discountRate);
    const discount = promoDiscount + comboDiscount;
    const afterDisc = Math.max(0, subtotal - discount);
    const zone = getShippingZone();
    const shipping = afterDisc === 0 || afterDisc >= zone.freeFrom ? 0 : zone.cost;
    const total = afterDisc + shipping;
    const deposit = Math.round(total * 0.5);
    const balance = total - deposit;
    return { subtotal, discount, comboDiscount, shipping, zone, totalUnits, total, deposit, balance };
  }

  function switchCartTab(tab) {
    activeCartTab = tab;
    $$('.cn-tab').forEach((b) => b.classList.toggle('is-active', b.dataset.ctab === tab));
    $('#panelItems').hidden = tab !== 'items';
    $('#panelQuote').hidden = tab !== 'quote';
    $('#panelCheckout').hidden = tab !== 'checkout';
    $('#checkoutMainWrap').classList.toggle('is-quote-mode', tab === 'quote');
    const mobBar = $('#ckMobileSticky');
    if (mobBar) mobBar.style.display = tab === 'checkout' ? 'none' : '';
    renderCart();
  }

  $$('.cn-tab').forEach((btn) => btn.addEventListener('click', () => switchCartTab(btn.dataset.ctab)));
  $('#goQuoteTabBtn').addEventListener('click', () => switchCartTab('quote'));
  $('#goCheckoutTabBtn').addEventListener('click', () => switchCartTab('checkout'));
  const ckMobPay = $('#ckMobPayBtn');
  if (ckMobPay) {
    ckMobPay.addEventListener('click', () => {
      if (cart.length === 0) addCurrentToCart();
      switchCartTab('checkout');
    });
  }

  function renderItemMiniSVG(item) {
    const model = getModel(item.modelId);
    if (!item.dimsObj || !item.tones) {
      return `<img src="${item.thumb || toThumb(item.photo)}" alt="${item.name}">`;
    }
    return SIM.renderSVG({
      model,
      tones: item.tones,
      tonesCount: item.tonesCount || item.tones.length,
      dims: item.dimsObj,
      extras: item.extrasIds || [],
      petName: item.petName || '',
      showCatScale: false
    });
  }

  function updateCheckoutVisualStage(totals) {
    const activeItem = cart[focusedCartIdx] || cart[0];
    const stage = $('#ckVisualStage');
    const nameEl = $('#ckFocusName');
    const tonesEl = $('#ckFocusTones');
    const telEl = $('#ckFocusTelemetry');
    const tagEl = $('#ckVisualTag');

    if (activeItem) {
      const m = getModel(activeItem.modelId);
      tagEl.textContent = `Pieza ${Math.min(focusedCartIdx + 1, cart.length)} de ${cart.length} en tu pedido`;
      nameEl.textContent = activeItem.name;
      if (ckPreviewMode === 'sim' && activeItem.dimsObj) {
        stage.innerHTML = SIM.renderSVG({
          model: m,
          tones: activeItem.tones,
          tonesCount: activeItem.tonesCount || activeItem.tones.length,
          dims: activeItem.dimsObj,
          extras: activeItem.extrasIds || [],
          petName: activeItem.petName || '',
          showCatScale: false
        });
      } else {
        stage.innerHTML = `<img class="pv-real-img" src="${activeItem.photo || getBuildPhoto(currentBuild)}" alt="${activeItem.name}">`;
      }
      tonesEl.innerHTML = (activeItem.tones || []).map((tid, idx) => {
        const sw = DATA.PALETTE_MAP[tid];
        return sw ? `<span class="ts-chip"><i style="background:${sw.hex}"></i>T${idx + 1}: ${sw.name}</span>` : '';
      }).join('');
      telEl.innerHTML = `
        <div class="tel-box"><span>Medidas</span><strong>${activeItem.dims.split('(')[0].trim()}</strong></div>
        <div class="tel-box"><span>Textil</span><strong>${activeItem.textile}</strong></div>
        <div class="tel-box"><span>Cantidad</span><strong>${activeItem.qty} ud</strong></div>
      `;
    } else {
      const m = getModel(currentBuild.modelId);
      tagEl.textContent = 'Vista previa de diseno actual';
      nameEl.textContent = m.name;
      stage.innerHTML = SIM.renderSVG({
        model: m,
        tones: currentBuild.tones,
        tonesCount: currentBuild.tonesCount,
        dims: currentBuild.dims,
        extras: currentBuild.extras,
        petName: currentBuild.petName,
        showCatScale: false
      });
      tonesEl.innerHTML = currentBuild.tones.slice(0, currentBuild.tonesCount).map((tid, idx) => {
        const sw = DATA.PALETTE_MAP[tid];
        return sw ? `<span class="ts-chip"><i style="background:${sw.hex}"></i>T${idx + 1}: ${sw.name}</span>` : '';
      }).join('');
      telEl.innerHTML = `
        <div class="tel-box"><span>Medidas</span><strong>${currentBuild.dims.height}×${currentBuild.dims.width} cm</strong></div>
        <div class="tel-box"><span>Estado</span><strong>Sin agregar</strong></div>
        <div class="tel-box"><span>Anticipo</span><strong>50%</strong></div>
      `;
    }

    $('#ckVisDep').textContent = `${fmtMoney(totals.deposit)} ${currency}`;
    $('#ckVisBal').textContent = `${fmtMoney(totals.balance)} ${currency}`;
  }

  function renderCart() {
    if (focusedCartIdx >= cart.length) focusedCartIdx = Math.max(0, cart.length - 1);

    if (cart.length === 0) {
      $('#cartList').innerHTML = `
        <div class="glass-pane" style="padding:32px;text-align:center;">
          <strong style="font-size:16px;display:block;margin-bottom:6px;">Tu carrito PetBed esta vacio</strong>
          <p style="margin-bottom:16px;color:var(--muted);font-size:13px;">Agrega el diseno actual o personaliza medidas en cm y hasta 3 tonalidades.</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn-solid" id="addActiveEmptyBtn">Agregar (${getModel(currentBuild.modelId).name})</button>
            <button type="button" class="btn-glass" data-nav="custom">Ir a Estudio A Medida</button>
          </div>
        </div>
      `;
      const btn = $('#addActiveEmptyBtn');
      if (btn) btn.addEventListener('click', () => { addCurrentToCart(); renderCart(); });
    } else {
      $('#cartList').innerHTML = cart.map((it, idx) => {
        const dots = (it.tones || []).map((tid) => {
          const sw = DATA.PALETTE_MAP[tid];
          return sw ? `<i style="background:${sw.hex}" title="${sw.name}"></i>` : '';
        }).join('');
        return `
          <div class="cart-item ${idx === focusedCartIdx ? 'is-selected' : ''}" data-cfocus="${idx}">
            <div class="ci-visual">${renderItemMiniSVG(it)}</div>
            <div class="ci-meta">
              <h4>${it.name}</h4>
              <div class="ci-badges">
                <span class="ci-badge">${it.dims}</span>
                <span class="ci-badge">${it.textile}</span>
                ${it.petName ? `<span class="ci-badge">Placa: ${it.petName}</span>` : ''}
              </div>
              <div class="ci-tones-row">${dots} <span>${it.tonesText}</span></div>
            </div>
            <div class="ci-right">
              <strong>${fmtMoney(it.unitPrice * it.qty)}</strong>
              <small style="color:#933c12;font-weight:700;">50%: ${fmtMoney(Math.round(it.unitPrice * it.qty * 0.5))}</small>
              <div class="ci-qty">
                <button type="button" data-qact="dec" data-idx="${idx}">−</button>
                <span>${it.qty}</span>
                <button type="button" data-qact="inc" data-idx="${idx}">+</button>
              </div>
              <button type="button" class="ci-del" data-qact="del" data-idx="${idx}">Quitar</button>
            </div>
          </div>
        `;
      }).join('');
    }

    const totals = getCartTotals();
    const zoneSel = $('#cartZoneSelect');
    if (zoneSel && DATA.SHIPPING_ZONES) {
      if (!zoneSel.options.length) {
        zoneSel.innerHTML = DATA.SHIPPING_ZONES.map((z) => `<option value="${z.id}">${z.label}</option>`).join('');
      }
      zoneSel.value = totals.zone.id;
    }
    const shipDaysEl = $('#csShipDays');
    if (shipDaysEl) shipDaysEl.textContent = totals.zone.days;
    const shipEl = $('#csShipping');
    if (shipEl) {
      shipEl.textContent = totals.subtotal === 0 ? '$0' : totals.shipping === 0 ? 'GRATIS ✓' : `${fmtMoney(totals.shipping)} ${currency}`;
      shipEl.style.color = totals.shipping === 0 && totals.subtotal > 0 ? '#15803d' : '';
    }
    const comboBadge = $('#comboHintBadge');
    if (comboBadge) {
      comboBadge.textContent = totals.comboDiscount > 0
        ? `¡Descuento combo multi-unidad (-5%) activo!`
        : 'Tip: 2+ unidades reciben 5% adicional automatico';
    }

    $('#csSubtotal').textContent = `${fmtMoney(totals.subtotal)} ${currency}`;
    $('#csDiscountRow').hidden = totals.discount <= 0;
    $('#csDiscount').textContent = `-${fmtMoney(totals.discount)} ${currency}`;
    $('#csTotal').textContent = `${fmtMoney(totals.total)} ${currency}`;
    $('#csDeposit').textContent = `${fmtMoney(totals.deposit)} ${currency}`;
    $('#csBalance').textContent = `${fmtMoney(totals.balance)} ${currency}`;

    const mobDep = $('#ckMobDep');
    if (mobDep) mobDep.textContent = `${fmtMoney(totals.deposit)} ${currency}`;

    $('#ckPayAmount').textContent = `${fmtMoney(totals.deposit)} ${currency}`;
    $('#btnPayVal').textContent = `${fmtMoney(totals.deposit)} ${currency}`;

    $('#bankCardsList').innerHTML = DATA.BRAND.banks.map((b) => `
      <div class="bank-row">
        <div>
          <strong>${b.name}</strong><br>
          <span style="color:var(--muted)">${b.account} · ${b.holder}</span>
        </div>
        <button type="button" class="copy-mini" data-copy="${b.account}">Copiar</button>
      </div>
    `).join('') + `
      <div class="bank-row" style="background:rgba(217,127,76,.12);border-color:rgba(217,127,76,.3);">
        <div><strong>Valor exacto a transferir (50%)</strong><br><span style="color:#933c12;font-weight:700">${fmtMoney(totals.deposit)} ${currency}</span></div>
        <button type="button" class="copy-mini" data-copy="${totals.deposit}">Copiar monto</button>
      </div>
    `;

    updateCheckoutVisualStage(totals);
    renderQuoteSheet(totals);
  }

  function renderQuoteSheet(totals) {
    const code = `PB-2026-${String(Math.floor(1000 + (totals.total % 8999)))}`;
    const today = new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' });
    const rows = cart.map((it) => `
      <tr>
        <td>
          <strong>${it.name}</strong><br>
          <small>${it.dims} · ${it.textile}</small><br>
          <small>Colores: ${it.tonesText}${it.petName ? ` · Placa: ${it.petName}` : ''}</small>
        </td>
        <td>${it.qty}</td>
        <td>${fmtMoney(it.unitPrice)}</td>
        <td><strong>${fmtMoney(it.unitPrice * it.qty)}</strong></td>
      </tr>
    `).join('') || '<tr><td colspan="4">No hay productos agregados en la cotizacion todavia.</td></tr>';

    $('#quoteSheet').innerHTML = `
      <div class="qs-head">
        <div class="qs-brand-row">
          <svg width="42" height="42" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="1.5" y="1.5" width="45" height="45" rx="14" fill="#18171c"/>
            <path d="M12.5 23.5L14 12L21 18.2C23 17.3 25 17.3 27 18.2L34 12L35.5 23.5C36.8 30.2 31.8 36 24 36C16.2 36 11.2 30.2 12.5 23.5Z" stroke="#fff" stroke-width="2.1" stroke-linejoin="round"/>
            <path d="M16.5 27C19.5 31 28.5 31 31.5 27" stroke="#f2a679" stroke-width="2.6" stroke-linecap="round"/>
          </svg>
          <div>
            <strong style="font-size:20px;letter-spacing:-.02em;">PetBed · Cotizacion Oficial A Medida</strong>
            <p style="font-size:12.5px;color:var(--muted);margin-top:2px;">${DATA.BRAND.city} · ${DATA.BRAND.whatsappDisplay}</p>
          </div>
        </div>
        <div style="text-align:right;font-size:12.5px;">
          <div><strong>Cotizacion:</strong> ${code}</div>
          <div><strong>Fecha:</strong> ${today}</div>
          <div><strong>Validez:</strong> 15 dias calendario</div>
        </div>
      </div>

      <table class="qs-table">
        <thead>
          <tr><th>Producto &amp; Especificaciones</th><th>Cant.</th><th>Unitario</th><th>Subtotal</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <div class="qs-totals">
        <div><span>Envio (${totals.zone.label}):</span><strong>${totals.shipping === 0 && totals.subtotal > 0 ? 'GRATIS' : fmtMoney(totals.shipping)}</strong></div>
        <div><span>Total Pedido:</span><strong>${fmtMoney(totals.total)} ${currency}</strong></div>
        <div class="qs-dep"><span>Anticipo para Iniciar (50%):</span><strong>${fmtMoney(totals.deposit)} ${currency}</strong></div>
        <div><span>Saldo Contra Entrega (50%):</span><span>${fmtMoney(totals.balance)} ${currency}</span></div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px;"><span>Tiempo estimado:</span><span>${DATA.BRAND.leadTime}</span></div>
      </div>

      <div class="qs-actions">
        <button type="button" class="btn-solid" id="printQuoteBtn">Imprimir / Guardar PDF</button>
        <button type="button" class="btn-glass" id="copyQuoteBtn">Copiar Resumen</button>
        <button type="button" class="btn-wa" id="waQuoteBtn">Enviar por WhatsApp</button>
        <button type="button" class="btn-glass" id="quoteToPayBtn">Continuar al Pago 50% →</button>
      </div>
    `;

    const pq = $('#printQuoteBtn');
    if (pq) pq.addEventListener('click', () => window.print());
    const cq = $('#copyQuoteBtn');
    if (cq) cq.addEventListener('click', () => {
      const txt = `Cotizacion ${code} PetBed | Total: ${fmtMoney(totals.total)} | Anticipo 50%: ${fmtMoney(totals.deposit)}\n` +
        cart.map((c) => `- ${c.qty}x ${c.name} (${c.tonesText} | ${c.dims})`).join('\n');
      navigator.clipboard?.writeText(txt);
      showToast('Cotizacion copiada al portapapeles');
    });
    const wq = $('#waQuoteBtn');
    if (wq) wq.addEventListener('click', () => window.open(buildCartWhatsAppURL(code), '_blank', 'noopener'));
    const qtp = $('#quoteToPayBtn');
    if (qtp) qtp.addEventListener('click', () => switchCartTab('checkout'));
  }

  $('#ckPvSimBtn').addEventListener('click', () => {
    ckPreviewMode = 'sim';
    $('#ckPvSimBtn').classList.add('is-active');
    $('#ckPvRealBtn').classList.remove('is-active');
    updateCheckoutVisualStage(getCartTotals());
  });
  $('#ckPvRealBtn').addEventListener('click', () => {
    ckPreviewMode = 'real';
    $('#ckPvRealBtn').classList.add('is-active');
    $('#ckPvSimBtn').classList.remove('is-active');
    updateCheckoutVisualStage(getCartTotals());
  });

  $('#cartList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qact]');
    if (btn) {
      const idx = Number(btn.dataset.idx);
      const act = btn.dataset.qact;
      if (act === 'inc') cart[idx].qty += 1;
      if (act === 'dec') {
        if (cart[idx].qty > 1) cart[idx].qty -= 1;
        else cart.splice(idx, 1);
      }
      if (act === 'del') cart.splice(idx, 1);
      saveCart();
      renderCart();
      return;
    }
    const card = e.target.closest('[data-cfocus]');
    if (card) {
      focusedCartIdx = Number(card.dataset.cfocus);
      renderCart();
    }
  });

  function applyPromoCode(raw) {
    const val = (raw || '').trim().toUpperCase();
    if (val === 'PETBED10' || val === 'PRIMERCOMPRA') {
      discountRate = 0.10;
      promoCodeApplied = val;
      showToast(`¡Descuento ${val} (10%) aplicado!`);
    } else if (!val) {
      discountRate = 0;
      promoCodeApplied = '';
    } else {
      showToast('Codigo no valido. Prueba PETBED10 o PRIMERCOMPRA');
      return;
    }
    renderCart();
  }

  $('#applyPromoBtn').addEventListener('click', () => applyPromoCode($('#promoInput').value));

  $$('.pq-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $('#promoInput').value = chip.dataset.code;
      applyPromoCode(chip.dataset.code);
    });
  });

  const cartZoneSel = $('#cartZoneSelect');
  if (cartZoneSel) {
    cartZoneSel.addEventListener('change', (e) => {
      shippingZoneId = e.target.value;
      renderCart();
    });
  }

  $('#quickCities').addEventListener('click', (e) => {
    const b = e.target.closest('[data-city]');
    if (!b) return;
    $('#ckCity').value = b.dataset.city;
    if ((DATA.SHIPPING_ZONES || []).some((z) => z.id === b.dataset.city)) {
      shippingZoneId = b.dataset.city;
      renderCart();
    }
  });

  $('#gwCard').addEventListener('input', (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
    const grouped = digits.replace(/(.{4})/g, '$1 ').trim();
    e.target.value = grouped;
    $('#gcpNumDisplay').textContent = grouped || '•••• •••• •••• ••••';
  });
  $('#gwHolder').addEventListener('input', (e) => {
    $('#gcpHolderDisplay').textContent = e.target.value.trim().toUpperCase() || 'TITULAR DE TARJETA';
  });
  $('#gwExp').addEventListener('input', (e) => {
    $('#gcpExpDisplay').textContent = e.target.value.split('·')[0].trim() || 'MM/AA';
  });

  $$('.gw-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('.gw-chip').forEach((c) => c.classList.remove('is-sel'));
      chip.classList.add('is-sel');
      const gw = chip.dataset.gw;
      $('#gwCardPreview').hidden = gw !== 'card';
      if (gw === 'pse') $('#gwType').value = 'PSE Bancolombia';
      else if (gw === 'wompi') $('#gwType').value = 'Wompi / Mercado Pago';
      else $('#gwType').value = 'Tarjeta 1 Cuota';
    });
  });

  $('#payMethods').addEventListener('change', (e) => {
    const radio = e.target.closest('input[name="payMethod"]');
    if (!radio) return;
    $$('.pm-opt').forEach((l) => l.classList.toggle('is-active', l.querySelector('input').checked));
    $('#payPanelPasarela').hidden = radio.value !== 'pasarela';
    $('#payPanelTransfer').hidden = radio.value !== 'transferencia';
    $('#payPanelOtros').hidden = radio.value !== 'otros';
  });

  $('#trFile').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (f) showToast(`Comprobante adjuntado: ${f.name}`);
  });

  $('#bankCardsList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    navigator.clipboard?.writeText(btn.dataset.copy);
    showToast(`Copiado: ${btn.dataset.copy}`);
  });

  $('#checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (cart.length === 0) addCurrentToCart();

    const confirmBtn = $('#confirmOrderBtn');
    const origLabel = confirmBtn.innerHTML;
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Verificando anticipo del 50%...';

    setTimeout(() => {
      confirmBtn.disabled = false;
      confirmBtn.innerHTML = origLabel;

      const totals = getCartTotals();
      const method = $('input[name="payMethod"]:checked').value;
      const methodLabel = method === 'pasarela'
        ? `Pasarela Online (${$('#gwType').selectedOptions[0].text})`
        : method === 'transferencia'
          ? `Transferencia / Billetera (${$('#trRef').value || 'Comprobante adjunto'})`
          : `Acordar con Asesor (${$('#otherOption').value})`;

      const orderId = `PB-ORD-${Math.floor(10000 + Math.random() * 89999)}`;
      const clientName = $('#ckName').value;
      const clientCity = $('#ckCity').value;
      const waText = encodeURIComponent(
        `¡Hola PetBed! Acabo de confirmar mi pedido *${orderId}*.\n` +
        `Cliente: ${clientName} (${clientCity})\n` +
        `Total: ${fmtMoney(totals.total)} ${currency}${promoCodeApplied ? ` (Promo ${promoCodeApplied})` : ''}\n` +
        `Anticipo 50% registrado: *${fmtMoney(totals.deposit)} ${currency}*\n` +
        `Metodo: ${methodLabel}\n` +
        `Productos:\n` +
        cart.map((c) => `- ${c.qty}x ${c.name} (${c.tonesText} | ${c.dims})`).join('\n')
      );

      saveTicket({
        id: orderId,
        type: 'Pedido 50%',
        client: clientName,
        city: clientCity,
        modelName: cart.map((c) => `${c.qty}x ${c.name}`).join(' · '),
        totalText: `${fmtMoney(totals.total)} ${currency} (50%: ${fmtMoney(totals.deposit)})`,
        stepIndex: 0,
        eta: `Fabricacion: ${DATA.BRAND.leadTime}`,
        updated: 'Ahora · Anticipo 50% registrado correctamente'
      });

      $('#checkoutFormWrap').hidden = true;
      const succ = $('#orderSuccess');
      succ.hidden = false;
      succ.innerHTML = `
        <div class="os-check">✓</div>
        <span class="badge-pill">Pedido Confirmado · Anticipo 50% Registrado</span>
        <h2 style="font-size:24px;font-weight:900;">¡Gracias ${clientName}! Orden #${orderId}</h2>
        <p style="max-width:520px;color:var(--muted);font-size:14px;line-height:1.55;">
          Registramos tu anticipo del <strong style="color:var(--ink)">50% (${fmtMoney(totals.deposit)} ${currency})</strong> mediante <strong style="color:var(--ink)">${methodLabel}</strong>.
          El saldo restante de <strong style="color:var(--ink)">${fmtMoney(totals.balance)} ${currency}</strong> lo pagas al recibir (${DATA.BRAND.leadTime}).
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
          <a class="btn-wa" href="https://wa.me/${DATA.BRAND.whatsappNumber}?text=${waText}" target="_blank" rel="noopener">Confirmar por WhatsApp con Taller</a>
          <button type="button" class="btn-glass" id="trackNewOrdBtn">Rastrear #${orderId}</button>
          <button type="button" class="btn-solid" id="newOrderResetBtn">Volver al Escaparate 3D</button>
        </div>
      `;

      cart = [];
      discountRate = 0;
      promoCodeApplied = '';
      saveCart();

      $('#trackNewOrdBtn').addEventListener('click', () => {
        $('#checkoutFormWrap').hidden = false;
        succ.hidden = true;
        selectedTrackCode = orderId;
        switchView('requests', { rtab: 'track' });
      });
      $('#newOrderResetBtn').addEventListener('click', () => {
        $('#checkoutFormWrap').hidden = false;
        succ.hidden = true;
        switchView('stage');
      });
    }, reducedMotion ? 100 : 750);
  });

  // ==========================================================================
  // VISTA 4B: SOLICITUDES A MEDIDA, RASTREO DE PEDIDOS & FAQ
  // ==========================================================================
  let selectedReqType = 'Proyecto Esquinero / Piso-Techo';
  let selectedReqTones = ['crema', 'capuchino', 'cafe'];
  let selectedTrackCode = (DATA.SAMPLE_ORDERS && DATA.SAMPLE_ORDERS[0].id) || 'PB-ORD-10482';

  function switchRequestTab(tab) {
    activeReqTab = tab;
    $$('.rn-tab').forEach((b) => b.classList.toggle('is-active', b.dataset.rtab === tab));
    $('#reqPanelNew').hidden = tab !== 'new';
    $('#reqPanelTrack').hidden = tab !== 'track';
    $('#reqPanelFaq').hidden = tab !== 'faq';
    renderRequestsView();
  }

  $$('.rn-tab').forEach((btn) => btn.addEventListener('click', () => switchRequestTab(btn.dataset.rtab)));

  function renderRequestsView() {
    const tonesWrap = $('#reqTonesPicker');
    if (tonesWrap) {
      tonesWrap.innerHTML = DATA.PALETTE.slice(0, 12).map((c) => {
        const isSel = selectedReqTones.includes(c.id);
        return `
          <button type="button" class="req-tone-pill ${isSel ? 'is-sel' : ''}" data-rtone="${c.id}">
            <i style="background:${c.hex}"></i>
            <span>${c.name}</span>
          </button>
        `;
      }).join('');
    }

    const histEl = $('#reqSavedHistory');
    if (histEl) {
      histEl.innerHTML = savedTickets.slice(0, 4).map((t) => `
        <div class="req-history-item">
          <div>
            <strong>#${t.id}</strong> · <small style="color:var(--muted)">${t.type}</small><br>
            <small>${t.modelName}</small>
          </div>
          <button type="button" class="copy-mini" data-gototrack="${t.id}">Ver estado</button>
        </div>
      `).join('');
    }

    const pillsWrap = $('#trackQuickPills');
    if (pillsWrap) {
      pillsWrap.innerHTML = '<span>Codigos recientes:</span>' + savedTickets.slice(0, 5).map((t) => `
        <button type="button" class="tq-pill" data-tcode="${t.id}">#${t.id}</button>
      `).join('');
    }

    renderTrackingResult(selectedTrackCode);
    renderFaqAccordion();
  }

  function renderTrackingResult(rawCode) {
    const clean = (rawCode || '').trim().toUpperCase().replace(/^#/, '');
    const inp = $('#trackCodeInput');
    if (inp && clean) inp.value = clean;
    const found = savedTickets.find((t) => t.id.toUpperCase() === clean) || savedTickets[0];
    const box = $('#trackResultCard');
    if (!box || !found) return;

    const stages = [
      { title: '1. Anticipo / Ticket', sub: 'Confirmado en sistema' },
      { title: '2. Plano & Madera', sub: 'Corte MDF / Estructura' },
      { title: '3. Tapizado 2-3 Tonos', sub: 'Costura y cabuya' },
      { title: '4. Control Calidad', sub: 'Fotos y video taller' },
      { title: '5. Despacho Nacional', sub: 'Guia y entrega final' }
    ];

    const stepIdx = typeof found.stepIndex === 'number' ? found.stepIndex : 1;
    const stepsHtml = stages.map((st, idx) => `
      <div class="track-step ${idx < stepIdx ? 'is-done' : idx === stepIdx ? 'is-curr' : ''}">
        <strong>${st.title}</strong>
        <small>${idx < stepIdx ? '✓ Completado' : idx === stepIdx ? '● En curso ahora' : st.sub}</small>
      </div>
    `).join('');

    const waQuery = encodeURIComponent(`¡Hola PetBed! Quiero consultar el estado de mi codigo #${found.id} (${found.modelName}).`);
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
        <div>
          <span class="badge-pill">${found.type} · #${found.id}</span>
          <h3 style="margin-top:6px;font-size:19px;">${found.modelName}</h3>
          <small style="color:var(--muted);">Cliente: ${found.client} · Ciudad: ${found.city} · ${found.totalText}</small>
        </div>
        <a class="btn-wa" href="https://wa.me/${DATA.BRAND.whatsappNumber}?text=${waQuery}" target="_blank" rel="noopener">Consultar por WhatsApp</a>
      </div>
      <div class="track-steps">${stepsHtml}</div>
      <div class="pet-rec-tip" style="margin-top:4px;">
        <strong>Ultimo reporte:</strong> ${found.updated} · <em>${found.eta}</em>
      </div>
    `;
  }

  function renderFaqAccordion() {
    const list = $('#faqAccordionList');
    if (!list || !DATA.FAQS) return;
    list.innerHTML = DATA.FAQS.map((item, idx) => `
      <div class="faq-item glass-pane">
        <button type="button" class="faq-q" data-faqidx="${idx}" aria-expanded="${idx === 0 ? 'true' : 'false'}">
          <span>${item.q}</span>
          <span>${idx === 0 ? '−' : '+'}</span>
        </button>
        <div class="faq-a" ${idx === 0 ? '' : 'hidden'}>${item.a}</div>
      </div>
    `).join('');
  }

  $('#reqTypePills').addEventListener('click', (e) => {
    const btn = e.target.closest('.req-tbtn');
    if (!btn) return;
    $$('.req-tbtn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    selectedReqType = btn.dataset.rtype;
  });

  $('#reqTonesPicker').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rtone]');
    if (!btn) return;
    const tid = btn.dataset.rtone;
    if (selectedReqTones.includes(tid)) {
      if (selectedReqTones.length > 1) selectedReqTones = selectedReqTones.filter((t) => t !== tid);
    } else {
      if (selectedReqTones.length >= 3) selectedReqTones.shift();
      selectedReqTones.push(tid);
    }
    renderRequestsView();
  });

  $('#rqPhotoInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    const prev = $('#rqPhotoPreview');
    if (!file || !prev) return;
    const reader = new FileReader();
    reader.onload = () => {
      prev.innerHTML = `<img src="${reader.result}" alt="Foto de espacio"><span style="margin-left:8px;font-size:11px;font-weight:700;">${file.name}</span>`;
    };
    reader.readAsDataURL(file);
  });

  $('#requestProjectForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const solId = `PB-SOL-${Math.floor(1000 + Math.random() * 8999)}`;
    const name = $('#rqName').value.trim();
    const city = $('#rqCity').value.trim();
    const dims = $('#rqDims').value.trim() || 'Por definir con asesor';
    const pets = $('#rqPets').value.trim() || 'Mascota PetBed';
    const tonesStr = getTonesSummaryText(selectedReqTones, selectedReqTones.length);

    saveTicket({
      id: solId,
      type: selectedReqType,
      client: name,
      city,
      modelName: `${selectedReqType} · ${tonesStr}`,
      totalText: $('#rqBudget').value,
      stepIndex: 0,
      eta: 'Revision tecnica en menos de 2 horas',
      updated: `Recibida (${dims} · ${pets})`
    });
    selectedTrackCode = solId;

    const waMsg = encodeURIComponent(
      `¡Hola PetBed! Radique mi solicitud *#${solId}*:\n` +
      `• Tipo: ${selectedReqType}\n• Nombre: ${name} (${city})\n` +
      `• Medidas: ${dims}\n• Mascotas: ${pets}\n` +
      `• Tonos: ${tonesStr}\n• Detalles: ${$('#rqDetails').value.trim()}`
    );

    const card = $('#reqLatestResult');
    if (card) {
      card.innerHTML = `
        <span class="badge-pill" style="background:#dcfce7;color:#15803d;">✓ Solicitud Radicada</span>
        <h3>Ticket #${solId}</h3>
        <p style="font-size:13px;color:var(--muted);">Guardamos tu solicitud de <strong>${selectedReqType}</strong> (${tonesStr}).</p>
        <a class="btn-wa btn-full" href="https://wa.me/${DATA.BRAND.whatsappNumber}?text=${waMsg}" target="_blank" rel="noopener">Enviar Foto / Plano por WhatsApp</a>
        <button type="button" class="btn-solid btn-full" id="goTrackCreatedSolBtn">Rastrear #${solId}</button>
        <div class="req-mini-list" id="reqSavedHistory"></div>
      `;
      const trBtn = $('#goTrackCreatedSolBtn');
      if (trBtn) trBtn.addEventListener('click', () => switchRequestTab('track'));
    }

    e.target.reset();
    showToast(`Solicitud #${solId} radicada correctamente`);
    renderRequestsView();
  });

  $('#viewRequests').addEventListener('click', (e) => {
    const goTrack = e.target.closest('[data-gototrack]');
    if (goTrack) {
      selectedTrackCode = goTrack.dataset.gototrack;
      switchRequestTab('track');
      return;
    }
    const qPill = e.target.closest('[data-tcode]');
    if (qPill) {
      selectedTrackCode = qPill.dataset.tcode;
      renderTrackingResult(selectedTrackCode);
      return;
    }
    const faqBtn = e.target.closest('[data-faqidx]');
    if (faqBtn) {
      const box = faqBtn.nextElementSibling;
      const open = box.hidden;
      box.hidden = !open;
      faqBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      faqBtn.lastElementChild.textContent = open ? '−' : '+';
    }
  });

  $('#trackSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    selectedTrackCode = $('#trackCodeInput').value;
    renderTrackingResult(selectedTrackCode);
  });

  // ==========================================================================
  // VISTA 5: BLOG & GUIAS PETBED (Independiente + Lector Inline)
  // ==========================================================================
  function renderBlogView() {
    const feedWrap = $('#blogFeedWrap');
    const readerWrap = $('#blogReaderWrap');
    if (!DATA.BLOG_POSTS) return;

    if (activeBlogPostId) {
      const post = DATA.BLOG_POSTS.find((p) => p.id === activeBlogPostId);
      if (post) {
        feedWrap.hidden = true;
        readerWrap.hidden = false;
        const m = post.recommendedBuild ? getModel(post.recommendedBuild.modelId) : DATA.MODELS[0];
        readerWrap.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn-glass" id="blogBackToListBtn">← Volver al Blog</button>
            <span class="badge-pill">${post.category} · ${post.readTime}</span>
          </div>
          <div class="br-hero">
            <div>
              <h2 style="font-size:clamp(22px,2.5vw,30px);font-weight:900;line-height:1.15;">${post.title}</h2>
              <p style="margin-top:10px;color:var(--muted);font-size:14.5px;line-height:1.6;">${post.excerpt}</p>
            </div>
            <img src="${post.coverPhoto}" alt="${post.title}">
          </div>
          <ul class="br-highlights">
            <strong style="font-size:12.5px;color:#a64b1e;text-transform:uppercase;">Puntos Clave de Taller</strong>
            ${post.highlights.map((h) => `<li>${h}</li>`).join('')}
          </ul>
          ${post.sections.map((s) => `
            <div class="br-section">
              <h3>${s.heading}</h3>
              <p>${s.text}</p>
            </div>
          `).join('')}
          <div class="br-gallery">
            ${post.galleryPhotos.map((ph) => `<img src="${toThumb(ph)}" alt="${post.title}">`).join('')}
          </div>
          <div class="br-cta-box">
            <div>
              <strong>¿Quieres aplicar esta guia ahora?</strong>
              <p style="font-size:12.5px;color:var(--muted);margin-top:3px;">Modelo recomendado: ${m.name} con paleta sugerida del articulo.</p>
            </div>
            <button type="button" class="btn-solid" id="blogApplyBuildBtn">Personalizar ${m.name} en 3D →</button>
          </div>
        `;
        return;
      }
    }

    feedWrap.hidden = false;
    readerWrap.hidden = true;
    const q = blogSearchQuery.trim().toLowerCase();
    const filtered = DATA.BLOG_POSTS.filter((p) => {
      if (activeBlogCat !== 'all' && p.category !== activeBlogCat) return false;
      if (!q) return true;
      return p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    });

    const featured = filtered[0];
    const featWrap = $('#blogFeaturedCard');
    if (featured) {
      featWrap.innerHTML = `
        <article class="bf-card glass-pane" data-openpost="${featured.id}">
          <div class="bf-img"><img src="${featured.coverPhoto}" alt="${featured.title}"></div>
          <div class="bf-body">
            <span class="badge-pill">✦ Destacado · ${featured.category}</span>
            <h2>${featured.title}</h2>
            <p>${featured.excerpt}</p>
            <div style="display:flex;align-items:center;gap:12px;margin-top:6px;">
              <button type="button" class="btn-solid" data-openpost="${featured.id}">Leer Guia Completa →</button>
              <small style="color:var(--muted);font-weight:700;">${featured.readTime}</small>
            </div>
          </div>
        </article>
      `;
    } else {
      featWrap.innerHTML = '<div class="glass-pane" style="padding:28px;text-align:center;">No hay articulos que coincidan con tu busqueda.</div>';
    }

    const rest = filtered.slice(1);
    $('#blogGrid').innerHTML = rest.map((post) => `
      <article class="blog-card glass-pane" data-openpost="${post.id}">
        <div class="bc-thumb"><img src="${toThumb(post.coverPhoto)}" alt="${post.title}"></div>
        <div class="bc-body">
          <div class="bc-meta"><span>${post.category}</span><span>${post.readTime}</span></div>
          <h3>${post.title}</h3>
          <p>${post.excerpt}</p>
          <div class="bc-foot">
            <button type="button" class="btn-glass" style="width:100%;" data-openpost="${post.id}">Leer Articulo →</button>
          </div>
        </div>
      </article>
    `).join('');
  }

  $('#blogSearchInput').addEventListener('input', (e) => {
    blogSearchQuery = e.target.value;
    activeBlogPostId = null;
    renderBlogView();
  });

  $('#blogCategoryPills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bcat]');
    if (!btn) return;
    $$('#blogCategoryPills .gf-btn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    activeBlogCat = btn.dataset.bcat;
    activeBlogPostId = null;
    renderBlogView();
  });

  $('#viewBlog').addEventListener('click', (e) => {
    const backBtn = e.target.closest('#blogBackToListBtn');
    if (backBtn) {
      activeBlogPostId = null;
      renderBlogView();
      return;
    }
    const ctaBtn = e.target.closest('#blogApplyBuildBtn');
    if (ctaBtn && activeBlogPostId) {
      const post = DATA.BLOG_POSTS.find((p) => p.id === activeBlogPostId);
      if (post && post.recommendedBuild) {
        applyBuildPayload(post.recommendedBuild, 'Diseno recomendado cargado desde el Blog');
      }
      return;
    }
    const openEl = e.target.closest('[data-openpost]');
    if (openEl) {
      activeBlogPostId = openEl.dataset.openpost;
      renderBlogView();
      $('#viewBlog').scrollTop = 0;
    }
  });

  // ==========================================================================
  // VISTA 6: CONTACTANOS RENOVADO & BOTON FLOTANTE WHATSAPP
  // ==========================================================================
  function renderContactView() {
    const m = getModel(currentBuild.modelId);
    const p = calculateBuildPricing(currentBuild);
    $('#contactDesignVis').innerHTML = SIM.renderSVG({
      model: m,
      tones: currentBuild.tones,
      tonesCount: currentBuild.tonesCount,
      dims: currentBuild.dims,
      extras: currentBuild.extras,
      petName: currentBuild.petName,
      showCatScale: false
    });
    $('#cdpName').textContent = m.name;
    $('#cdpSpecs').textContent = `${currentBuild.dims.height}×${currentBuild.dims.width}×${currentBuild.dims.depth} cm · ${getTonesSummaryText(currentBuild.tones, currentBuild.tonesCount)}`;
    $('#cdpPrice').textContent = `Total ${fmtMoney(p.total)} · 50%: ${fmtMoney(p.deposit50)}`;

    const zonesWrap = $('#contactCoveragePills');
    if (zonesWrap && DATA.SHIPPING_ZONES) {
      zonesWrap.innerHTML = DATA.SHIPPING_ZONES.map((z) => `<span class="zone-chip">🚚 ${z.label} (${z.days})</span>`).join('');
    }
    updateWhatsAppLinks();
  }

  function buildWhatsAppURL() {
    const m = getModel(currentBuild.modelId);
    const p = calculateBuildPricing(currentBuild);
    const tx = DATA.TEXTILES.find((t) => t.id === currentBuild.textileId);
    const msg =
      `¡Hola PetBed! Quiero cotizar / pedir este diseno a medida:\n` +
      `• Modelo: *${m.name}*\n` +
      `• Tonalidades (${currentBuild.tonesCount}): *${getTonesSummaryText(currentBuild.tones, currentBuild.tonesCount)}*\n` +
      `• Medidas: *${currentBuild.dims.height} × ${currentBuild.dims.width} × ${currentBuild.dims.depth} cm* (${currentBuild.dims.levels || 1} niveles)\n` +
      `• Tela: ${tx ? tx.short : 'Waffle'}\n` +
      (currentBuild.extras.includes('placa') ? `• Placa nombre: ${currentBuild.petName || 'A definir'}\n` : '') +
      `• Total estimado: ${fmtMoney(p.total)} ${currency}\n` +
      `• Anticipo 50%: *${fmtMoney(p.deposit50)} ${currency}*`;
    return `https://wa.me/${DATA.BRAND.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  }

  function buildCartWhatsAppURL(quoteCode) {
    const { total, deposit } = getCartTotals();
    const lines = cart.map((c) => `• ${c.qty}× ${c.name} | ${c.tonesText} | ${c.dims} -> ${fmtMoney(c.unitPrice * c.qty)}`);
    const msg =
      `¡Hola PetBed! Adjunto mi cotizacion *${quoteCode}*:\n` +
      lines.join('\n') +
      `\n\n• Total: ${fmtMoney(total)} ${currency}\n• Anticipo 50%: *${fmtMoney(deposit)} ${currency}*`;
    return `https://wa.me/${DATA.BRAND.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  }

  function updateWhatsAppLinks() {
    const url = buildWhatsAppURL();
    const waBtn = $('#waDirectBtn');
    const waCh = $('#waChannelCard');
    const waFab = $('#waFabBtn');
    if (waBtn) waBtn.href = url;
    if (waCh) waCh.href = url;
    if (waFab) waFab.href = url;
  }

  const copyEmailCard = $('#copyEmailCard');
  if (copyEmailCard) {
    copyEmailCard.addEventListener('click', () => {
      navigator.clipboard?.writeText(DATA.BRAND.email);
      showToast(`Correo copiado: ${DATA.BRAND.email}`);
    });
  }

  $('#copyConfigBtn').addEventListener('click', () => {
    const m = getModel(currentBuild.modelId);
    const p = calculateBuildPricing(currentBuild);
    const txt = `PetBed A Medida: ${m.name} | Tonos: ${getTonesSummaryText(currentBuild.tones, currentBuild.tonesCount)} | Medidas: ${currentBuild.dims.height}x${currentBuild.dims.width}x${currentBuild.dims.depth} cm | Total: ${fmtMoney(p.total)} (50%: ${fmtMoney(p.deposit50)})`;
    navigator.clipboard?.writeText(txt);
    showToast('Especificaciones copiadas al portapapeles');
  });

  $('#specialQuoteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('¡Consulta enviada! Camila de PetBed te respondera en minutos.');
    e.target.reset();
  });

  function pushChat(text, isUser = false) {
    const box = $('#chatMessages');
    const div = document.createElement('div');
    div.className = `msg ${isUser ? 'msg-user' : 'msg-bot'}`;
    div.innerHTML = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function replyChat(q) {
    const low = q.toLowerCase();
    let ans = '¡Con gusto! Fabricamos exactamente a la medida que necesites en 1, 2 o 3 tonalidades. Puedes enviarnos tu diseno directo por WhatsApp o radicar una Solicitud con foto.';
    if (low.includes('50%') || low.includes('pago') || low.includes('anticipo')) {
      ans = 'Para iniciar fabricacion abonas el <strong>50% de anticipo</strong> por pasarela (tarjeta/PSE), transferencia (Bancolombia, Nequi, Daviplata, Bre-B) u otros medios. El <strong>50% restante</strong> lo pagas cuando tu PetBed este listo o contra entrega.';
    } else if (low.includes('tarda') || low.includes('tiempo') || low.includes('entrega')) {
      ans = `El tiempo de fabricacion artesanal es de <strong>${DATA.BRAND.leadTime}</strong>. Antes de despachar te enviamos fotos reales de tu gimnasio o cama terminada.`;
    } else if (low.includes('tela') || low.includes('+6kg') || low.includes('pesado') || low.includes('waffle')) {
      ans = 'Para gatos grandes (+6kg) o varios gatos sugerimos <strong>postes XXL de 12 cm</strong> en cabuya y tela <strong>Terciopelo Antifluido Pro</strong> o <strong>Waffle Termico</strong> de alta densidad. Puedes probar el Asistente Recomendador en "A Medida".';
    } else if (low.includes('diseno') || low.includes('configuracion') || low.includes('actual')) {
      const m = getModel(currentBuild.modelId);
      const p = calculateBuildPricing(currentBuild);
      ans = `Recibi tu configuracion: <strong>${m.name}</strong> en <strong>${getTonesSummaryText(currentBuild.tones, currentBuild.tonesCount)}</strong> (${currentBuild.dims.height}×${currentBuild.dims.width} cm). Total: <strong>${fmtMoney(p.total)}</strong> · Anticipo 50%: <strong>${fmtMoney(p.deposit50)}</strong>. ¡Haz clic en <em>Abrir WhatsApp</em> para enviarla directo al taller!`;
    }
    setTimeout(() => pushChat(ans, false), 320);
  }

  $('#chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('#chatInput');
    const q = inp.value.trim();
    if (!q) return;
    pushChat(q, true);
    inp.value = '';
    replyChat(q);
  });

  $$('.cq-chip').forEach((ch) => {
    ch.addEventListener('click', () => {
      const q = ch.dataset.q;
      pushChat(q, true);
      replyChat(q);
    });
  });

  // ---------- Preloader Espacial Mejorado ----------
  function runLoader() {
    const loader = $('#loader');
    const bar = $('#loaderBar');
    const pctEl = $('#loaderPct');
    const statusEl = $('#loaderStatus');

    const preloadUrls = [
      'assets/room-bg.jpg',
      'assets/hero-compacto.png',
      'assets/hero-torre.png',
      'assets/hero-cat-199.png',
      ...arcCardsData.slice(0, 6).map((e) => toThumb(e.model.presets[e.presetIdx].photo))
    ];

    let done = 0;
    let finished = false;
    const total = preloadUrls.length;
    const startTime = performance.now();
    const minShowMs = reducedMotion ? 0 : 880;

    function finishLoader() {
      if (finished) return;
      finished = true;
      bar.style.width = '100%';
      pctEl.textContent = '100%';
      statusEl.textContent = '¡Estudio espacial listo!';

      const remaining = Math.max(0, minShowMs - (performance.now() - startTime));
      setTimeout(() => {
        loader.classList.add('is-done');
        document.body.classList.remove('is-loading');
        introStarted = true;
        startLoops();
        setTimeout(() => { loader.hidden = true; }, 600);
      }, remaining + (reducedMotion ? 20 : 180));
    }

    function step(label) {
      done += 1;
      const pct = Math.min(98, Math.round((done / total) * 100));
      bar.style.width = `${pct}%`;
      pctEl.textContent = `${pct}%`;
      if (label) statusEl.textContent = label;
      if (done >= total) finishLoader();
    }

    preloadUrls.forEach((src, i) => {
      const img = new Image();
      img.onload = () => {
        if (img.decode) {
          img.decode().catch(() => {}).finally(() => {
            const msg = i < 2 ? 'Construyendo escena 3D...' : i < 5 ? 'Cargando texturas y 17 tonalidades...' : 'Calibrando medidas a medida...';
            step(msg);
          });
        } else {
          step();
        }
      };
      img.onerror = () => step();
      img.src = src;
    });

    setTimeout(finishLoader, 1800);
  }

  // ---------- Inicializacion ----------
  buildArcDataset('all');
  renderArcCards();
  updateTabPill();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateTabPill);
  }
  renderCartBadge();
  syncFromArcIndex(0, true);
  updateWhatsAppLinks();
  runLoader();
})();
