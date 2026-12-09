/* =========================================================
   TruthNOW — Phase 1 app logic
   Everything runs locally in the browser. Evidence is demo data.
   ========================================================= */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const TN = window.TN;
  const CATEGORIES = TN.CATEGORIES;
  const VERDICTS = TN.VERDICTS;
  const VIEWS = ['analyze', 'heatmap', 'history', 'how'];
  const HISTORY_KEY = 'truthnow.history.v1';
  const MAX_FILE = 8 * 1024 * 1024;
  const RING = 320.44; // 2 * PI * 51

  const ICONS = {
    lens: 'search', search: 'search', map: 'map', maps: 'map',
    db: 'database', database: 'database', brain: 'brain', detector: 'brain',
    capture: 'scan', factcheck: 'database', xai: 'shield',
    scan: 'scan', danger: 'alert', ok: 'check-circle', warn: 'info',
  };

  const state = {
    view: 'analyze',
    mode: 'text',
    imageUrl: null,
    imageIsSample: false,
    imageName: '',
    analyzing: false,
    runToken: 0,
    mapFilter: 'all',
    map: null,
    mapHeat: null,
    mapMarkersLayer: null,
    mapMarkers: {},
    mapFitted: false,
    result: null,
  };

  let toastTimer = null;

  /* ---------------- helpers ---------------- */
  const esc = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const svgIcon = (name, cls = '') => {
    const key = ICONS[name] || name || 'info';
    return `<svg class="ico ${cls}" aria-hidden="true"><use href="#i-${key}"></use></svg>`;
  };

  const clone = (obj) => JSON.parse(JSON.stringify(obj));
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const uid = () => (window.crypto && crypto.randomUUID
    ? crypto.randomUUID()
    : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));

  const pad = (n) => String(n).padStart(2, '0');
  const fmtTime = (date = new Date()) => `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

  function fmtDateTime(iso) {
    try {
      return new Intl.DateTimeFormat('th-TH', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  }

  function fmtBytes(bytes) {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  const verdictTone = (key) => (VERDICTS[key] || VERDICTS.unverified).tone;
  const verdictLabel = (key) => (VERDICTS[key] || VERDICTS.unverified).label;
  const toneIcon = (tone) => (tone === 'danger' ? 'alert' : tone === 'ok' ? 'check-circle' : 'info');
  const toneColor = (tone) => (tone === 'danger' ? '#ff5b6c' : tone === 'ok' ? '#3ae2a4' : '#ffb648');

  function toast(message, type = 'success') {
    const el = $('#toast');
    if (!el) return;
    $('#toast-msg').textContent = message;
    el.classList.toggle('is-error', type === 'error');
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 3600);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.top = '-999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { /* noop */ }
      ta.remove();
      return ok;
    }
  }

  function showError(message) {
    const el = $('#input-error');
    if (!el) return;
    el.innerHTML = `${svgIcon('danger')}<span>${esc(message)}</span>`;
    el.hidden = false;
  }

  function clearError() {
    const el = $('#input-error');
    if (el) el.hidden = true;
  }

  function renderSamples() {
    const grid = $('#sample-grid');
    if (!grid) return;
    grid.innerHTML = TN.CASES.map((c) => `
      <button class="sample-card" type="button" data-case-id="${esc(c.id)}">
        <span class="sample-top">
          <span class="sample-cat">${esc(CATEGORIES[c.category] || 'ทั่วไป')}</span>
          <span class="sample-arrow">${svgIcon('arrow-right')}</span>
        </span>
        <span class="sample-title">${esc(c.sampleTitle)}</span>
        <span class="sample-snippet">${esc(c.snippet)}</span>
        <span class="sample-tags">${(c.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</span>
      </button>
    `).join('');
  }

  function renderSideAlerts() {
    const list = $('#side-alerts');
    if (!list) return;
    list.innerHTML = TN.ALERTS.slice(0, 4).map((a) => `
      <li>
        <button class="side-alert tone-${verdictTone(a.verdict)}" type="button" data-alert-id="${esc(a.id)}">
          <span class="v-dot"></span>
          <span>
            <span class="v-title">${esc(a.title)}</span>
            <span class="v-meta">${esc(a.province)} · ${esc(verdictLabel(a.verdict))} ${a.confidence}%</span>
          </span>
          <span class="v-time">${esc(a.time)}</span>
        </button>
      </li>
    `).join('');
  }

  function renderToolStatus() {
    const list = $('#tool-status');
    if (!list) return;
    list.innerHTML = TN.TOOLS.map((t) => `
      <li>
        <span class="tool-ico">${svgIcon(t.icon)}</span>
        <span>
          <strong>${esc(t.label)}</strong>
          <small>${esc(t.name)}</small>
        </span>
        <span class="tool-lat">${esc(t.latency)}</span>
      </li>
    `).join('');
  }

  function renderHowTools() {
    const grid = $('#how-tools');
    if (!grid) return;
    grid.innerHTML = TN.TOOLS.map((t) => `
      <article class="tool-card">
        <div class="tool-card-top">
          <span class="tool-card-icon">${svgIcon(t.icon)}</span>
          <span class="tool-latency">${esc(t.latency)} · READY</span>
        </div>
        <h3>${esc(t.label)}</h3>
        <p class="tool-name">${esc(t.name)}</p>
        <p>${esc(t.desc)}</p>
      </article>
    `).join('');
  }

  function renderHowSift() {
    const flow = $('#sift-flow');
    if (!flow) return;
    flow.innerHTML = TN.SIFT.map((s) => `
      <article class="sift-step">
        <span class="sift-big" aria-hidden="true">${esc(s.key === 'Topic' ? '01' : s.key)}</span>
        <span class="sift-step-num">0${s.num.replace(/^0/, '')} · ${esc(s.key.toUpperCase())}</span>
        <h3>${esc(s.title)}</h3>
        <p class="sift-th">${esc(s.th)}</p>
        <p>${esc(s.desc)}</p>
      </article>
    `).join('');
  }

  function renderTopicBars() {
    const list = $('#topic-bars');
    if (!list) return;
    list.innerHTML = TN.CLUSTERS.map((c) => `
      <li>
        <div class="topic-top">
          <span class="topic-label">${esc(c.label)}</span>
          <span class="topic-value">${c.value}%</span>
        </div>
        <div class="topic-bar"><span data-value="${c.value}"></span></div>
        <span class="topic-count">${c.count} รายการ</span>
      </li>
    `).join('');
  }

  function curvePath(points) {
    if (!points.length) return '';
    let d = `M${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i += 1) {
      const p = points[i];
      const n = points[i + 1];
      const mx = (p[0] + n[0]) / 2;
      d += ` C${mx.toFixed(1)},${p[1].toFixed(1)} ${mx.toFixed(1)},${n[1].toFixed(1)} ${n[0].toFixed(1)},${n[1].toFixed(1)}`;
    }
    return d;
  }

  function renderTrendChart() {
    const wrap = $('#trend-chart');
    if (!wrap) return;
    const data = TN.TREND;
    const W = 300;
    const H = 88;
    const P = 7;
    const max = 105;
    const stepX = (W - P * 2) / (data.length - 1);
    const pts = data.map((v, i) => [P + i * stepX, H - P - (v / max) * (H - P * 2)]);
    const line = curvePath(pts);
    const area = `${line} L${(W - P).toFixed(1)},${H - P} L${P},${H - P} Z`;
    const dots = pts.map((p, i) => `
      <circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === pts.length - 1 ? 3 : 2}" fill="${i === pts.length - 1 ? '#41d7ff' : '#07111d'}" stroke="#41d7ff" stroke-width="1.4">
        <title>${data[i]} รายการ</title>
      </circle>`).join('');
    const grid = [0.25, 0.6, 0.95].map((p) => {
      const y = (H - P) - p * (H - P * 2);
      return `<line x1="${P}" y1="${y.toFixed(1)}" x2="${W - P}" y2="${y.toFixed(1)}" stroke="rgba(126,168,235,.09)" stroke-dasharray="2 5"/>`;
    }).join('');

    wrap.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="แนวโน้มการตรวจสอบ 7 วันล่าสุด">
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#41d7ff" stop-opacity=".22"/>
            <stop offset="1" stop-color="#41d7ff" stop-opacity="0"/>
          </linearGradient>
        </defs>
        ${grid}
        <path d="${area}" fill="url(#trendFill)"></path>
        <path class="trend-line" d="${line}" fill="none" stroke="#41d7ff" stroke-width="1.8" stroke-linecap="round" pathLength="1"></path>
        ${dots}
      </svg>
      <div class="trend-labels">${data.map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (data.length - 1 - i));
        return `<span>${d.toLocaleDateString('th-TH', { weekday: 'short' })}</span>`;
      }).join('')}</div>
    `;
  }

  function alertsForFilter(filter = state.mapFilter) {
    return filter === 'all' ? TN.ALERTS : TN.ALERTS.filter((a) => a.category === filter);
  }

  function renderAlertFeed(filter = state.mapFilter) {
    const feed = $('#alert-feed');
    if (!feed) return;
    const list = alertsForFilter(filter);
    feed.innerHTML = list.map((a) => `
      <button class="alert-item tone-${verdictTone(a.verdict)}" type="button" data-alert-id="${esc(a.id)}">
        <span class="v-dot"></span>
        <span>
          <span class="alert-title">${esc(a.title)}</span>
          <span class="alert-meta">
            <span>${esc(a.province)}</span>
            <span>·</span>
            <span class="verdict-mini">${esc(verdictLabel(a.verdict))}</span>
            <span>${a.confidence}%</span>
          </span>
        </span>
        <span class="alert-time">${esc(a.time)}</span>
      </button>
    `).join('') || '<p class="empty-feed">ไม่พบรายการในหมวดนี้</p>';
    const count = $('#feed-count');
    if (count) count.textContent = `${list.length} รายการ`;
  }

  function setMode(mode) {
    state.mode = mode;
    $$('.tab-btn').forEach((btn) => {
      const active = btn.dataset.tab === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    $('#panel-text').hidden = mode !== 'text';
    $('#panel-image').hidden = mode !== 'image';
    $('#mode-label').textContent = mode === 'text' ? 'TEXT' : 'IMAGE';
    clearError();
  }

  function updateCharCount() {
    const input = $('#claim-input');
    const count = $('#char-count');
    if (input && count) count.textContent = `${input.value.length} / 600`;
  }

  function resetToIdle() {
    state.runToken += 1;
    state.analyzing = false;
    const run = $('#analyze-run');
    const result = $('#analyze-result');
    const idle = $('#analyze-idle');
    if (run) run.hidden = true;
    if (result) { result.hidden = true; result.innerHTML = ''; }
    if (idle) idle.hidden = false;
    setHeadVisible(true);
    const btn = $('#btn-analyze');
    if (btn) btn.disabled = false;
    state.result = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setHeadVisible(visible) {
    const head = document.querySelector('#view-analyze .view-head');
    if (head) head.hidden = !visible;
  }

  function go(view) {
    const target = VIEWS.includes(view) ? view : 'analyze';
    if (window.location.hash === `#${target}`) {
      setView(target, false);
    } else {
      window.location.hash = target;
    }
  }

  function setView(view, scroll = true) {
    const target = VIEWS.includes(view) ? view : 'analyze';
    state.view = target;
    $$('.view').forEach((section) => {
      section.hidden = section.dataset.view !== target;
    });
    $$('.nav-btn').forEach((btn) => {
      const active = btn.dataset.view === target;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    if (target !== 'heatmap' && state.map && state.mapHeat) {
      state.map.removeLayer(state.mapHeat);
      state.mapHeat = null;
    }
    if (target === 'heatmap') {
      ensureMap();
      setTimeout(animateHeatVisuals, 120);
    }
    if (target === 'analyze') {
      const resultOpen = $('#analyze-result') && !$('#analyze-result').hidden;
      const runOpen = $('#analyze-run') && !$('#analyze-run').hidden;
      setHeadVisible(!resultOpen && !runOpen);
    }
    if (target === 'history') renderHistory();
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- image input ---------------- */
  function showPreview(url, meta, isSample) {
    const dz = $('#dropzone');
    const empty = $('#dropzone-empty');
    const preview = $('#image-preview');
    const img = $('#preview-img');
    if (!dz || !preview || !img) return;
    img.src = url;
    $('#preview-meta').textContent = meta;
    empty.hidden = true;
    preview.hidden = false;
    dz.classList.add('has-image');
    state.imageUrl = url;
    state.imageIsSample = Boolean(isSample);
    state.imageName = meta;
    clearError();
  }

  function clearImage() {
    const dz = $('#dropzone');
    const empty = $('#dropzone-empty');
    const preview = $('#image-preview');
    const img = $('#preview-img');
    const input = $('#file-input');
    if (preview) preview.hidden = true;
    if (empty) empty.hidden = false;
    if (dz) dz.classList.remove('has-image');
    if (img) img.removeAttribute('src');
    if (input) input.value = '';
    state.imageUrl = null;
    state.imageIsSample = false;
    state.imageName = '';
    clearError();
  }

  function handleImageFile(file) {
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) {
      showError('ไฟล์นี้ไม่ใช่ภาพ — รองรับ PNG, JPG หรือ WEBP');
      return;
    }
    if (file.size > MAX_FILE) {
      showError('ไฟล์ใหญ่เกิน 8 MB — กรุณาลดขนาดภาพแล้วลองใหม่');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      showPreview(String(reader.result), `${file.name} · ${fmtBytes(file.size)}`, false);
      toast('เพิ่มภาพแล้ว — กด “ตรวจสอบด้วย AI”');
    };
    reader.onerror = () => showError('อ่านไฟล์ไม่สำเร็จ กรุณาลองอีกครั้ง');
    reader.readAsDataURL(file);
  }

  function collectInput() {
    if (state.mode === 'image') {
      if (!state.imageUrl) {
        showError('กรุณาอัปโหลดภาพ หรือเลือกภาพตัวอย่างก่อนตรวจสอบ');
        return null;
      }
      return {
        type: 'image',
        text: '',
        imageUrl: state.imageUrl,
        isSample: state.imageIsSample,
        name: state.imageName || 'image',
      };
    }
    const text = ($('#claim-input')?.value || '').trim();
    if (text.length < 8) {
      showError('กรุณาวางข้อความหรือลิงก์อย่างน้อย 8 ตัวอักษร เพื่อให้ AI ตรวจสอบได้');
      $('#claim-input')?.focus();
      return null;
    }
    return { type: 'text', text, imageUrl: null, isSample: false, name: '' };
  }

  /* ---------------- resolve demo result ---------------- */
  function finalizeCase(caseData, overrides) {
    const r = clone(caseData);
    r.time = new Date().toISOString();
    r.claim = overrides.claim;
    r.inputType = overrides.inputType;
    r.imageUrl = overrides.imageUrl ?? null;
    r.categoryLabel = CATEGORIES[r.category] || 'ทั่วไป';
    return r;
  }

  function customResult(text) {
    return {
      id: 'custom',
      caseId: 'custom',
      category: 'society',
      categoryLabel: 'ทั่วไป',
      claim: text,
      inputType: 'text',
      imageUrl: null,
      time: new Date().toISOString(),
      verdict: 'unverified',
      confidence: 54,
      title: 'ยังไม่พบหลักฐานยืนยันหรือหักล้าง',
      summary: 'ข้อความนี้ไม่ตรงกับชุดข้อมูลตัวอย่างของ TruthNOW ระบบจึงยังไม่สามารถยืนยันหรือหักล้างได้อย่างมั่นใจ แนะนำให้ตรวจสอบชื่อแหล่งข่าว ผู้เขียน และวันที่เผยแพร่จากต้นฉบับโดยตรงก่อนแชร์ต่อ',
      advice: 'เปิดต้นฉบับของข้อความหรือลิงก์นั้น เลือก “เกี่ยวกับเรา” หรือ “ติดต่อ” เพื่อดูว่าใครเป็นผู้เผยแพร่ และค้นหาชื่อเรื่องเดียวกันจากสื่อสำนักข่าวที่น่าเชื่อถือ',
      tags: ['ยังไม่พบข้อมูล', 'ต้องตรวจเพิ่ม'],
      evidence: [
        {
          tool: 'Fact-check DB', icon: 'db', source: 'ฐานข้อมูลตัวอย่าง 1,284 รายการ', state: 'miss', visual: 'db',
          finding: 'ไม่พบข้อกล่าวอ้างนี้ในฐานข้อมูลตรวจสอบของระบบ จึงยังยืนยันไม่ได้',
          meta: '0 RECORD',
        },
        {
          tool: 'AI Detector', icon: 'brain', source: 'Hive · Language Pattern', state: 'warn', visual: 'detector',
          finding: 'ไม่พบรูปแบบข่าวลวงที่ชัดเจน แต่เนื้อหาขาดแหล่งอ้างอิงและวันที่ ทำให้ประเมินไม่ได้เต็มที่',
          meta: 'NEUTRAL · 54%',
        },
        {
          tool: 'Google Lens', icon: 'lens', source: 'Reverse Image Search', state: 'miss', visual: 'search',
          finding: 'ไม่พบภาพหรือลิงก์ที่ระบบสามารถตรวจย้อนกลับได้ในข้อความนี้',
          meta: 'NO MEDIA',
        },
        {
          tool: 'Google Maps', icon: 'map', source: 'Geolocation', state: 'miss', visual: 'maps',
          finding: 'ไม่พบชื่อสถานที่หรือพิกัดที่ตรวจสอบได้จากข้อความ',
          meta: 'NO GEOTAG',
        },
      ],
      reasons: [
        { title: 'ไม่พบต้นตอของข้อความ', detail: 'ไม่มีชื่อผู้เขียน วันที่ หรือลิงก์ต้นฉบับที่ตรวจสอบได้', weight: 40 },
        { title: 'ไม่ตรงกับฐานข้อมูล', detail: 'ไม่พบข้อกล่าวอ้างนี้ในฐานข้อมูลตัวอย่างหรือประกาศที่เกี่ยวข้อง', weight: 35 },
        { title: 'ไม่มีรูปแบบข่าวลวงชัดเจน', detail: 'AI Detector ไม่พบสัญญาณหลอกลวงที่ชัดเจน แต่ข้อมูลยังไม่พอสรุป', weight: 25 },
      ],
      sift: [
        { num: '01', key: 'Topic', title: 'Select Topic', th: 'เลือกประเด็น', note: 'ข้อความที่ผู้ใช้ป้อน', done: true },
        { num: '02', key: 'S', title: 'Stop', th: 'หยุดก่อนแชร์', note: 'หยุดส่งต่อจนกว่าจะมีข้อมูลเพิ่ม', done: true },
        { num: '03', key: 'I', title: 'Investigate', th: 'สืบค้นต้นตอ', note: 'ค้นฐานข้อมูลและตรวจข้อความแล้ว', done: true },
        { num: '04', key: 'F', title: 'Find Better Coverage', th: 'หาแหล่งที่ดีกว่า', note: 'ยังไม่พบรายงานจากแหล่งที่น่าเชื่อถือ', done: false },
        { num: '05', key: 'T', title: 'Trace Claims', th: 'ตามรอยข้อกล่าวอ้าง', note: 'ยังไม่พบต้นฉบับหรือผู้เผยแพร่รายแรก', done: false },
      ],
    };
  }

  function resolveResult(input) {
    if (input.type === 'image') {
      if (input.isSample) {
        return finalizeCase(TN.CASES[0], {
          claim: 'ภาพน้ำท่วมถูกส่งต่อพร้อมข้อความ “หาดใหญ่หนักสุดในรอบ 50 ปี”',
          inputType: 'image',
          imageUrl: input.imageUrl,
        });
      }
      return finalizeCase(TN.UPLOADED_CASE, {
        claim: `ภาพที่อัปโหลด: ${input.name}`,
        inputType: 'image',
        imageUrl: input.imageUrl,
      });
    }

    const text = input.text;
    const t = text.toLowerCase();
    let found = null;

    if (/กรมอุตุ|อุตุนิยมวิทยา|นกเตน|ประกาศฉบับ/.test(t)) found = TN.CASES[1];
    else if (/มะนาว|มะเร็ง|คีโม|chemo/.test(t)) found = TN.CASES[2];
    else if (/ปริศนา|แจกเงิน|ระยอง|แจกเงินสด/.test(t)) found = TN.CASES[3];
    else if (/น้ำท่วม|หาดใหญ่|หลังคา|รถจม/.test(t)) found = TN.CASES[0];

    if (found) {
      return finalizeCase(found, {
        claim: text,
        inputType: 'text',
        imageUrl: found.image || null,
      });
    }
    return customResult(text);
  }

  /* ---------------- analysis run ---------------- */
  function renderRunSteps() {
    const list = $('#step-list');
    if (!list) return;
    list.innerHTML = TN.STEPS.map((step) => `
      <li class="is-pending" data-step="${esc(step.key)}">
        <span class="step-ico">${svgIcon(step.key)}</span>
        <span>
          <strong>${esc(step.title)}</strong>
          <small>${esc(step.sub)}</small>
        </span>
        <span class="step-status">รอ</span>
      </li>
    `).join('');
  }

  function appendLog(kind, message, cls = '') {
    const log = $('#run-log');
    if (!log) return;
    const line = document.createElement('div');
    line.className = 'log-line' + (cls ? ` ${cls}` : '');
    line.innerHTML = `<span class="lt">${fmtTime()}</span><span class="lm">${esc(kind)}</span><span class="lo">${esc(message)}</span>`;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
  }

  function setProgress(value) {
    const pct = Math.max(0, Math.min(100, Math.round(value)));
    const bar = $('#run-progressbar');
    const text = $('#run-percent');
    const track = $('#run-progress');
    if (bar) bar.style.width = pct + '%';
    if (text) text.textContent = pct + '%';
    if (track) track.setAttribute('aria-valuenow', String(pct));
  }

  async function runAnalysis(input) {
    const token = ++state.runToken;
    state.analyzing = true;
    state.result = null;
    const result = resolveResult(input);

    const idle = $('#analyze-idle');
    const run = $('#analyze-run');
    const resultRoot = $('#analyze-result');
    if (idle) idle.hidden = true;
    if (resultRoot) { resultRoot.hidden = true; resultRoot.innerHTML = ''; }
    if (run) run.hidden = false;
    setHeadVisible(false);

    const btn = $('#btn-analyze');
    if (btn) btn.disabled = true;

    renderRunSteps();
    const log = $('#run-log');
    if (log) log.innerHTML = '';
    setProgress(0);
    const status = $('#run-status-text');
    if (status) status.textContent = 'กำลังเริ่มต้น…';
    window.scrollTo({ top: 0, behavior: 'smooth' });

    appendLog('init', `session=${token}  mode=${input.type}  lang=th`);

    for (let i = 0; i < TN.STEPS.length; i += 1) {
      if (token !== state.runToken) return;
      const step = TN.STEPS[i];
      const li = $(`#step-list li[data-step="${step.key}"]`);
      if (li) {
        li.className = 'is-active';
        const s = $('.step-status', li);
        if (s) s.textContent = 'กำลัง...';
      }
      if (status) status.textContent = `${step.title}…`;

      let logLine = step.log;
      if (step.key === 'capture') {
        logLine = logLine
          .replace('%TYPE%', input.type === 'image' ? 'image' : 'text')
          .replace('%CHARS%', input.type === 'image' ? 'image' : String(input.text.length));
      }
      appendLog(step.key, logLine);

      await wait(step.ms);
      if (token !== state.runToken) return;

      if (li) {
        li.className = 'is-done';
        const s = $('.step-status', li);
        if (s) s.textContent = 'เสร็จ';
        const ico = $('.step-ico', li);
        if (ico) ico.innerHTML = svgIcon('check');
      }
      const doneLines = {
        capture: 'context captured · input normalized',
        lens: 'lens ← image index checked · visual signals collected',
        maps: 'maps ← coordinates & street context resolved',
        factcheck: 'factcheck ← official records scanned',
        detector: 'detector ← language & manipulation score computed',
        xai: 'xai ← weighting evidence · explanation ready',
      };
      appendLog(step.key, doneLines[step.key] || 'done', 'is-ok');
      setProgress(((i + 1) / TN.STEPS.length) * 100);
    }

    if (token !== state.runToken) return;
    if (status) status.textContent = 'สังเคราะห์ผลลัพธ์…';
    appendLog('verdict', `${result.verdict}  confidence=${result.confidence}%  evidence=${result.evidence.length}`, 'is-ok');
    await wait(480);
    if (token !== state.runToken) return;

    state.analyzing = false;
    if (btn) btn.disabled = false;
    showResult(result, { save: true });
    toast('ตรวจสอบเสร็จแล้ว — Truth Card พร้อมดูหลักฐาน');
  }

  function cancelRun() {
    state.runToken += 1;
    state.analyzing = false;
    const run = $('#analyze-run');
    const idle = $('#analyze-idle');
    if (run) run.hidden = true;
    if (idle) idle.hidden = false;
    setHeadVisible(true);
    const btn = $('#btn-analyze');
    if (btn) btn.disabled = false;
    toast('ยกเลิกการตรวจสอบแล้ว');
  }

  /* ---------------- result rendering ---------------- */
  function evidenceVisual(ev, result) {
    const meta = esc(ev.meta || '');
    switch (ev.visual) {
      case 'lens': {
        if (!result.imageUrl) {
          return `<div class="ev-visual ev-search">
            <span class="lens-glyph"></span>
            <span class="doc-lines"><i></i><i></i><i></i></span>
            <span class="ev-badge">${meta}</span>
          </div>`;
        }
        const src = esc(result.imageUrl);
        return `<div class="ev-visual ev-lens">
          <span class="ev-shot"><img src="${src}" alt=""></span>
          <span class="ev-shot ev-shot--alt"><img src="${src}" alt=""></span>
          <span class="ev-badge">${meta}</span>
        </div>`;
      }
      case 'maps':
        return `<div class="ev-visual ev-maps">
          <span class="ev-pin"></span>
          <span class="ev-map-label">${meta}</span>
        </div>`;
      case 'db': {
        const stateClass = ev.state === 'miss' ? 'is-miss' : ev.state === 'warn' ? 'is-warn' : '';
        return `<div class="ev-visual ev-db ${stateClass}">
          <div class="ev-doc"><i></i><i></i><i></i><i></i></div>
          <span class="ev-badge">${meta}</span>
        </div>`;
      }
      case 'detector':
        return `<div class="ev-visual">
          <div class="ev-wave">${'<i></i>'.repeat(10)}</div>
          <span class="ev-badge">${meta}</span>
        </div>`;
      case 'search':
      default:
        return `<div class="ev-visual ev-search">
          <span class="lens-glyph"></span>
          <span class="doc-lines"><i></i><i></i><i></i></span>
          <span class="ev-badge">${meta}</span>
        </div>`;
    }
  }

  function evidenceCard(ev, result) {
    const stateClass = ev.state === 'hit' ? 'is-hit' : ev.state === 'miss' ? 'is-miss' : 'is-warn';
    const stateLabel = ev.state === 'hit' ? 'พบหลักฐาน' : ev.state === 'miss' ? 'ไม่พบ' : 'น่าสงสัย';
    return `<article class="evidence-card">
      ${evidenceVisual(ev, result)}
      <div class="ev-body">
        <div class="ev-head">
          <span class="ev-tool">${svgIcon(ev.icon)}${esc(ev.tool)}</span>
          <span class="ev-state ${stateClass}">${stateLabel}</span>
        </div>
        <p class="ev-finding">${esc(ev.finding)}</p>
        <div class="ev-foot">
          <span class="ev-source">${esc(ev.source)}</span>
          <span class="ev-meta">${esc(ev.meta)}</span>
        </div>
      </div>
    </article>`;
  }

  function renderReasonList(reasons) {
    return reasons.map((r, i) => `
      <div class="reason-item">
        <div class="reason-top">
          <span class="reason-title"><span class="reason-idx">${pad(i + 1)}</span>${esc(r.title)}</span>
          <span class="reason-weight">${r.weight}%</span>
        </div>
        <p class="reason-detail">${esc(r.detail)}</p>
        <div class="reason-bar"><span data-width="${r.weight}"></span></div>
      </div>
    `).join('');
  }

  function renderSiftTrace(items) {
    return items.map((s) => `
      <li>
        <span class="sift-key">${esc(s.key)}</span>
        <span>
          <strong>${esc(s.title)}</strong>
          <small>${esc(s.note)}</small>
        </span>
        <span class="sift-check ${s.done ? '' : 'is-partial'}">${svgIcon(s.done ? 'check' : 'alert')}</span>
      </li>
    `).join('');
  }

  function buildShareText(r) {
    const v = VERDICTS[r.verdict] || VERDICTS.unverified;
    return [
      `[TruthNOW] ${v.label} (${v.en}) — ${r.title}`,
      `ข้อกล่าวอ้าง: “${r.claim}”`,
      `ความมั่นใจ: ${r.confidence}% · หลักฐาน ${r.evidence.length} รายการ`,
      '',
      r.summary,
      '',
      '— TruthNOW (ผลวิเคราะห์จำลองเพื่อสาธิต)',
    ].join('\n');
  }

  function animateCount(el, target, duration = 820) {
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.textContent = String(target); return; }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function showResult(result, options = {}) {
    const root = $('#analyze-result');
    if (!root) return;
    state.result = result;

    const idle = $('#analyze-idle');
    const run = $('#analyze-run');
    if (idle) idle.hidden = true;
    if (run) run.hidden = true;
    root.hidden = false;
    setHeadVisible(false);

    const v = VERDICTS[result.verdict] || VERDICTS.unverified;
    const tone = v.tone;
    const cat = CATEGORIES[result.category] || result.categoryLabel || 'ทั่วไป';
    const tags = (result.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('');
    const imageRow = result.imageUrl ? `
      <div class="verdict-image-row">
        <img class="verdict-thumb" src="${esc(result.imageUrl)}" alt="ภาพที่ใช้ประกอบการตรวจสอบ">
        <span>${result.inputType === 'image' ? 'ภาพที่อัปโหลด' : 'ภาพประกอบเคสตัวอย่าง'} · ตรวจด้วย Google Lens</span>
      </div>` : '';

    root.innerHTML = `
      <div class="result-topbar">
        <div class="left">
          <button class="btn btn-ghost btn-sm" type="button" data-action="restart">
            ${svgIcon('arrow-left')}ตรวจสอบใหม่
          </button>
          <span class="result-time">${svgIcon('clock')}ตรวจเมื่อ ${esc(fmtDateTime(result.time))}</span>
        </div>
        <div class="right">
          <button class="btn btn-ghost btn-sm" type="button" data-action="copy" aria-label="คัดลอกผลการตรวจสอบ">
            ${svgIcon('copy')}<span>คัดลอกผล</span>
          </button>
          <button class="btn btn-ghost btn-sm" type="button" data-action="share" aria-label="แชร์ผลการตรวจสอบ">
            ${svgIcon('share')}<span>แชร์</span>
          </button>
          <button class="btn btn-ghost btn-sm" type="button" data-action="follow" aria-pressed="false" aria-label="ติดตามพื้นที่">
            ${svgIcon('bell')}<span>ติดตามพื้นที่</span>
          </button>
        </div>
      </div>

      <article class="verdict-card tone-${tone}">
        <div class="verdict-head">
          <div class="verdict-main">
            <div class="verdict-badges">
              <span class="stamp">${esc(v.en)}</span>
              <span class="verdict-label"><span class="v-dot"></span>${esc(v.label)}</span>
              <span class="tag">${esc(cat)}</span>
              ${tags}
            </div>
            <h2 id="result-title" tabindex="-1">${esc(result.title)}</h2>
            <blockquote class="claim-quote"><b>ข้อกล่าวอ้างที่ตรวจสอบ</b>“${esc(result.claim)}”</blockquote>
            ${imageRow}
          </div>
          <div class="confidence">
            <div class="ring-wrap">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle class="ring-bg" cx="60" cy="60" r="51"></circle>
                <circle class="ring-fg" id="confidence-ring" cx="60" cy="60" r="51" style="stroke-dashoffset:${RING}"></circle>
              </svg>
              <div class="ring-center">
                <strong><span data-count="${result.confidence}">0</span><small>%</small></strong>
                <span>CONFIDENCE</span>
              </div>
            </div>
            <p>ความมั่นใจของ AI<br>จากหลักฐาน ${result.evidence.length} รายการ</p>
          </div>
        </div>

        <div class="summary-block">
          <span class="summary-ico">${svgIcon('shield')}</span>
          <div>
            <h3>XAI · สรุปคำวินิจฉัย</h3>
            <p>${esc(result.summary)}</p>
          </div>
        </div>
      </article>

      <div class="result-body">
        <div class="result-main">
          <section class="panel result-section">
            <header>
              <div>
                <h2>หลักฐานที่ AI ใช้วิเคราะห์</h2>
                <p>ทุกหลักฐานมีที่มาและเส้นทางตรวจสอบย้อนกลับได้</p>
              </div>
              <span class="count">${pad(result.evidence.length)} EVIDENCE</span>
            </header>
            <div class="evidence-grid">${result.evidence.map((ev) => evidenceCard(ev, result)).join('')}</div>
          </section>

          <section class="advice-panel">
            <span class="advice-icon">${svgIcon('shield')}</span>
            <div>
              <h3>คำแนะนำก่อนแชร์</h3>
              <p>${esc(result.advice)}</p>
            </div>
          </section>
        </div>

        <aside class="result-aside">
          <section class="panel result-section">
            <header>
              <div>
                <h2>ทำไม AI สรุปแบบนี้</h2>
                <p>XAI reasoning · น้ำหนักหลักฐาน</p>
              </div>
              <span class="count">XAI</span>
            </header>
            <div class="reason-list">${renderReasonList(result.reasons)}</div>
          </section>

          <section class="panel result-section">
            <header>
              <div>
                <h2>SIFT trace</h2>
                <p>5 ขั้นตอนที่ใช้ตรวจสอบ</p>
              </div>
              <span class="count">MODEL</span>
            </header>
            <ul class="sift-trace">${renderSiftTrace(result.sift)}</ul>
          </section>
        </aside>
      </div>

      <p class="result-disclaimer">
        ${svgIcon('info')}
        <span>ผลวิเคราะห์นี้สร้างจากการจำลองในเบราว์เซอร์ (Phase 1) ด้วยชุดข้อมูลตัวอย่าง ไม่ใช่การยืนยันข้อเท็จจริงจากหน่วยงานจริง · หลักฐานทุกชิ้นเป็นข้อมูลสาธิต</span>
      </p>
    `;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const ring = $('#confidence-ring');
        if (ring) ring.style.strokeDashoffset = String(RING * (1 - result.confidence / 100));
      });
    });
    animateCount($('#analyze-result [data-count]'), result.confidence);
    setTimeout(() => {
      $$('#analyze-result [data-width]').forEach((el) => {
        el.style.width = `${el.dataset.width}%`;
      });
    }, 160);

    if (options.save !== false) saveHistory(result);

    if (state.view === 'analyze') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const title = $('#result-title');
      if (title) setTimeout(() => title.focus({ preventScroll: true }), 120);
    }
  }

  function handleResultAction(action, btn) {
    const r = state.result;
    if (!r) return;
    if (action === 'restart') {
      resetToIdle();
      const input = $('#claim-input');
      if (input && state.mode === 'text' && window.innerWidth > 900) {
        setTimeout(() => input.focus({ preventScroll: true }), 250);
      }
      return;
    }
    if (action === 'copy') {
      copyText(buildShareText(r)).then((ok) => {
        toast(ok ? 'คัดลอกผลการตรวจสอบแล้ว' : 'คัดลอกไม่สำเร็จ — กรุณาลองอีกครั้ง', ok ? 'success' : 'error');
      });
      return;
    }
    if (action === 'share') {
      const text = buildShareText(r);
      if (navigator.share) {
        navigator.share({ title: `TruthNOW — ${verdictLabel(r.verdict)}`, text }).catch(() => {});
      } else {
        copyText(text).then((ok) => toast(ok ? 'คัดลอกลิงก์ผลแล้ว — พร้อมแชร์' : 'แชร์ไม่สำเร็จ', ok ? 'success' : 'error'));
      }
      return;
    }
    if (action === 'follow') {
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!pressed));
      btn.setAttribute('aria-label', pressed ? 'ติดตามพื้นที่' : 'ยกเลิกติดตามพื้นที่');
      btn.classList.toggle('is-following', !pressed);
      btn.innerHTML = `${svgIcon(pressed ? 'bell' : 'check-circle')}<span>${pressed ? 'ติดตามพื้นที่' : 'ติดตามแล้ว'}</span>`;
      toast(pressed ? 'ปิดการแจ้งเตือนพื้นที่แล้ว' : 'เพิ่มการแจ้งเตือนพื้นที่นี้แล้ว');
    }
  }

  /* ---------------- history ---------------- */
  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function persistHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 30)));
    } catch {
      toast('บันทึกประวัติไม่สำเร็จ — พื้นที่จัดเก็บในเบราว์เซอร์เต็ม', 'error');
    }
  }

  function saveHistory(result) {
    const snapshot = clone(result);
    if (snapshot.imageUrl && snapshot.imageUrl.startsWith('data:')) snapshot.imageUrl = null;
    if (snapshot.claim.length > 300) snapshot.claim = snapshot.claim.slice(0, 300) + '…';
    const list = loadHistory();
    list.unshift({ hid: uid(), ts: snapshot.time || new Date().toISOString(), result: snapshot });
    persistHistory(list);
    if (state.view === 'history') renderHistory();
    return list[0];
  }

  function renderHistory() {
    const root = $('#history-root');
    const count = $('#history-count');
    if (!root) return;
    const list = loadHistory();
    if (count) count.textContent = `${list.length} รายการ`;

    if (!list.length) {
      root.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">${svgIcon('clock')}</span>
          <h3>ยังไม่มีประวัติการตรวจสอบ</h3>
          <p>เมื่อคุณตรวจข้อความหรือภาพ ผลลัพธ์จะถูกเก็บไว้ในเครื่องนี้ เพื่อให้กลับมาดูหลักฐานได้ทุกเมื่อ</p>
          <button class="btn btn-primary" type="button" data-open-view="analyze">
            ${svgIcon('scan')}เริ่มตรวจสอบรายการแรก
          </button>
        </div>`;
      return;
    }

    root.innerHTML = `<div class="history-list">${list.map((entry) => {
      const r = entry.result;
      const v = VERDICTS[r.verdict] || VERDICTS.unverified;
      const cat = CATEGORIES[r.category] || 'ทั่วไป';
      return `
        <article class="history-item tone-${v.tone}">
          <span class="history-tone">${svgIcon(toneIcon(v.tone))}</span>
          <div>
            <div class="history-title">${esc(r.claim)}</div>
            <div class="history-meta">
              <span class="history-verdict">${esc(v.label)}</span>
              <span class="sep"></span>
              <span>${esc(cat)}</span>
              <span class="sep"></span>
              <span>${r.confidence}%</span>
              <span class="sep"></span>
              <span>${esc(fmtDateTime(r.time || entry.ts))}</span>
            </div>
          </div>
          <div class="history-actions">
            <button class="icon-btn" type="button" data-history-view="${esc(entry.hid)}" aria-label="ดูผลอีกครั้ง" title="ดูผลอีกครั้ง">
              ${svgIcon('arrow-right')}
            </button>
            <button class="icon-btn is-danger" type="button" data-history-del="${esc(entry.hid)}" aria-label="ลบรายการนี้" title="ลบรายการนี้">
              ${svgIcon('trash')}
            </button>
          </div>
        </article>`;
    }).join('')}</div>`;
  }

  function viewHistoryEntry(hid) {
    const entry = loadHistory().find((e) => e.hid === hid);
    if (!entry) { toast('ไม่พบรายการนี้', 'error'); return; }
    if (window.location.hash !== '#analyze') window.history.replaceState(null, '', '#analyze');
    setView('analyze', false);
    showResult(entry.result, { save: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteHistoryEntry(hid) {
    const list = loadHistory().filter((e) => e.hid !== hid);
    persistHistory(list);
    renderHistory();
    toast('ลบรายการแล้ว');
  }

  function clearAllHistory() {
    const list = loadHistory();
    if (!list.length) { toast('ยังไม่มีประวัติให้ล้าง'); return; }
    if (!window.confirm('ลบประวัติการตรวจสอบทั้งหมดในเครื่องนี้หรือไม่?')) return;
    persistHistory([]);
    renderHistory();
    toast('ล้างประวัติทั้งหมดแล้ว');
  }

  /* ---------------- heatmap ---------------- */
  function popupHTML(a) {
    const v = VERDICTS[a.verdict] || VERDICTS.unverified;
    return `<strong>${esc(a.title)}</strong>
      <span>${esc(a.province)} · ${esc(CATEGORIES[a.category] || 'ทั่วไป')}</span><br>
      <span class="popup-meta">${esc(v.label)} · ${a.confidence}% · ${esc(a.time)}</span>`;
  }

  function addMapNote(message) {
    const shell = document.querySelector('.map-shell');
    if (!shell || shell.querySelector('.map-note')) return;
    const note = document.createElement('div');
    note.className = 'map-note';
    note.textContent = message;
    shell.appendChild(note);
  }

  function renderMapFallback() {
    const el = document.getElementById('heat-map');
    if (!el) return;
    const top = TN.ALERTS.filter((a) => a.verdict !== 'verified').slice(0, 3)
      .map((a) => `<li>${esc(a.province)} — ${esc(verdictLabel(a.verdict))} ${a.confidence}%</li>`).join('');
    el.innerHTML = `<div class="map-fallback">
      <div>
        <span class="empty-icon">${svgIcon('wifi')}</span>
        <h3>โหลดแผนที่ฐานไม่สำเร็จ</h3>
        <p>ต้องเชื่อมต่ออินเทอร์เน็ตเพื่อโหลดแผนที่ แต่ข้อมูลสรุป รายการเฝ้าระวัง และผลตรวจสอบยังใช้งานได้ตามปกติ</p>
        <ul class="fallback-list">${top}</ul>
      </div>
    </div>`;
  }

  function ensureMap() {
    const el = document.getElementById('heat-map');
    if (!el) return;
    if (state.map) {
      setTimeout(() => state.map.invalidateSize(), 100);
      if (!state.mapHeat) drawAlertLayers();
      animateHeatVisuals();
      return;
    }
    if (!window.L) {
      renderMapFallback();
      return;
    }

    const map = L.map(el, {
      zoomControl: false,
      attributionControl: true,
      minZoom: 5,
      maxZoom: 12,
      preferCanvas: true,
    }).setView([13.2, 101.2], 6);

    let tileErrors = 0;
    const tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
      maxZoom: 16,
    });
    tiles.on('tileerror', () => {
      tileErrors += 1;
      if (tileErrors === 4) addMapNote('โหลดแผนที่ฐานไม่ได้ — ชั้นความร้อนและหมุดยังใช้งานได้');
    });
    tiles.addTo(map);

    map.createPane('labels');
    map.getPane('labels').style.zIndex = 650;
    map.getPane('labels').style.pointerEvents = 'none';
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
      pane: 'labels',
      maxZoom: 16,
      opacity: 0.72,
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    state.map = map;
    drawAlertLayers();
    setTimeout(() => {
      map.invalidateSize();
      animateHeatVisuals();
    }, 180);
  }

  function drawAlertLayers() {
    const map = state.map;
    if (!map) return;

    if (state.mapHeat) { map.removeLayer(state.mapHeat); state.mapHeat = null; }
    if (state.mapMarkersLayer) { map.removeLayer(state.mapMarkersLayer); state.mapMarkersLayer = null; }
    state.mapMarkers = {};

    const alerts = alertsForFilter();
    const markers = L.layerGroup().addTo(map);
    state.mapMarkersLayer = markers;

    const points = [];
    alerts.forEach((a, index) => {
      const base = Math.max(0.18, Math.min(1, a.weight * (0.55 + a.confidence / 220)));
      points.push([a.lat, a.lng, Math.min(1, base * 1.05)]);
      const spread = 0.18 + (a.count / 140) * 0.46;
      const golden = 2.399963;
      for (let i = 0; i < 5; i += 1) {
        const angle = index * 1.7 + i * golden;
        const radius = spread * (0.35 + 0.65 * ((i + 1) / 5));
        points.push([
          a.lat + Math.sin(angle) * radius * 0.55,
          a.lng + Math.cos(angle) * radius,
          Math.min(0.82, base * 0.55),
        ]);
      }
    });

    if (typeof L.heatLayer === 'function') {
      state.mapHeat = L.heatLayer(points, {
        radius: 40,
        blur: 30,
        maxZoom: 9,
        minOpacity: 0.25,
        gradient: {
          0.15: '#1f4dbb',
          0.4: '#2f7bff',
          0.62: '#41d7ff',
          0.8: '#ffb648',
          1: '#ff4d5e',
        },
      }).addTo(map);
    } else {
      alerts.forEach((a) => {
        L.circle([a.lat, a.lng], {
          radius: 34000 * a.weight,
          color: 'transparent',
          fillColor: '#2f7bff',
          fillOpacity: 0.14,
        }).addTo(map);
      });
    }

    alerts.forEach((a) => {
      const tone = verdictTone(a.verdict);
      const color = toneColor(tone);
      let layer;
      if (a.count >= 70) {
        const cls = tone === 'danger' ? 'is-danger' : tone === 'warn' ? 'is-warn' : '';
        layer = L.marker([a.lat, a.lng], {
          icon: L.divIcon({
            className: 'map-pulse-wrap',
            html: `<span class="map-pulse ${cls}"></span>`,
            iconSize: [10, 10],
            iconAnchor: [5, 5],
          }),
          zIndexOffset: 500,
        });
      } else {
        layer = L.circleMarker([a.lat, a.lng], {
          radius: 5,
          color,
          weight: 1.5,
          fillColor: color,
          fillOpacity: 0.5,
        });
      }
      layer.bindPopup(popupHTML(a), { maxWidth: 250 });
      layer.addTo(markers);
      state.mapMarkers[a.id] = layer;
    });

    if (!state.mapFitted) {
      const bounds = L.latLngBounds(TN.ALERTS.map((a) => [a.lat, a.lng]));
      map.fitBounds(bounds.pad(0.14), { maxZoom: 7, animate: false });
      state.mapFitted = true;
    }
  }

  function animateHeatVisuals() {
    $$('#topic-bars .topic-bar span').forEach((span) => {
      span.style.width = `${span.dataset.value || 0}%`;
    });
    const chart = $('#trend-chart');
    if (chart) chart.classList.add('is-in');
  }

  function setMapFilter(filter) {
    state.mapFilter = filter;
    $$('#map-filters .chip').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.filter === filter);
    });
    renderAlertFeed(filter);
    drawAlertLayers();
  }

  function centerAlert(alert) {
    if (!state.map || !state.mapMarkers[alert.id]) {
      toast(`${alert.province} — ${verdictLabel(alert.verdict)} ${alert.confidence}%`);
      return;
    }
    state.map.flyTo([alert.lat, alert.lng], 8, { duration: 0.85 });
    const layer = state.mapMarkers[alert.id];
    setTimeout(() => layer.openPopup(), 520);
  }

  function focusAlert(id) {
    const alert = TN.ALERTS.find((a) => a.id === id);
    if (!alert) return;
    if (state.view !== 'heatmap') {
      window.history.replaceState(null, '', '#heatmap');
      setView('heatmap');
      setTimeout(() => centerAlert(alert), 560);
    } else {
      centerAlert(alert);
    }
  }

  /* ---------------- events & boot ---------------- */
  function pickSample(caseId) {
    const sample = TN.CASES.find((c) => c.id === caseId);
    if (!sample) return;
    if (state.analyzing) cancelRun();
    const result = $('#analyze-result');
    if (result && !result.hidden) {
      result.hidden = true;
      result.innerHTML = '';
      state.result = null;
    }
    const idle = $('#analyze-idle');
    if (idle) idle.hidden = false;
    setHeadVisible(true);
    setMode('text');
    const input = $('#claim-input');
    if (input) {
      input.value = sample.claim;
      updateCharCount();
    }
    clearError();
    document.querySelector('.capture-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast('เติมเคสตัวอย่างแล้ว — กด “ตรวจสอบด้วย AI”');
  }

  function bindEvents() {
    $$('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => go(btn.dataset.view));
    });

    document.addEventListener('click', (event) => {
      const openView = event.target.closest('[data-open-view]');
      if (openView) {
        event.preventDefault();
        go(openView.dataset.openView);
        return;
      }
      const alertBtn = event.target.closest('[data-alert-id]');
      if (alertBtn) {
        event.preventDefault();
        focusAlert(alertBtn.dataset.alertId);
      }
    });

    window.addEventListener('hashchange', () => {
      setView(window.location.hash.replace('#', '') || 'analyze');
    });

    $$('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => setMode(btn.dataset.tab));
    });

    const textarea = $('#claim-input');
    if (textarea) {
      textarea.addEventListener('input', () => {
        updateCharCount();
        clearError();
      });
    }

    const form = $('#capture-form');
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (state.analyzing) return;
        clearError();
        const input = collectInput();
        if (!input) return;
        runAnalysis(input);
      });
    }

    const grid = $('#sample-grid');
    if (grid) {
      grid.addEventListener('click', (event) => {
        const card = event.target.closest('[data-case-id]');
        if (card) pickSample(card.dataset.caseId);
      });
    }

    const dropzone = $('#dropzone');
    const fileInput = $('#file-input');
    if (dropzone && fileInput) {
      dropzone.addEventListener('click', (event) => {
        if (event.target.closest('#btn-remove-image')) return;
        if (dropzone.classList.contains('has-image')) return;
        fileInput.click();
      });
      dropzone.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (!dropzone.classList.contains('has-image')) fileInput.click();
        }
      });
      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files[0]) handleImageFile(fileInput.files[0]);
      });
      ['dragenter', 'dragover'].forEach((type) => {
        dropzone.addEventListener(type, (event) => {
          event.preventDefault();
          dropzone.classList.add('is-drag');
        });
      });
      ['dragleave', 'dragend'].forEach((type) => {
        dropzone.addEventListener(type, (event) => {
          event.preventDefault();
          if (!dropzone.contains(event.relatedTarget)) dropzone.classList.remove('is-drag');
        });
      });
      dropzone.addEventListener('drop', (event) => {
        event.preventDefault();
        dropzone.classList.remove('is-drag');
        const file = event.dataTransfer?.files?.[0];
        if (file) handleImageFile(file);
      });
    }

    const removeBtn = $('#btn-remove-image');
    if (removeBtn) {
      removeBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        clearImage();
      });
    }

    const sampleImageBtn = $('#btn-sample-image');
    if (sampleImageBtn) {
      sampleImageBtn.addEventListener('click', () => {
        setMode('image');
        showPreview('assets/flood-scene.svg', 'flood-scene.svg · ภาพตัวอย่าง', true);
        document.querySelector('.capture-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        toast('เพิ่มภาพตัวอย่างแล้ว — กด “ตรวจสอบด้วย AI”');
      });
    }

    const cancelBtn = $('#run-cancel');
    if (cancelBtn) cancelBtn.addEventListener('click', cancelRun);

    const resultRoot = $('#analyze-result');
    if (resultRoot) {
      resultRoot.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-action]');
        if (btn) handleResultAction(btn.dataset.action, btn);
      });
    }

    const historyRoot = $('#history-root');
    if (historyRoot) {
      historyRoot.addEventListener('click', (event) => {
        const viewBtn = event.target.closest('[data-history-view]');
        if (viewBtn) {
          viewHistoryEntry(viewBtn.dataset.historyView);
          return;
        }
        const delBtn = event.target.closest('[data-history-del]');
        if (delBtn) deleteHistoryEntry(delBtn.dataset.historyDel);
      });
    }

    const clearBtn = $('#clear-history');
    if (clearBtn) clearBtn.addEventListener('click', clearAllHistory);

    const filters = $('#map-filters');
    if (filters) {
      filters.addEventListener('click', (event) => {
        const chip = event.target.closest('[data-filter]');
        if (chip) setMapFilter(chip.dataset.filter);
      });
    }

    const guideBtn = $('#btn-map-guide');
    const guide = $('#map-guide');
    if (guideBtn && guide) {
      guideBtn.addEventListener('click', () => {
        const open = guide.hidden;
        guide.hidden = !open;
        guideBtn.setAttribute('aria-expanded', String(open));
        guideBtn.classList.toggle('is-open', open);
        if (open) {
          setTimeout(() => guide.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 40);
        }
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.analyzing) cancelRun();
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!state.map) return;
        const size = state.map.getSize();
        if (size.x > 0 && size.y > 0) state.map.invalidateSize();
      }, 180);
    });
  }

  function init() {
    renderSamples();
    renderSideAlerts();
    renderToolStatus();
    renderHowTools();
    renderHowSift();
    renderTopicBars();
    renderTrendChart();
    renderAlertFeed();
    updateCharCount();
    bindEvents();

    const initial = window.location.hash.replace('#', '');
    setView(VIEWS.includes(initial) ? initial : 'analyze', false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
