/* Rana Connect — demonstration app (vanilla JS, no backend).
   Data lives in this browser's localStorage. Works from file:// too. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- state */
  const KEY = 'rc_demo_v1';
  const PREFS = 'rc_prefs_v1';
  // Lists rebuilt from sample content + shared records on every load (never stored).
  const DERIVED = ['posts', 'bazaar', 'vendors', 'requirements', 'jobs', 'achievements', 'events', 'healthCamps', 'startups',
    'news', 'mentors', 'doctors', 'helpRequests', 'matrimony', 'bookings', 'applications', 'myMat', 'matInterest', 'matAccepted',
    'congratulated', 'ideaInterest', 'enquiries'];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.v === 1) {
          // Older saved demos: add any collections introduced since (e.g. matrimony, news).
          const seed = window.RC_SEED();
          Object.keys(seed).forEach((k) => { if (!(k in d)) d[k] = seed[k]; });
          return d;
        }
      }
    } catch (e) { /* storage unavailable */ }
    return window.RC_SEED();
  }
  // Lists rebuilt from records (DERIVED) are not stored; if storage is full, photos are dropped from the cache first.
  function save() {
    const skip = (k) => DERIVED.includes(k);
    try { localStorage.setItem(KEY, JSON.stringify(S, function (k, v) { return this === S && skip(k) ? undefined : v; })); }
    catch (e) {
      try { localStorage.setItem(KEY, JSON.stringify(S, function (k, v) { return (this === S && skip(k)) || k === 'image' ? undefined : v; })); } catch (e2) { }
    }
  }
  function loadPrefs() {
    try { return Object.assign({ lang: 'en', theme: null }, JSON.parse(localStorage.getItem(PREFS) || '{}')); }
    catch (e) { return { lang: 'en', theme: null }; }
  }
  function savePrefs() { try { localStorage.setItem(PREFS, JSON.stringify(prefs)); } catch (e) { } }

  let S = load();
  const prefs = loadPrefs();

  const ui = {
    dir: { q: '', cat: 'All', city: 'All' },
    feed: { cat: 'All' },
    bazaar: { q: '', cat: 'All' },
    ind: { tab: 'req', q: '', cat: 'All' },
    jobs: { q: '', type: 'All' },
    edu: { tab: 'sch' },
    talent: { cat: 'All' },
    help: { blood: 'All' },
    mat: { seek: 'Bride', age: 'All', city: 'All', q: '' },
    news: { cat: 'All' },
    startup: { stage: 'All' },
    health: { q: '' },
    chat: []
  };

  /* -------------------------------------------------------------- helpers */
  const $ = (s, r) => (r || document).querySelector(s);
  const L = (en, gu) => (prefs.lang === 'gu' && gu ? gu : en);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = (p) => p + Math.random().toString(36).slice(2, 8);

  const CAT = {
    All: 'બધું', Business: 'વ્યવસાય', Jobs: 'નોકરી', Education: 'શિક્ષણ', Social: 'સામાજિક',
    Food: 'ખાદ્ય', Fashion: 'ફેશન', Industrial: 'ઔદ્યોગિક', Services: 'સેવાઓ', 'Home business': 'ગૃહઉદ્યોગ', Health: 'આરોગ્ય',
    'Full-time': 'પૂર્ણ સમય', 'Part-time': 'પાર્ટ ટાઇમ', Internship: 'ઇન્ટર્નશિપ', Referral: 'રેફરલ',
    Academic: 'શૈક્ષણિક', Sports: 'રમતગમત', Professional: 'વ્યાવસાયિક', Medical: 'તબીબી',
    Engineering: 'એન્જિનિયરિંગ', IT: 'આઈટી', Finance: 'નાણાં', Legal: 'કાનૂની', Student: 'વિદ્યાર્થી',
    Electrical: 'ઇલેક્ટ્રિકલ', Mechanical: 'મિકેનિકલ', Chemicals: 'કેમિકલ્સ', Fabrication: 'ફેબ્રિકેશન', Logistics: 'લોજિસ્ટિક્સ', Safety: 'સેફ્ટી',
    Bride: 'કન્યા', Groom: 'વર', Notice: 'સૂચના', Committee: 'સમિતિ', Congratulations: 'અભિનંદન', Community: 'સમુદાય', Tribute: 'શ્રદ્ધાંજલિ',
    Idea: 'વિચાર', Prototype: 'પ્રોટોટાઇપ', 'Early revenue': 'શરૂઆતની આવક', Matrimony: 'મેટ્રિમોની', Startup: 'સ્ટાર્ટઅપ', '18–25': '18–25', '26–30': '26–30', '31+': '31+',
    Member: 'સભ્ય', Requirement: 'જરૂરિયાત', Merit: 'મેરિટ', 'Need-based': 'જરૂરિયાત આધારિત', Girls: 'દીકરીઓ માટે', Abroad: 'વિદેશ', Talent: 'પ્રતિભા', Other: 'અન્ય'
  };
  const cat = (x) => L(x, CAT[x]);

  function hue(str) { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
  function initials(name) {
    return String(name).replace(/^Dr\.\s*/, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  }
  function avatar(name, size) {
    const s = size || 44;
    return `<span class="avatar" style="--h:${hue(name)};width:${s}px;height:${s}px;font-size:${Math.round(s * 0.38)}px">${esc(initials(name))}</span>`;
  }
  function ago(ts) {
    const m = Math.max(0, Math.round((Date.now() - ts) / 60000));
    if (m < 1) return L('just now', 'હમણાં જ');
    if (m < 60) return L(m + ' min ago', m + ' મિનિટ પહેલાં');
    const h = Math.round(m / 60);
    if (h < 24) return L(h + 'h ago', h + ' કલાક પહેલાં');
    const d = Math.round(h / 24);
    return L(d + 'd ago', d + ' દિવસ પહેલાં');
  }
  function fmtDate(iso, opts) {
    try { return new Date(iso + 'T00:00:00').toLocaleDateString(prefs.lang === 'gu' ? 'gu-IN' : 'en-IN', opts); }
    catch (e) { return iso; }
  }
  const verifiedBadge = (v) => v ? `<span class="badge badge-ok" title="${L('Verified by Samaj', 'સમાજ દ્વારા ચકાસાયેલ')}">${icon('check', 12)} ${L('Verified', 'ચકાસાયેલ')}</span>` : `<span class="badge badge-wait">${L('Pending', 'બાકી')}</span>`;

  const homeBtn = () => `<a class="home-btn" href="#/">${icon('home', 16)} ${L('Home', 'હોમ')}</a>`;
  function pageHead(ic, en, gu, subEn, subGu, actions) {
    return `${homeBtn()}<header class="page-head">
      <div class="page-head-ic">${icon(ic, 24)}</div>
      <div class="page-head-txt"><h1>${L(en, gu)}</h1><p>${L(subEn, subGu)}</p></div>
      ${actions ? `<div class="page-head-act">${actions}</div>` : ''}
    </header>`;
  }
  function chips(bind, list, options, current) {
    return `<div class="chips" role="tablist">${options.map((o) =>
      `<button type="button" class="chip ${o === current ? 'active' : ''}" data-action="chip" data-bind="${bind}" data-val="${esc(o)}" data-list="${list}">${esc(cat(o))}</button>`).join('')}</div>`;
  }
  function searchBox(bind, list, value, ph) {
    return `<label class="search-field">${icon('search', 18)}<input type="search" data-bind="${bind}" data-list="${list}" value="${esc(value)}" placeholder="${esc(ph)}" autocomplete="off"></label>`;
  }
  function empty(en, gu) { return `<div class="empty">${icon('search', 28)}<p>${L(en, gu)}</p></div>`; }
  const match = (q, ...fields) => !q || fields.join(' ').toLowerCase().includes(q.toLowerCase().trim());

  /* list regions that re-render on filter change (keeps input focus) */
  let lists = {};
  function mount(id, fn) { lists[id] = fn; return `<div id="${id}" class="list-region">${fn()}</div>`; }
  function refresh(id) { const el = document.getElementById(id); if (el && lists[id]) el.innerHTML = lists[id](); }
  function setBind(path, val) { const [a, b] = path.split('.'); ui[a][b] = val; }

  let after = [];

  /* ------------------------------------------------------------- modules */
  const MODULES = [
    { r: 'directory', ic: 'users', en: 'People Connect', gu: 'પીપલ કનેક્ટ', sen: 'Member directory', sgu: 'સમાજના સભ્યો' },
    { r: 'bazaar', ic: 'store', en: 'Business Connect', gu: 'બિઝનેસ કનેક્ટ', sen: 'Rana Bazaar marketplace', sgu: 'સમાજના વ્યવસાયિકો' },
    { r: 'industry', ic: 'factory', en: 'Industry Connect', gu: 'ઉદ્યોગ કનેક્ટ', sen: 'Vendors & requirements', sgu: 'વેન્ડર્સ અને સપ્લાયર્સ' },
    { r: 'education', ic: 'cap', en: 'Education Connect', gu: 'શિક્ષણ કનેક્ટ', sen: 'Scholarships & study abroad', sgu: 'શિષ્યવૃત્તિ અને વિદેશ અભ્યાસ' },
    { r: 'careers', ic: 'briefcase', en: 'Career & Jobs', gu: 'કારકિર્દી અને નોકરી', sen: 'Jobs, internships, referrals', sgu: 'નોકરી અને કારકિર્દી' },
    { r: 'mentors', ic: 'mentor', en: 'Mentor Connect', gu: 'મેન્ટર કનેક્ટ', sen: 'Book a mentor', sgu: 'અનુભવી વ્યક્તિનું માર્ગદર્શન' },
    { r: 'feed', ic: 'feed', en: 'Community Feed', gu: 'સમુદાય ફીડ', sen: 'Needs, offers & help', sgu: 'જરૂરિયાત, ઓફર અને મદદ' },
    { r: 'talent', ic: 'trophy', en: 'Rana Talent', gu: 'રાણા ટેલેન્ટ', sen: 'Achievements', sgu: 'સિદ્ધિઓ અને સન્માન' },
    { r: 'events', ic: 'calendar', en: 'Samaj Events', gu: 'સમાજના કાર્યક્રમો', sen: 'Events & registrations', sgu: 'કાર્યક્રમો અને નોંધણી' },
    { r: 'help', ic: 'heart', en: 'Helping Hands', gu: 'સહાયનો હાથ', sen: 'Welfare & blood donors', sgu: 'જરૂરિયાતમંદને સહાય' },
    { r: 'global', ic: 'globe', en: 'Global Connect', gu: 'ગ્લોબલ કનેક્ટ', sen: 'Members worldwide', sgu: 'વિદેશમાં વસતા સભ્યો' },
    { r: 'matrimony', ic: 'rings', en: 'Rana Matrimony', gu: 'રાણા મેટ્રિમોની', sen: 'Voluntary, verified profiles', sgu: 'સ્વૈચ્છિક વૈવાહિક નોંધણી' },
    { r: 'health', ic: 'medical', en: 'Health Connect', gu: 'હેલ્થ કનેક્ટ', sen: 'Doctors & health camps', sgu: 'ડોક્ટરો અને આરોગ્ય શિબિર' },
    { r: 'startup', ic: 'rocket', en: 'Startup Connect', gu: 'સ્ટાર્ટઅપ કનેક્ટ', sen: 'Ideas & co-founders', sgu: 'નવા વિચારો અને સહ-સ્થાપકો' },
    { r: 'news', ic: 'news', en: 'Rana News', gu: 'રાણા સમાચાર', sen: 'Notices & announcements', sgu: 'સૂચનાઓ અને જાહેરાતો' },
    { r: 'assistant', ic: 'bot', en: 'AI Assistant', gu: 'AI સહાયક', sen: 'Ask Rana Connect', sgu: 'ડિજિટલ માર્ગદર્શન' }
  ];

  function moduleGrid(list) {
    return `<div class="module-grid">${list.map((m) => `
      <a class="module-card" href="#/${m.r}">
        <span class="module-ic">${icon(m.ic, 22)}</span>
        <strong>${L(m.en, m.gu)}</strong>
        <small>${L(m.sen, m.sgu)}</small>
      </a>`).join('')}</div>`;
  }

  /* ---------------------------------------------------------------- views */
  const V = {};

  V.home = function () {
    const acc = access();
    if (acc === 'guest') return gateView();
    if (acc === 'pending' || acc === 'rejected') return statusView();
    const countries = new Set(S.members.map((m) => m.country)).size;
    const stats = [
      [S.members.length, 'Members', 'સભ્યો'],
      [S.bazaar.length, 'Businesses', 'વ્યવસાયો'],
      [S.jobs.length, 'Open jobs', 'નોકરીઓ'],
      [S.mentors.length, 'Mentors', 'મેન્ટર્સ'],
      [countries, 'Countries', 'દેશો']
    ];
    const next = S.events.slice().sort((a, b) => a.date.localeCompare(b.date))[0];
    const phases = [
      ['Connect People', 'લોકોને જોડો', 'Registration, profiles, digital membership cards and directory.', 'નોંધણી, પ્રોફાઇલ, ડિજિટલ સભ્યપદ કાર્ડ અને ડિરેક્ટરી.'],
      ['Create Opportunities', 'તકોનું સર્જન', 'Student guidance, scholarships, jobs, business listings and mentorship.', 'વિદ્યાર્થી માર્ગદર્શન, શિષ્યવૃત્તિ, નોકરીઓ, વ્યવસાય લિસ્ટિંગ અને મેન્ટરશિપ.'],
      ['Grow Businesses', 'વ્યવસાયનો વિકાસ', 'Industrial vendor connect, quotations, marketplace and promotions.', 'ઔદ્યોગિક વેન્ડર કનેક્ટ, ક્વોટેશન, માર્કેટપ્લેસ અને પ્રમોશન.'],
      ['Build a Smart Community', 'સ્માર્ટ સમાજનું નિર્માણ', 'Mobile apps, AI assistant, multilingual support and analytics.', 'મોબાઇલ એપ, AI સહાયક, બહુભાષી સુવિધા અને એનાલિટિક્સ.']
    ];
    return `
    <section class="hero">
      <div class="hero-inner">
        <img class="hero-logo" src="icons/logo.png" alt="${L('Rana Connect logo', 'રાણા કનેક્ટ લોગો')}">
        <span class="eyebrow">${L('Proposed community initiative', 'પ્રસ્તાવિત સામાજિક પહેલ')}</span>
        <h1>Rana Connect</h1>
        <p class="hero-tag">${L('Connect People. Create Opportunities. Grow Together.', 'લોકોને જોડીએ. તકો સર્જીએ. સાથે મળી આગળ વધીએ.')}</p>
        <p class="hero-values">શિક્ષણ • સંસ્કાર • સહયોગ • પ્રગતિ</p>
        <form class="hero-search" data-form="search" role="search">
          ${icon('search', 20)}
          <input name="q" type="search" placeholder="${L('Search people, businesses, jobs, services…', 'સભ્યો, વ્યવસાય, નોકરી, સેવાઓ શોધો…')}" autocomplete="off">
          <button class="btn btn-accent" type="submit">${L('Search', 'શોધો')}</button>
        </form>
        <div class="hero-cta">
          <a class="btn btn-light" href="#/${S.me ? 'card' : 'register'}">${icon('idcard', 18)} ${S.me ? L('My membership card', 'મારું સભ્યપદ કાર્ડ') : L('Join & get your digital card', 'જોડાઓ અને ડિજિટલ કાર્ડ મેળવો')}</a>
          <a class="btn btn-ghost-light" href="#/feed">${icon('feed', 18)} ${L('Community feed', 'સમુદાય ફીડ')}</a>
        </div>
      </div>
      <div class="stats">${stats.map((s) => `<div class="stat"><strong>${s[0]}</strong><span>${L(s[1], s[2])}</span></div>`).join('')}</div>
    </section>

    <section class="section">
      <div class="section-head"><h2>${L('Everything our community needs, in one place', 'સમાજની દરેક જરૂરિયાત, એક જ સ્થળે')}</h2></div>
      ${moduleGrid(MODULES)}
    </section>

    <section class="section two-col">
      <div>
        <div class="section-head"><h2>${L('Ask Rana Connect — community feed', 'આસ્ક રાણા કનેક્ટ — સમુદાય ફીડ')}</h2>
          <a class="link" href="#/feed">${L('View all', 'બધું જુઓ')} ${icon('arrow', 16)}</a></div>
        <p class="muted">${L('Everyone can post what they need, what they offer and how they can help.', 'દરેક વ્યક્તિ પોતાની જરૂરિયાત, ઓફર અને મદદ અહીં મૂકી શકે છે.')}</p>
        <div class="stack">${S.posts.slice(0, 3).map(postCard).join('')}</div>
      </div>
      <aside class="stack">
        ${next ? `<div class="card highlight">
          <span class="eyebrow-dark">${L('Next event', 'આગામી કાર્યક્રમ')}</span>
          ${eventCard(next, true)}
        </div>` : ''}
        <div class="card">
          <h3 class="card-title">${icon('sparkle', 18)} ${L('Unique features', 'વિશેષ સુવિધાઓ')}</h3>
          <ul class="feature-list">
            <li><a href="#/card">${icon('idcard', 16)} ${L('Digital visiting card with QR', 'QR સાથે ડિજિટલ વિઝિટિંગ કાર્ડ')}</a></li>
            <li><a href="#/industry">${icon('factory', 16)} ${L('Business requirement exchange', 'બિઝનેસ જરૂરિયાત એક્સચેન્જ')}</a></li>
            <li><a href="#/mentors">${icon('clock', 16)} ${L('Book a 15/30-min mentor session', '15/30 મિનિટનું મેન્ટર સત્ર બુક કરો')}</a></li>
            <li><a href="#/bazaar">${icon('store', 16)} ${L('Rana Bazaar marketplace', 'રાણા બજાર માર્કેટપ્લેસ')}</a></li>
            <li><a href="#/talent">${icon('trophy', 16)} ${L('Talent & achievements', 'પ્રતિભા અને સિદ્ધિઓ')}</a></li>
            <li><a href="#/help">${icon('drop', 16)} ${L('Blood donor network', 'રક્તદાતા નેટવર્ક')}</a></li>
          </ul>
        </div>
      </aside>
    </section>

    <section class="section">
      <div class="section-head"><h2>${L('Implementation roadmap', 'અમલીકરણના તબક્કા')}</h2></div>
      <ol class="phases">${phases.map((p, i) => `
        <li class="phase"><span class="phase-no">0${i + 1}</span><strong>${L(p[0], p[1])}</strong><p>${L(p[2], p[3])}</p></li>`).join('')}
      </ol>
    </section>

    <section class="section cta-band">
      <div>
        <h2>${L('A platform we use every day — not only at annual functions.', 'એવું પ્લેટફોર્મ જે આપણે રોજ વાપરીએ — માત્ર વાર્ષિક કાર્યક્રમોમાં નહીં.')}</h2>
        <p>${L('One community, one platform, countless opportunities.', 'એક સમાજ, એક પ્લેટફોર્મ અને વિકાસની અસંખ્ય તકો.')}</p>
      </div>
      <a class="btn btn-accent" href="#/register">${L('Register now', 'હમણાં નોંધણી કરો')} ${icon('arrow', 18)}</a>
    </section>`;
  };

  V.modules = function () {
    return pageHead('grid', 'All modules', 'બધા મોડ્યુલ્સ', 'Explore every part of Rana Connect', 'રાણા કનેક્ટના દરેક વિભાગ જુઓ') +
      moduleGrid(MODULES.concat([
        { r: S.me ? 'card' : 'register', ic: 'idcard', en: 'My Card', gu: 'મારું કાર્ડ', sen: 'Digital membership card', sgu: 'ડિજિટલ સભ્યપદ કાર્ડ' },
        { r: 'messages', ic: 'feed', en: 'Messages', gu: 'સંદેશાઓ', sen: 'Enquiries & replies', sgu: 'પૂછપરછ અને જવાબ' }
      ].concat(isAdmin() ? [{ r: 'admin', ic: 'shield', en: 'Admin', gu: 'એડમિન', sen: 'Join requests & reports', sgu: 'જોડાણ વિનંતીઓ અને અહેવાલ' }] : [])));
  };

  /* ---------------------------------------------------- access control
     Members-only: a visitor registers → the Samaj admin reviews → access opens.
     DEMO ONLY: without a server this check runs in the browser, so it is not
     real security. Production: verify on the backend (OTP login + admin role). */
  const ADMIN = { user: 'admin', pass: 'Rana@2026' }; // used only when no Google Sheet is connected
  const ADMIN_KEY = 'rc_admin_session_v1';
  const ADMIN_TOKEN_KEY = 'rc_admin_token_v1';
  let adminMem = false, adminTokenMem = '';
  function isAdmin() { try { return sessionStorage.getItem(ADMIN_KEY) === '1'; } catch (e) { return adminMem; } }
  function adminToken() { try { return sessionStorage.getItem(ADMIN_TOKEN_KEY) || ''; } catch (e) { return adminTokenMem; } }
  function setAdmin(on, token) {
    adminMem = on; adminTokenMem = on ? (token || '') : '';
    try {
      if (on) { sessionStorage.setItem(ADMIN_KEY, '1'); sessionStorage.setItem(ADMIN_TOKEN_KEY, token || ''); }
      else { sessionStorage.removeItem(ADMIN_KEY); sessionStorage.removeItem(ADMIN_TOKEN_KEY); }
    } catch (e) { }
  }

  /* ------------------------------------------------- Google Sheet sync
     When js/config.js has a sheetUrl, join requests and approvals go through
     the Apps Script in google-apps-script/Code.gs, so every device shares them. */
  const SHEET_URL = (() => {
    let u = ((window.RC_CONFIG || {}).sheetUrl || '').trim();
    try { u = localStorage.getItem('rc_sheet_url_override') || u; } catch (e) { } // for local testing only
    return /^https:\/\/script\.google(usercontent)?\.com\/.+/.test(u) || /^http:\/\/localhost(:\d+)?\//.test(u) ? u : '';
  })();
  const SYNC = !!SHEET_URL;
  async function api(action, payload) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      // text/plain avoids a CORS preflight, which Apps Script cannot answer.
      const res = await fetch(SHEET_URL, { method: 'POST', redirect: 'follow', signal: ctrl.signal,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action }, payload || {})) });
      return await res.json();
    } catch (e) { return { ok: false, error: 'network' }; }
    finally { clearTimeout(timer); }
  }
  const netErr = () => L('Could not reach the server. Check the internet and try again.', 'સર્વર સુધી પહોંચી શકાયું નથી. ઇન્ટરનેટ તપાસીને ફરી પ્રયત્ન કરો.');

  // Applicant: poll the sheet until the admin decides.
  let pollTimer = null, lastCheck = 0;
  function stopPoll() { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } }
  function startPoll() { if (!pollTimer) { pollTimer = setInterval(checkStatus, 6000); checkStatus(); } }
  async function checkStatus() {
    if (!SYNC || !S.me || meStatus() !== 'pending') { stopPoll(); return; }
    // A request made by an older version (saved only on this phone) never reached the sheet.
    if (!S.me.token) { stopPoll(); if (!S.me.notSent) { S.me.notSent = true; save(); route(true); } return; }
    const r = await api('status', { id: S.me.id, token: S.me.token });
    if (!r.ok && r.error === 'not-found') { stopPoll(); S.me.notSent = true; save(); route(true); return; }
    lastCheck = Date.now();
    const note = $('#sync-note');
    if (note) note.textContent = r.ok ? L('Checked just now — this page updates by itself.', 'હમણાં જ તપાસ્યું — આ પેજ આપમેળે અપડેટ થશે.') : netErr();
    if (!r.ok || r.status === 'pending' || !S.me) return;
    if (r.status === 'approved') {
      S.me.status = 'approved'; S.me.verified = true; S.me.rejectReason = '';
      const idx = S.members.findIndex((m) => m.id === S.me.id);
      if (idx >= 0) S.members[idx] = memberFromMe(S.me); else S.members.unshift(memberFromMe(S.me));
      save(); stopPoll();
      toast(L('Your request is approved — welcome to Rana Connect!', 'તમારી વિનંતી મંજૂર થઈ — રાણા કનેક્ટમાં આપનું સ્વાગત છે!'));
      route(true); syncMembers(true); pull();
    } else if (r.status === 'rejected') {
      S.me.status = 'rejected'; S.me.verified = false; S.me.rejectReason = r.rejectReason || '';
      save(); stopPoll(); route(true);
    }
  }

  // Approved members: pull the shared member list into the directory.
  let membersSyncedAt = 0;
  async function syncMembers(force) {
    if (!SYNC || meStatus() !== 'approved' || !S.me.token) return;
    if (!force && Date.now() - membersSyncedAt < 30000) return;
    membersSyncedAt = Date.now();
    const r = await api('members', { id: S.me.id, token: S.me.token });
    if (!r.ok || !Array.isArray(r.members)) return;
    S.members = S.members.filter((m) => !m.remote);
    r.members.filter((m) => m.id !== S.me.id).forEach((m) => {
      S.members.unshift({ id: 's_' + m.id, name: m.name, city: m.city, country: m.country || 'India', profession: m.profession || '—',
        category: m.category || 'Other', company: m.company || '—', education: m.education || '—', blood: m.blood || '—',
        skills: String(m.skills || '').split(',').map((x) => x.trim()).filter(Boolean), verified: true, remote: true, family: '' });
    });
    save();
    if (currentRoute === 'directory') refresh('dir-list');
  }

  // Members approved before PINs existed: ask them once to choose a PIN.
  async function askForPinIfMissing() {
    if (!SYNC || meStatus() !== 'approved' || !S.me.token || S.me.hasPin) return;
    const r = await api('status', { id: S.me.id, token: S.me.token });
    if (!r.ok) return;
    if (r.hasPin) { S.me.hasPin = true; save(); return; }
    if (r.hasPin === undefined) return; // older Apps Script without PIN support
    openModal(L('Set your login PIN', 'તમારો લોગિન PIN સેટ કરો'), `<form class="form" data-form="set-pin">
      <p class="muted">${L('Choose a 4–6 digit PIN. You will use your mobile number and this PIN to log in on any other phone or computer.', '4–6 અંકનો PIN પસંદ કરો. બીજા કોઈ ફોન કે કમ્પ્યુટર પર લોગિન કરવા મોબાઇલ નંબર અને આ PIN વાપરશો.')}</p>
      <label>${L('PIN', 'PIN')}<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,6}" minlength="4" maxlength="6" required autocomplete="new-password"></label>
      <label>${L('Confirm PIN', 'PIN ફરી લખો')}<input name="pin2" type="password" inputmode="numeric" pattern="[0-9]{4,6}" minlength="4" maxlength="6" required autocomplete="new-password"></label>
      ${submitRow('Save PIN', 'PIN સાચવો')}</form>`);
  }

  /* ======================================================================
     Shared module data. Every member action (a post, a like, an RSVP, a
     booking, a listing …) is ONE record. With a Google Sheet connected the
     records live in its "Records" tab and every device pulls them; without
     one they simply stay in this browser. Built-in sample content (BASE) is
     always shown underneath, and real activity is layered on top.
     ====================================================================== */
  const BASE = window.RC_SEED();
  const VERIFY = ['bazaar', 'vendor', 'doctor', 'helpreq', 'matrimony'];
  const ADMIN_COLLS = ['news', 'event'];
  ['rec', 'savedPosts', 'demoAccepted', 'matShort'].forEach((k) => { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });

  const isMember = () => !!(S.me && meStatus() === 'approved');
  const myId = () => (isMember() ? S.me.id : isAdmin() ? 'admin' : 'local');
  const myName = () => (isMember() ? S.me.name : isAdmin() ? 'Samaj Admin' : (S.me ? S.me.name : 'Guest'));
  const creds = (coll) => (ADMIN_COLLS.includes(coll) || !isMember()) ? { adminToken: adminToken() } : { id: S.me.id, token: S.me.token };
  const recList = (coll) => Object.values(S.rec).filter((r) => r.coll === coll && r.deleted !== '1')
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const recsFor = (coll, target) => recList(coll).filter((r) => r.data && r.data.target === target);
  const mineFor = (coll, target) => recsFor(coll, target).some((r) => r.owner === myId());
  const tsOf = (r) => Date.parse(r.createdAt) || Date.now();
  const shown = (r) => !VERIFY.includes(r.coll) || r.verified === '1' || r.owner === myId() || isAdmin();
  const memberLink = (ownerId) => (S.me && ownerId === S.me.id ? ownerId : 's_' + ownerId);
  const safeId = (s) => String(s).replace(/[^A-Za-z0-9_|:.-]/g, '_').slice(0, 90);

  // Rebuild every module's list from the sample content + shared records.
  function rebuild() {
    const B = BASE, cnt = (coll, id) => recsFor(coll, id).length;
    const fromRec = (coll, extra) => recList(coll).filter(shown).map((r) => Object.assign({}, r.data, extra ? extra(r) : {},
      { id: r.id, ownerId: r.owner, remote: true, pendingVerify: VERIFY.includes(coll) && r.verified !== '1' }));
    const copy = (arr) => (arr || []).map((x) => Object.assign({}, x));

    S.posts = fromRec('post', (r) => ({ author: r.ownerName, ts: tsOf(r), image: r.image || '' })).concat(copy(B.posts));
    S.posts.forEach((p) => { p.helpful = (p.remote ? 0 : p.helpful || 0) + cnt('like', p.id); p.liked = mineFor('like', p.id); p.saved = !!S.savedPosts[p.id]; });

    S.bazaar = fromRec('bazaar', (r) => ({ owner: r.ownerName })).concat(copy(B.bazaar));
    S.vendors = fromRec('vendor', (r) => ({ verified: r.verified === '1', rating: 0 })).concat(copy(B.vendors));
    S.requirements = fromRec('requirement', (r) => ({ by: r.ownerName, ts: tsOf(r), quotes: 0 })).concat(copy(B.requirements));
    S.requirements.forEach((q) => { q.quotes = (q.quotes || 0) + cnt('quote', q.id); q.quoted = mineFor('quote', q.id); });
    S.jobs = fromRec('job', (r) => ({ postedBy: r.ownerName, ts: tsOf(r) })).concat(copy(B.jobs));
    S.jobs.forEach((j) => { j.skills = Array.isArray(j.skills) ? j.skills : []; j.applied = mineFor('application', j.id); });
    S.achievements = fromRec('achievement', () => ({ congrats: 0 })).concat(copy(B.achievements));
    S.congratulated = {};
    S.achievements.forEach((a) => { a.congrats = (a.congrats || 0) + cnt('congrats', a.id); if (mineFor('congrats', a.id)) S.congratulated[a.id] = 1; });
    S.events = fromRec('event', () => ({ going: 0 })).concat(copy(B.events));
    S.events.forEach((e) => { e.going = (e.going || 0) + cnt('rsvp', e.id); e.rsvp = mineFor('rsvp', e.id); });
    S.healthCamps = copy(B.healthCamps);
    S.healthCamps.forEach((c) => { c.registered = (c.registered || 0) + cnt('camprsvp', c.id); c.rsvp = mineFor('camprsvp', c.id); });
    S.startups = fromRec('idea', (r) => ({ founder: r.ownerName, interested: 0 })).concat(copy(B.startups));
    S.ideaInterest = {};
    S.startups.forEach((s) => { s.needs = Array.isArray(s.needs) ? s.needs : []; s.interested = (s.interested || 0) + cnt('ideaint', s.id); if (mineFor('ideaint', s.id)) S.ideaInterest[s.id] = 1; });
    S.news = fromRec('news', (r) => ({ by: r.ownerName, date: String(r.createdAt).slice(0, 10) })).concat(copy(B.news));
    S.mentors = fromRec('mentor', (r) => ({ name: r.ownerName, memberId: memberLink(r.owner), sessions: 0, rating: 0 })).concat(copy(B.mentors));
    S.mentors.forEach((m) => { m.topics = Array.isArray(m.topics) ? m.topics : []; });
    S.doctors = fromRec('doctor', (r) => ({ name: r.data.name || r.ownerName })).concat(copy(B.doctors));
    S.helpRequests = fromRec('helpreq', (r) => ({ verified: r.verified === '1', raised: 0 })).concat(copy(B.helpRequests));
    S.helpRequests.forEach((h) => { h.pledges = cnt('pledge', h.id); });

    S.matrimony = fromRec('matrimony').concat(copy(B.matrimony));
    S.myMat = S.matrimony.find((p) => p.remote && p.ownerId === myId()) || null;
    S.matInterest = {}; S.matAccepted = {};
    S.matrimony.forEach((p) => {
      if (mineFor('matint', p.id)) S.matInterest[p.id] = 1;
      if (S.demoAccepted[p.id] || recList('matacc').some((r) => r.data.target === p.id && r.toId === myId())) S.matAccepted[p.id] = 1;
    });

    S.bookings = recList('booking').filter((r) => r.owner === myId()).map((r) => r.data);
    S.applications = recList('application').filter((r) => r.owner === myId()).map((r) => r.data);
    S.enquiries = recList('msg').length;
  }

  const syncErr = (r) => r.error === 'network' ? netErr()
    : r.error === 'unknown-action' || r.error === 'bad-collection' ? L('The Google Sheet script needs updating — ask the admin (see SETUP.md).', 'Google Sheet સ્ક્રિપ્ટ અપડેટ કરવી પડશે — એડમિનને કહો (SETUP.md જુઓ).')
      : r.error === 'forbidden' ? L('Only approved members can do this — please log in again.', 'ફક્ત મંજૂર સભ્યો જ આ કરી શકે — ફરી લોગિન કરો.')
        : r.error === 'admin-only' ? L('Only the Samaj admin can do this.', 'ફક્ત સમાજ એડમિન જ આ કરી શકે.')
          : L('Could not save (' + esc(r.error) + ')', 'સાચવી શકાયું નથી (' + esc(r.error) + ')');

  // Save one record: shows instantly on this device, then goes to the sheet.
  async function put(coll, id, data, opts) {
    opts = opts || {};
    id = safeId(id);
    const key = coll + ':' + id, prev = S.rec[key], now = new Date().toISOString();
    const adminItem = ADMIN_COLLS.includes(coll);
    S.rec[key] = {
      key, coll, id, owner: prev ? prev.owner : (adminItem ? 'admin' : myId()), ownerName: prev ? prev.ownerName : (adminItem ? 'Samaj Admin' : myName()),
      toId: opts.toId || '', vis: '', verified: VERIFY.includes(coll) && !isAdmin() ? '' : '1', deleted: '',
      createdAt: prev ? prev.createdAt : now, updatedAt: now, data, image: opts.image || ''
    };
    rebuild(); save();
    if (!SYNC) return true;
    const r = await api('put', Object.assign({ rec: { coll, id, data, image: opts.image || '', toId: opts.toId || '' } }, creds(coll)));
    if (!r.ok) {
      if (prev) S.rec[key] = prev; else delete S.rec[key];
      rebuild(); save(); rerender(); toast(syncErr(r)); return false;
    }
    S.rec[key] = Object.assign(r.rec, { image: opts.image || '' });
    rebuild(); save();
    return true;
  }
  async function del(coll, id) {
    id = safeId(id);
    const key = coll + ':' + id, prev = S.rec[key];
    if (!prev) return true;
    delete S.rec[key]; rebuild(); save();
    if (!SYNC) return true;
    const r = await api('del', Object.assign({ coll, recId: id }, creds(coll)));
    if (!r.ok) { S.rec[key] = prev; rebuild(); save(); rerender(); toast(syncErr(r)); return false; }
    return true;
  }
  // Per-member on/off records (like, RSVP, congratulate …): id = target|member.
  async function toggle(coll, target, data, opts) {
    const id = target + '|' + myId();
    if (mineFor(coll, target)) { await del(coll, id); return false; }
    await put(coll, id, Object.assign({ target }, data || {}), opts);
    return true;
  }

  // Pull new and changed records from the sheet.
  let pulling = false;
  async function pull() {
    if (!SYNC || pulling || !(isMember() || isAdmin())) return;
    pulling = true;
    const r = await api('pull', Object.assign({ since: S.recSince || '' }, isMember() ? { id: S.me.id, token: S.me.token } : { adminToken: adminToken() }));
    pulling = false;
    if (!r.ok) return;
    let changed = false;
    (r.records || []).forEach((x) => {
      const cur = S.rec[x.key];
      if (x.deleted === '1') { if (cur) { delete S.rec[x.key]; changed = true; } return; }
      if (cur && cur.updatedAt === x.updatedAt) return;
      S.rec[x.key] = x; changed = true;
    });
    // Look back a few seconds next time so nothing written at the same moment is missed.
    S.recSince = new Date((Date.parse(r.now) || Date.now()) - 5000).toISOString();
    save();
    if (changed) { rebuild(); rerender(); }
  }
  function resetShared() { S.rec = {}; S.recSince = ''; S.demoAccepted = {}; rebuild(); save(); }
  // Re-draw the current page after new data arrives — but never under someone's fingers.
  function rerender() {
    const a = document.activeElement;
    if (!$('#modal-root').hidden || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return;
    route(true);
  }

  // Compress a photo to a small JPEG (≤ ~45 KB) so it fits in one sheet cell.
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//.test(file.type)) { reject(new Error('not-image')); return; }
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        let size = 720, q = 0.72, out = '';
        for (let i = 0; i < 10; i++) {
          const k = Math.min(1, size / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          out = c.toDataURL('image/jpeg', q);
          if (out.length <= 45000) break;
          if (q > 0.45) q -= 0.1; else size = Math.round(size * 0.8);
        }
        out.length <= 48000 ? resolve(out) : reject(new Error('too-big'));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad-image')); };
      img.src = url;
    });
  }
  let pendingPhoto = '';

  // Admin: shared listings waiting for verification.
  const COLL_NAME = { bazaar: ['Business', 'વ્યવસાય'], vendor: ['Vendor', 'વેન્ડર'], doctor: ['Clinic', 'ક્લિનિક'], helpreq: ['Help request', 'સહાય વિનંતી'], matrimony: ['Matrimony', 'મેટ્રિમોની'] };
  async function loadPendingRecords() {
    const box = $('#remote-verify'); if (!box) return;
    const r = await api('pendingRecords', { adminToken: adminToken() });
    if (!$('#remote-verify')) return;
    if (!r.ok) { box.innerHTML = `<p class="muted small">${syncErr(r)}</p>`; return; }
    const list = r.records || [];
    const cnt = $('#verify-count'); if (cnt) cnt.textContent = list.length;
    box.innerHTML = list.length ? `<ul class="queue">${list.map((x) => {
      const d = x.data || {}, nm = COLL_NAME[x.coll] || [x.coll, x.coll];
      const title = d.name || d.fullName || d.title || x.id;
      const detail = [d.city, d.category || d.specialty || d.type || d.profession, d.need].filter(Boolean).join(' · ');
      return `<li>${avatar(title, 36)}<div><strong>${esc(title)}</strong><small class="muted">${L(nm[0], nm[1])} · ${esc(detail)} · ${L('by', 'દ્વારા')} ${esc(x.ownerName)}</small></div>
        <div class="queue-act"><button class="icon-btn ok" data-action="verify-rec" data-key="${esc(x.key)}" data-ok="1" aria-label="${L('Approve', 'મંજૂર')}">${icon('check', 18)}</button>
        <button class="icon-btn no" data-action="verify-rec" data-key="${esc(x.key)}" data-ok="0" aria-label="${L('Reject', 'નામંજૂર')}">${icon('x', 18)}</button></div></li>`;
    }).join('')}</ul>` : `<p class="muted">${L('All caught up. Nothing pending.', 'બધું પૂર્ણ. કંઈ બાકી નથી.')}</p>`;
  }

  // Admin: approved members, with PIN reset.
  async function loadAdminMembers() {
    const box = $('#admin-members'); if (!box) return;
    const r = await api('adminMembers', { adminToken: adminToken() });
    if (!$('#admin-members')) return;
    if (!r.ok) {
      box.innerHTML = `<p class="muted small">${r.error === 'unknown-action'
        ? L('Update the Apps Script to the latest version to manage member PINs (see SETUP.md).', 'સભ્યોના PIN સંભાળવા Apps Script નવા વર્ઝનમાં અપડેટ કરો (SETUP.md જુઓ).') : netErr()}</p>`;
      return;
    }
    const list = r.members || [];
    box.innerHTML = list.length ? `<ul class="queue">${list.map((m) => `
      <li>${avatar(m.name, 36)}<div><strong>${esc(m.name)}</strong><small class="muted">${esc(m.city)} · ${esc(m.phone)} · ${m.hasPin ? L('PIN set', 'PIN સેટ') : L('No PIN yet', 'PIN નથી')}</small></div>
        <div class="queue-act"><button class="btn btn-soft btn-sm" data-action="reset-pin" data-id="${esc(m.id)}" data-name="${esc(m.name)}">${icon('key', 16)} ${L('Reset PIN', 'PIN રીસેટ')}</button></div></li>`).join('')}</ul>`
      : `<p class="muted">${L('No approved members yet.', 'હજુ કોઈ મંજૂર સભ્ય નથી.')}</p>`;
  }

  // Admin: join requests held in the sheet.
  let remoteReqs = [];
  async function loadRemoteJoins() {
    const box = $('#remote-joins'); if (!box) return;
    box.innerHTML = `<p class="muted">${L('Loading requests from the Google Sheet…', 'Google Sheet માંથી વિનંતીઓ લાવી રહ્યા છીએ…')}</p>`;
    const r = await api('list', { adminToken: adminToken() });
    if (!$('#remote-joins')) return;
    if (!r.ok) {
      if (r.error === 'not-admin') { setAdmin(false); toast(L('Admin session expired — please log in again', 'એડમિન સત્ર પૂરું થયું — ફરી લોગિન કરો')); location.hash = '#/admin-login'; return; }
      box.innerHTML = `<p class="muted">${netErr()}</p><button class="btn btn-soft btn-sm" data-action="reload-joins">${icon('refresh', 16)} ${L('Try again', 'ફરી પ્રયત્ન કરો')}</button>`;
      return;
    }
    remoteReqs = r.pending || [];
    const cnt = $('#join-count'); if (cnt) cnt.textContent = remoteReqs.length;
    const c = r.counts || {};
    box.innerHTML = (remoteReqs.length ? `<ul class="queue">${remoteReqs.map((p) => `
      <li>${avatar(p.name, 36)}<div><strong>${esc(p.name)}</strong><small class="muted">${esc(p.city)} · ${esc(p.profession || cat(p.category))} · ${ago(new Date(p.submittedAt).getTime() || Date.now())}</small></div>
        <div class="queue-act"><button class="btn btn-primary btn-sm" data-action="review" data-remote="1" data-id="${esc(p.id)}">${L('Review', 'ચકાસો')}</button></div></li>`).join('')}</ul>`
      : `<p class="muted">${L('No join requests waiting.', 'કોઈ જોડાણ વિનંતી બાકી નથી.')}</p>`) +
      `<div class="row-actions"><button class="btn btn-soft btn-sm" data-action="reload-joins">${icon('refresh', 16)} ${L('Refresh', 'રિફ્રેશ')}</button>
       <span class="muted small">${L('Approved', 'મંજૂર')}: ${c.approved || 0} · ${L('Rejected', 'નામંજૂર')}: ${c.rejected || 0}</span></div>`;
  }
  async function decideRemote(id, decision, reason) {
    closeModal();
    toast(L('Saving…', 'સાચવી રહ્યા છીએ…'));
    const r = await api('decide', { adminToken: adminToken(), id, decision, reason: reason || '' });
    if (!r.ok) {
      if (r.error === 'not-admin') { setAdmin(false); location.hash = '#/admin-login'; toast(L('Admin session expired — please log in again', 'એડમિન સત્ર પૂરું થયું — ફરી લોગિન કરો')); return; }
      toast(netErr()); return;
    }
    const p = remoteReqs.find((x) => x.id === id);
    const nm = esc(p ? p.name : '');
    toast(decision === 'approved' ? L(`${nm} approved`, `${nm} મંજૂર`) : L(`${nm} rejected`, `${nm} નામંજૂર`));
    // The applicant on this same browser? Update locally too.
    loadAdminMembers();
    if (S.me && S.me.id === id) { S.me.status = decision; S.me.verified = decision === 'approved'; S.me.rejectReason = reason || ''; if (decision === 'approved') { const i = S.members.findIndex((m) => m.id === id); if (i < 0) S.members.unshift(memberFromMe(S.me)); } save(); }
    loadRemoteJoins();
  }
  function meStatus() { if (!S.me) return 'guest'; return S.me.status || (S.me.verified ? 'approved' : 'pending'); }
  function access() { return isAdmin() ? 'admin' : meStatus() === 'approved' ? 'member' : meStatus(); }
  const hasAccess = () => { const a = access(); return a === 'admin' || a === 'member'; };
  const OPEN_ROUTES = ['', 'register', 'login', 'admin-login'];

  function gateView() {
    const steps = [
      ['idcard', 'Submit your details', 'તમારી વિગતો મોકલો', 'Name, family, native place and contact.', 'નામ, પરિવાર, વતન અને સંપર્ક.'],
      ['shield', 'Samaj admin reviews', 'સમાજ એડમિન ચકાસણી કરે', 'The admin confirms you belong to the Rana Samaj.', 'એડમિન ખાતરી કરે કે તમે રાણા સમાજના સભ્ય છો.'],
      ['check', 'Access opens', 'પ્રવેશ મળે', 'Your digital card, the directory and every module.', 'ડિજિટલ કાર્ડ, ડિરેક્ટરી અને દરેક મોડ્યુલ.']
    ];
    return `
    <section class="hero gate">
      <div class="hero-inner">
        <img class="hero-logo" src="icons/logo.png" alt="${L('Rana Connect logo', 'રાણા કનેક્ટ લોગો')}">
        <span class="eyebrow">${icon('lock', 14)} ${L('Members only', 'ફક્ત સમાજના સભ્યો માટે')}</span>
        <h1>Rana Connect</h1>
        <p class="hero-tag">${L('Connect People. Create Opportunities. Grow Together.', 'લોકોને જોડીએ. તકો સર્જીએ. સાથે મળી આગળ વધીએ.')}</p>
        <p class="hero-values">શિક્ષણ • સંસ્કાર • સહયોગ • પ્રગતિ</p>
        <p class="gate-note">${L('A private platform for members of the Rana Samaj. Existing members log in with their mobile number and PIN. New? Request to join — the Samaj admin reviews every request.', 'રાણા સમાજના સભ્યો માટેનું ખાનગી પ્લેટફોર્મ. સભ્યો મોબાઇલ નંબર અને PIN થી લોગિન કરે. નવા છો? જોડાવાની વિનંતી કરો — સમાજ એડમિન દરેક વિનંતી ચકાસે છે.')}</p>
        <div class="hero-cta">
          <a class="btn btn-light" href="#/login">${icon('lock', 18)} ${L('Member login', 'સભ્ય લોગિન')}</a>
          <a class="btn btn-ghost-light" href="#/register">${icon('idcard', 18)} ${L('New? Request to join', 'નવા છો? જોડાવાની વિનંતી કરો')}</a>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="section-head"><h2>${L('How joining works', 'જોડાવાની પ્રક્રિયા')}</h2></div>
      <ol class="phases">${steps.map((s, i) => `<li class="phase"><span class="phase-no">0${i + 1}</span><strong>${icon(s[0], 18)} ${L(s[1], s[2])}</strong><p>${L(s[3], s[4])}</p></li>`).join('')}</ol>
    </section>
    <section class="section">
      <div class="section-head"><h2>${L('What members get', 'સભ્યોને શું મળે છે')}</h2></div>
      <div class="module-grid">${MODULES.map((m) => `
        <div class="module-card locked" aria-disabled="true">
          <span class="module-ic">${icon(m.ic, 22)}</span><span class="lock-ic">${icon('lock', 14)}</span>
          <strong>${L(m.en, m.gu)}</strong><small>${L(m.sen, m.sgu)}</small>
        </div>`).join('')}</div>
    </section>`;
  }

  function statusView() {
    const me = S.me, st = meStatus();
    const rejected = st === 'rejected';
    const rows = [['Name', 'નામ', me.name], ['Mobile', 'મોબાઇલ', me.phone], ['Native place', 'વતન', me.native || '—'], ['City', 'શહેર', me.city + ', ' + me.country],
      ['Father / guardian', 'પિતા / વાલી', me.fatherName || '—'], ['Profession', 'વ્યવસાય', me.profession || cat(me.category)]];
    return `<section class="card status-card ${rejected ? 'rejected' : ''}">
      <div class="status-ic">${icon(rejected ? 'x' : 'clock', 34)}</div>
      <h1>${rejected ? L('Your request was not approved', 'તમારી વિનંતી મંજૂર થઈ નથી') : L('Your request is under review', 'તમારી વિનંતીની ચકાસણી ચાલુ છે')}</h1>
      <p class="muted">${rejected
        ? L('Reason given by the Samaj admin:', 'સમાજ એડમિને આપેલું કારણ:') + ` <b>${esc(me.rejectReason || '—')}</b>`
        : L('The Samaj admin will verify your details. The app opens for you as soon as your request is approved.', 'સમાજ એડમિન તમારી વિગતો ચકાસશે. વિનંતી મંજૂર થતાં જ એપ તમારા માટે ખુલી જશે.')}</p>
      <ol class="timeline">
        <li class="done">${icon('check', 16)} <span>${L('Request submitted', 'વિનંતી મોકલી')} · ${ago(me.submittedAt || Date.now())}</span></li>
        <li class="${rejected ? 'fail' : 'now'}">${icon(rejected ? 'x' : 'shield', 16)} <span>${rejected ? L('Not approved', 'મંજૂર નથી') : L('Admin review in progress', 'એડમિન ચકાસણી ચાલુ')}</span></li>
        <li>${icon('lock', 16)} <span>${L('Access to Rana Connect', 'રાણા કનેક્ટમાં પ્રવેશ')}</span></li>
      </ol>
      <dl class="details">${rows.map((r) => `<div><dt>${L(r[0], r[1])}</dt><dd>${esc(r[2])}</dd></div>`).join('')}</dl>
      <div class="row-actions center">
        <a class="btn btn-primary" href="#/register">${rejected ? L('Update & resubmit', 'સુધારીને ફરી મોકલો') : L('Edit my details', 'વિગતો સુધારો')}</a>
        <button class="btn btn-text" data-action="logout">${icon('logout', 18)} ${L('Withdraw request', 'વિનંતી પાછી ખેંચો')}</button>
      </div>
    </section>
    ${SYNC && me.notSent ? `<section class="card not-sent">
      <h2>${icon('x', 20)} ${L('Your request has not reached the Samaj admin yet', 'તમારી વિનંતી હજુ સમાજ એડમિન સુધી પહોંચી નથી')}</h2>
      <p class="muted">${L('It was saved only on this phone by an older version of the app. Please send it again — your details are already filled in; just choose a PIN.', 'એપના જૂના વર્ઝને તે ફક્ત આ ફોનમાં સાચવી હતી. કૃપા કરી ફરી મોકલો — તમારી વિગતો ભરેલી છે, ફક્ત PIN પસંદ કરો.')}</p>
      <a class="btn btn-primary" href="#/register">${icon('send', 18)} ${L('Send my request now', 'મારી વિનંતી હમણાં મોકલો')}</a>
    </section>` : ''}
    ${SYNC && !rejected && !me.notSent ? `<p class="sync-row center"><span id="sync-note" class="muted small">${L('Checking for approval… this page updates by itself.', 'મંજૂરી તપાસી રહ્યા છીએ… આ પેજ આપમેળે અપડેટ થશે.')}</span>
      <button class="btn btn-soft btn-sm" data-action="check-now">${icon('refresh', 16)} ${L('Check now', 'હમણાં તપાસો')}</button></p>` : ''}
    <p class="privacy-note center">${icon('shield', 14)} ${SYNC
      ? L('The Samaj admin can approve this from any phone or computer.', 'સમાજ એડમિન કોઈ પણ ફોન કે કમ્પ્યુટર પરથી આ મંજૂર કરી શકે છે.')
      : L('Demo tip: open “Admin login” to review and approve this request.', 'ડેમો ટીપ: આ વિનંતી ચકાસી મંજૂર કરવા “એડમિન લોગિન” ખોલો.') + ` <a href="#/admin-login">${L('Admin login', 'એડમિન લોગિન')}</a>`}</p>`;
  }

  V.login = function () {
    return `${homeBtn()}<section class="card login-card">
      <div class="status-ic">${icon('lock', 32)}</div>
      <h1>${L('Member login', 'સભ્ય લોગિન')}</h1>
      <p class="muted">${L('Use the mobile number and PIN you chose when you joined. Works on any phone or computer.', 'જોડાતી વખતે પસંદ કરેલ મોબાઇલ નંબર અને PIN વાપરો. કોઈ પણ ફોન કે કમ્પ્યુટર પર ચાલે.')}</p>
      <form class="form" data-form="member-login" autocomplete="on">
        <label>${L('Mobile number', 'મોબાઇલ નંબર')}<input name="phone" required inputmode="tel" autocomplete="tel" placeholder="98765 43210"></label>
        <label>${L('PIN (4–6 digits)', 'PIN (4–6 અંક)')}<input name="pin" type="password" required inputmode="numeric" pattern="[0-9]{4,6}" minlength="4" maxlength="6" autocomplete="current-password"></label>
        <div class="row-actions"><button class="btn btn-primary" type="submit">${icon('lock', 18)} ${L('Log in', 'લોગિન')}</button></div>
      </form>
      <p class="muted small login-foot">${L('New to Rana Connect?', 'રાણા કનેક્ટમાં નવા છો?')} <a href="#/register">${L('Request to join', 'જોડાવાની વિનંતી કરો')}</a></p>
      <p class="muted small">${L('Forgot your PIN? Ask the Samaj admin to reset it.', 'PIN ભૂલી ગયા? સમાજ એડમિનને રીસેટ કરવા કહો.')}</p>
    </section>`;
  };

  V.adminLogin = function () {
    return `${homeBtn()}<section class="card login-card">
      <div class="status-ic">${icon('shield', 32)}</div>
      <h1>${L('Admin login', 'એડમિન લોગિન')}</h1>
      <p class="muted">${L('Only the Samaj admin can review and approve join requests.', 'ફક્ત સમાજ એડમિન જ જોડાણ વિનંતીઓ ચકાસી મંજૂર કરી શકે છે.')}</p>
      <form class="form" data-form="admin-login" autocomplete="off">
        <label>${L('Username', 'યુઝરનેમ')}<input name="user" required autocapitalize="none" autocomplete="username"></label>
        <label>${L('Password', 'પાસવર્ડ')}<input name="pass" type="password" required autocomplete="current-password"></label>
        <div class="row-actions"><button class="btn btn-primary" type="submit">${icon('lock', 18)} ${L('Log in', 'લોગિન')}</button></div>
      </form>
    </section>`;
  };

  /* ---- directory */
  function memberCard(m) {
    return `<article class="card member">
      <div class="member-top">
        ${avatar(m.name, 52)}
        <div class="member-id">
          <a href="#/member/${esc(m.id)}" class="member-name">${esc(m.name)}</a>
          <span class="muted">${esc(m.profession)}</span>
          <span class="meta">${icon('pin', 14)} ${esc(m.city)}${m.country !== 'India' ? ', ' + esc(m.country) : ''}</span>
        </div>
        ${verifiedBadge(m.verified)}
      </div>
      <div class="tags">${(m.skills || []).slice(0, 3).map((s) => `<span class="tag">${esc(s)}</span>`).join('')}
        <span class="tag tag-blood">${icon('drop', 12)} ${esc(m.blood)}</span></div>
      <div class="row-actions">
        <a class="btn btn-soft btn-sm" href="#/member/${esc(m.id)}">${L('View profile', 'પ્રોફાઇલ જુઓ')}</a>
        <button class="btn btn-primary btn-sm" data-action="connect" data-name="${esc(m.name)}" data-to="${esc(m.remote ? String(m.id).replace(/^s_/, '') : '')}">${icon('plus', 16)} ${L('Connect', 'જોડાઓ')}</button>
      </div>
    </article>`;
  }

  V.directory = function () {
    const cats = ['All', 'IT', 'Engineering', 'Business', 'Medical', 'Education', 'Finance', 'Legal', 'Student'];
    const cities = ['All'].concat([...new Set(S.members.map((m) => m.city))].sort());
    const list = () => {
      const f = ui.dir;
      const r = S.members.filter((m) => (f.cat === 'All' || m.category === f.cat) && (f.city === 'All' || m.city === f.city) &&
        match(f.q, m.name, m.profession, m.company, m.city, m.country, (m.skills || []).join(' '), m.education));
      return `<p class="result-count">${r.length} ${L('members found', 'સભ્યો મળ્યા')}</p>` +
        (r.length ? `<div class="grid-cards">${r.map(memberCard).join('')}</div>` : empty('No members match your search.', 'તમારી શોધ મુજબ કોઈ સભ્ય મળ્યા નથી.'));
    };
    return pageHead('users', 'People Connect', 'પીપલ કનેક્ટ', 'Know each other by talent, experience and profession — not only by name.', 'એકબીજાને માત્ર નામથી નહીં, પ્રતિભા, અનુભવ અને વ્યવસાયથી ઓળખીએ.',
      `<a class="btn btn-primary" href="#/register">${icon('plus', 18)} ${L('Register', 'નોંધણી')}</a>`) +
      `<div class="toolbar">
        ${searchBox('dir.q', 'dir-list', ui.dir.q, L('Search by name, profession, skill, city…', 'નામ, વ્યવસાય, કૌશલ્ય, શહેર દ્વારા શોધો…'))}
        <label class="select-field">${icon('pin', 16)}<select data-bind="dir.city" data-list="dir-list" aria-label="City">
          ${cities.map((c) => `<option value="${esc(c)}" ${c === ui.dir.city ? 'selected' : ''}>${c === 'All' ? L('All cities', 'બધા શહેરો') : esc(c)}</option>`).join('')}
        </select></label>
      </div>
      ${chips('dir.cat', 'dir-list', cats, ui.dir.cat)}
      ${mount('dir-list', list)}`;
  };

  V.member = function (id) {
    const m = S.members.find((x) => x.id === id);
    if (!m) return empty('Member not found.', 'સભ્ય મળ્યા નથી.');
    const mentor = S.mentors.find((x) => x.memberId === m.id);
    const biz = S.bazaar.find((b) => b.owner === m.name);
    const rows = [
      ['Profession', 'વ્યવસાય', m.profession], ['Organisation', 'સંસ્થા', m.company], ['Education', 'શિક્ષણ', m.education],
      ['City', 'શહેર', m.city + ', ' + m.country], ['Blood group', 'બ્લડ ગ્રુપ', m.blood], ['Family members', 'કુટુંબના સભ્યો', m.family]
    ];
    after.push(() => renderQR($('#member-qr'), `Rana Connect | ${m.name} | ${m.profession} | ${m.city}`));
    return `<div class="back-row">${homeBtn()}<a class="back" href="#/directory">← ${L('Back to directory', 'ડિરેક્ટરી પર પાછા')}</a></div>
      <section class="profile card">
        <div class="profile-head">
          ${avatar(m.name, 84)}
          <div><h1>${esc(m.name)} ${verifiedBadge(m.verified)}</h1>
            <p class="muted">${esc(m.profession)} · ${esc(m.company)}</p>
            <p class="meta">${icon('pin', 14)} ${esc(m.city)}, ${esc(m.country)}</p></div>
        </div>
        <div class="profile-body">
          <dl class="details">${rows.map((r) => `<div><dt>${L(r[0], r[1])}</dt><dd>${esc(r[2])}</dd></div>`).join('')}</dl>
          <div class="mini-card">
            <div id="member-qr" class="qr"></div>
            <small>${L('Scan to save contact', 'સંપર્ક સાચવવા સ્કેન કરો')}</small>
          </div>
        </div>
        <div class="tags">${(m.skills || []).map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>
        <div class="row-actions">
          <button class="btn btn-primary" data-action="connect" data-name="${esc(m.name)}" data-to="${esc(m.remote ? String(m.id).replace(/^s_/, '') : '')}">${icon('plus', 18)} ${L('Connect', 'જોડાઓ')}</button>
          <button class="btn btn-soft" data-action="enquiry" data-name="${esc(m.name)}" data-to="${esc(m.remote ? String(m.id).replace(/^s_/, '') : '')}">${icon('send', 18)} ${L('Message', 'સંદેશ')}</button>
          ${mentor ? `<a class="btn btn-soft" href="#/mentors">${icon('clock', 18)} ${L('Book mentor session', 'મેન્ટર સત્ર બુક કરો')}</a>` : ''}
          ${biz ? `<a class="btn btn-soft" href="#/bazaar">${icon('store', 18)} ${esc(biz.name)}</a>` : ''}
          <button class="btn btn-soft" data-action="share" data-title="${esc(m.name)} — Rana Connect">${icon('share', 18)} ${L('Share', 'શેર')}</button>
        </div>
        <p class="privacy-note">${icon('shield', 14)} ${L('Phone numbers are visible only to verified members in the production version.', 'પ્રોડક્શન વર્ઝનમાં ફોન નંબર ફક્ત ચકાસાયેલ સભ્યોને જ દેખાશે.')}</p>
      </section>`;
  };

  V.global = function () {
    const abroad = S.members.filter((m) => m.country !== 'India');
    const byCountry = {};
    abroad.forEach((m) => { byCountry[m.country] = (byCountry[m.country] || 0) + 1; });
    return pageHead('globe', 'Global Connect', 'ગ્લોબલ કનેક્ટ', 'Members living abroad stay connected with their roots — and guide the next generation.', 'વિદેશમાં રહેતા સભ્યો સમાજ સાથે જોડાયેલા રહે અને નવી પેઢીને માર્ગદર્શન આપે.') +
      `<div class="country-row">${Object.keys(byCountry).map((c) => `<div class="country"><strong>${byCountry[c]}</strong><span>${esc(c)}</span></div>`).join('')}
        <div class="country add"><strong>+</strong><span>${L('More countries soon', 'વધુ દેશો જલ્દી')}</span></div></div>
       <div class="grid-cards">${abroad.map(memberCard).join('')}</div>`;
  };

  /* ---- registration & card */
  V.register = function () {
    const me = S.me || {};
    const bloods = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
    const cats = ['IT', 'Engineering', 'Business', 'Medical', 'Education', 'Finance', 'Legal', 'Student', 'Other'];
    const approved = meStatus() === 'approved';
    return pageHead('idcard', approved ? 'Edit your profile' : S.me ? 'Edit your join request' : 'Request to join Rana Connect',
      approved ? 'પ્રોફાઇલ સુધારો' : S.me ? 'જોડાણ વિનંતી સુધારો' : 'રાણા કનેક્ટમાં જોડાવાની વિનંતી',
      'For members of the Rana Samaj. The Samaj admin reviews every request before access is given.', 'રાણા સમાજના સભ્યો માટે. પ્રવેશ આપતા પહેલાં સમાજ એડમિન દરેક વિનંતી ચકાસે છે.') +
      `<form class="card form" data-form="register">
        <div class="form-grid">
          <label>${L('Full name', 'પૂરું નામ')} *<input name="name" required value="${esc(me.name)}" placeholder="${L('e.g. Rahul Rana', 'દા.ત. રાહુલ રાણા')}"></label>
          <label>${L('Mobile number', 'મોબાઇલ નંબર')} *<input name="phone" required inputmode="tel" minlength="8" maxlength="16" value="${esc(me.phone)}" placeholder="98765 43210"></label>
          <label>${L('Father’s / guardian’s name', 'પિતા / વાલીનું નામ')} *<input name="fatherName" required value="${esc(me.fatherName)}"></label>
          <label>${L('Native place (vatan)', 'વતન (મૂળ ગામ)')} *<input name="native" required value="${esc(me.native)}" placeholder="${L('e.g. Jhagadia', 'દા.ત. ઝઘડિયા')}"></label>
          <label>${L('City / village', 'શહેર / ગામ')} *<input name="city" required value="${esc(me.city)}" placeholder="Bharuch"></label>
          <label>${L('Country', 'દેશ')}<input name="country" value="${esc(me.country || 'India')}"></label>
          <label>${L('Profession', 'વ્યવસાય')}<input name="profession" value="${esc(me.profession)}" placeholder="${L('e.g. Software Engineer', 'દા.ત. સોફ્ટવેર એન્જિનિયર')}"></label>
          <label>${L('Field', 'ક્ષેત્ર')}<select name="category">${cats.map((c) => `<option value="${c}" ${me.category === c ? 'selected' : ''}>${esc(cat(c))}</option>`).join('')}</select></label>
          <label>${L('Organisation / college', 'સંસ્થા / કોલેજ')}<input name="company" value="${esc(me.company)}"></label>
          <label>${L('Education', 'શિક્ષણ')}<input name="education" value="${esc(me.education)}"></label>
          <label>${L('Blood group', 'બ્લડ ગ્રુપ')}<select name="blood">${bloods.map((b) => `<option ${me.blood === b ? 'selected' : ''}>${b}</option>`).join('')}</select></label>
          <label>${L('Family members', 'કુટુંબના સભ્યો')}<input name="family" type="number" min="1" max="30" value="${esc(me.family || 4)}"></label>
          <label class="span-2">${L('Skills (comma separated)', 'કૌશલ્ય (અલ્પવિરામથી અલગ)')}<input name="skills" value="${esc((me.skills || []).join(', '))}" placeholder="Java, Teaching, Accounting"></label>
          <label class="span-2">${L('Reference: a Samaj member who knows you (optional)', 'સંદર્ભ: તમને ઓળખતા સમાજના સભ્ય (વૈકલ્પિક)')}<input name="reference" value="${esc(me.reference)}" placeholder="${L('Name and city', 'નામ અને શહેર')}"></label>
          ${SYNC && !approved ? `<label>${L('Choose a PIN (4–6 digits)', 'PIN પસંદ કરો (4–6 અંક)')}${S.me ? '' : ' *'}<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,6}" minlength="4" maxlength="6" ${S.me ? '' : 'required'} autocomplete="new-password" placeholder="${S.me ? L('Leave empty to keep your PIN', 'જૂનો PIN રાખવા ખાલી રાખો') : '••••'}"></label>
          <label>${L('Confirm PIN', 'PIN ફરી લખો')}${S.me ? '' : ' *'}<input name="pin2" type="password" inputmode="numeric" pattern="[0-9]{4,6}" minlength="4" maxlength="6" ${S.me ? '' : 'required'} autocomplete="new-password"></label>
          <p class="muted small span-2">${icon('lock', 13)} ${L('You will log in with your mobile number and this PIN on any phone or computer.', 'કોઈ પણ ફોન કે કમ્પ્યુટર પર તમે મોબાઇલ નંબર અને આ PIN થી લોગિન કરશો.')}</p>` : ''}
        </div>
        <label class="check"><input type="checkbox" name="donor" ${me.donor ? 'checked' : ''}> ${L('I am willing to be listed as a blood donor', 'હું રક્તદાતા તરીકે નોંધાવા તૈયાર છું')}</label>
        <label class="check"><input type="checkbox" name="consent" required ${S.me ? 'checked' : ''}> ${L('I agree to share my profile with verified Samaj members.', 'હું મારી પ્રોફાઇલ ચકાસાયેલ સમાજ સભ્યો સાથે શેર કરવા સંમત છું.')} *</label>
        <div class="row-actions">
          <button class="btn btn-primary" type="submit">${icon('check', 18)} ${approved ? L('Save changes', 'ફેરફાર સાચવો') : L('Submit join request', 'જોડાણ વિનંતી મોકલો')}</button>
          ${S.me ? '' : `<button class="btn btn-soft" type="button" data-action="fill-sample">${L('Fill sample details', 'નમૂનાની વિગતો ભરો')}</button>`}
        </div>
      </form>`;
  };

  function cardHTML(me) {
    return `<div class="member-card" id="member-card">
      <div class="mc-top">
        <img class="mc-logo" src="icons/logo-128.png" alt="">
        <div><strong>Rana Connect</strong><small>${L('Digital Membership Card', 'ડિજિટલ સભ્યપદ કાર્ડ')}</small></div>
        <span class="mc-status">${me.verified ? L('VERIFIED', 'ચકાસાયેલ') : L('VERIFICATION PENDING', 'ચકાસણી બાકી')}</span>
      </div>
      <div class="mc-body">
        ${avatar(me.name, 64)}
        <div class="mc-info">
          <strong class="mc-name">${esc(me.name)}</strong>
          <span>${esc(me.profession || cat(me.category))}</span>
          <span>${icon('pin', 13)} ${esc(me.city)}, ${esc(me.country)}</span>
        </div>
        <div class="qr" id="card-qr"></div>
      </div>
      <div class="mc-foot">
        <div><small>${L('Member ID', 'સભ્ય ID')}</small><strong>${esc(me.memberNo)}</strong></div>
        <div><small>${L('Blood', 'બ્લડ')}</small><strong>${esc(me.blood)}</strong></div>
        <div><small>${L('Since', 'સભ્ય વર્ષ')}</small><strong>${esc(me.since)}</strong></div>
      </div>
    </div>`;
  }

  V.card = function () {
    if (!S.me) {
      return pageHead('idcard', 'Digital membership card', 'ડિજિટલ સભ્યપદ કાર્ડ', 'Register to get your card.', 'કાર્ડ મેળવવા નોંધણી કરો.') +
        `<div class="card center"><p>${L('You have not registered yet.', 'તમે હજુ નોંધણી કરી નથી.')}</p>
        <a class="btn btn-primary" href="#/register">${L('Register now', 'હમણાં નોંધણી કરો')}</a></div>`;
    }
    const me = S.me;
    after.push(() => renderQR($('#card-qr'), `RANA CONNECT MEMBER\n${me.name}\nID: ${me.memberNo}\n${me.profession || ''}\n${me.city}, ${me.country}\nBlood: ${me.blood}`));
    return pageHead('idcard', 'Your digital membership card', 'તમારું ડિજિટલ સભ્યપદ કાર્ડ', 'Share it with anyone — the QR code carries your public details.', 'કોઈની સાથે પણ શેર કરો — QR કોડમાં તમારી જાહેર વિગતો છે.') +
      `<div class="card-stage">${cardHTML(me)}</div>
      <div class="row-actions center">
        <button class="btn btn-primary" data-action="print">${icon('printer', 18)} ${L('Print / Save PDF', 'પ્રિન્ટ / PDF')}</button>
        <button class="btn btn-soft" data-action="share" data-title="${esc(me.name)} — Rana Connect">${icon('share', 18)} ${L('Share', 'શેર')}</button>
        <a class="btn btn-soft" href="#/register">${L('Edit profile', 'પ્રોફાઇલ સુધારો')}</a>
        ${SYNC ? `<button class="btn btn-text" data-action="member-logout">${icon('logout', 18)} ${L('Log out', 'લોગઆઉટ')}</button>`
          : `<button class="btn btn-text" data-action="logout">${icon('logout', 18)} ${L('Remove my demo profile', 'મારી ડેમો પ્રોફાઇલ દૂર કરો')}</button>`}
      </div>
      <p class="privacy-note center">${icon('shield', 14)} ${L('Membership approved by the Samaj admin.', 'સભ્યપદ સમાજ એડમિન દ્વારા મંજૂર.')}</p>`;
  };

  /* QR: real code when the qrcodejs library loaded; otherwise a decorative pattern. */
  function renderQR(el, text) {
    if (!el) return;
    el.innerHTML = '';
    if (window.QRCode) {
      try {
        new window.QRCode(el, { text: text, width: 220, height: 220, colorDark: '#0b2740', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.M });
        el.title = '';
        return;
      } catch (e) { el.innerHTML = ''; }
    }
    const n = 25; let seed = hue(text) * 7919 + text.length; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const fill = (x, y) => { for (const [a, b] of [[0, 0], [n - 7, 0], [0, n - 7]]) { if (x >= a && x < a + 7 && y >= b && y < b + 7) { const dx = x - a, dy = y - b; return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4); } } return rnd() > 0.52; };
    let rects = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (fill(x, y)) rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    el.innerHTML = `<svg viewBox="-1 -1 ${n + 2} ${n + 2}" shape-rendering="crispEdges"><rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" fill="#fff"/><g fill="#0b2740">${rects}</g></svg>`;
    el.title = L('Sample QR (offline)', 'નમૂના QR (ઓફલાઇન)');
  }

  /* ---- feed */
  function postCard(p) {
    return `<article class="card post">
      <header class="post-head">${avatar(p.author, 40)}
        <div><strong>${esc(p.author)}</strong><small class="muted">${esc(p.role)} · ${ago(p.ts)}</small></div>
        <span class="badge badge-cat cat-${esc(p.category)}">${esc(cat(p.category))}</span></header>
      <h3>${esc(p.title)}</h3>
      ${p.body ? `<p>${esc(p.body)}</p>` : ''}
      ${p.image ? `<img class="post-img" src="${esc(p.image)}" alt="${L('Photo shared with the post', 'પોસ્ટ સાથેનો ફોટો')}" loading="lazy">` : ''}
      <footer class="post-actions">
        <button class="pa ${p.liked ? 'on' : ''}" data-action="helpful" data-id="${esc(p.id)}">${icon('thumb', 16)} ${L('Helpful', 'ઉપયોગી')} · ${p.helpful}</button>
        ${p.remote && p.ownerId === myId() ? `<button class="pa" data-action="delete-own" data-coll="post" data-id="${esc(p.id)}">${icon('x', 16)} ${L('Delete', 'કાઢી નાખો')}</button>`
          : `<button class="pa" data-action="enquiry" data-name="${esc(p.author)}" data-to="${esc(p.ownerId || '')}" data-about="${esc(p.title)}">${icon('send', 16)} ${L('Reply', 'જવાબ')}</button>`}
        <button class="pa ${p.saved ? 'on' : ''}" data-action="save-post" data-id="${esc(p.id)}">${icon('bookmark', 16)} ${p.saved ? L('Saved', 'સાચવ્યું') : L('Save', 'સાચવો')}</button>
        <button class="pa" data-action="share" data-title="${esc(p.title)}">${icon('share', 16)} ${L('Share', 'શેર')}</button>
      </footer>
    </article>`;
  }

  const photoPreview = (src) => `<div class="pp"><img src="${esc(src)}" alt=""><button type="button" class="icon-btn" data-action="remove-photo" aria-label="Remove photo">${icon('x', 16)}</button></div>`;
  V.feed = function () {
    const cats = ['All', 'Business', 'Jobs', 'Education', 'Social'];
    const list = () => {
      const r = S.posts.filter((p) => ui.feed.cat === 'All' || p.category === ui.feed.cat);
      return r.length ? `<div class="stack">${r.map(postCard).join('')}</div>` : empty('No posts in this category yet.', 'આ વિભાગમાં હજુ કોઈ પોસ્ટ નથી.');
    };
    const who = S.me ? S.me.name : L('Guest', 'મહેમાન');
    return pageHead('feed', 'Ask Rana Connect', 'આસ્ક રાણા કનેક્ટ', 'Post what you need, what you offer and how you can help.', 'તમારી જરૂરિયાત, ઓફર અને તમે કેવી રીતે મદદ કરી શકો તે લખો.') +
      `<div class="feed-layout"><div>
        <form class="card composer" data-form="post">
          <div class="composer-top">${avatar(who, 40)}<input name="title" required maxlength="90" placeholder="${L('What do you need or offer?', 'તમારે શું જોઈએ છે કે શું આપી શકો?')}"></div>
          <textarea name="body" rows="2" maxlength="400" placeholder="${L('Add details (optional)', 'વિગતો ઉમેરો (વૈકલ્પિક)')}"></textarea>
          <div id="photo-preview" class="photo-preview">${pendingPhoto ? photoPreview(pendingPhoto) : ''}</div>
          <div class="composer-foot">
            <label class="btn btn-soft btn-sm photo-btn">${icon('camera', 16)} ${L('Photo', 'ફોટો')}<input type="file" name="photo" accept="image/*" hidden></label>
            <select name="category" aria-label="Category">${cats.slice(1).map((c) => `<option value="${c}">${esc(cat(c))}</option>`).join('')}</select>
            <button class="btn btn-primary btn-sm" type="submit">${icon('send', 16)} ${L('Post', 'પોસ્ટ કરો')}</button>
          </div>
        </form>
        ${chips('feed.cat', 'feed-list', cats, ui.feed.cat)}
        ${mount('feed-list', list)}
      </div>
      <aside class="stack side">
        <div class="card"><h3 class="card-title">${icon('bookmark', 18)} ${L('Saved posts', 'સાચવેલી પોસ્ટ')}</h3>
          ${mount('saved-list', () => { const s = S.posts.filter((p) => p.saved); return s.length ? `<ul class="plain">${s.map((p) => `<li>${esc(p.title)}</li>`).join('')}</ul>` : `<p class="muted small">${L('Tap “Save” on any post.', 'કોઈપણ પોસ્ટ પર “સાચવો” દબાવો.')}</p>`; })}</div>
        <div class="card"><h3 class="card-title">${icon('sparkle', 18)} ${L('Why a community feed?', 'સમુદાય ફીડ શા માટે?')}</h3>
          <p class="muted small">${L('Like a community-specific LinkedIn: a student finds a mentor, an industrialist finds a supplier, a family finds a blood donor — within our own trusted network.', 'સમાજ માટેનું LinkedIn: વિદ્યાર્થીને મેન્ટર, ઉદ્યોગપતિને સપ્લાયર અને પરિવારને રક્તદાતા — આપણા જ વિશ્વસનીય નેટવર્કમાં.')}</p></div>
      </aside></div>`;
  };

  /* ---- bazaar */
  const BZ_IC = { Food: 'heart', Fashion: 'sparkle', Industrial: 'factory', Services: 'briefcase', 'Home business': 'home', Health: 'shield' };
  V.bazaar = function () {
    const cats = ['All', 'Food', 'Fashion', 'Home business', 'Services', 'Industrial', 'Health'];
    const list = () => {
      const r = S.bazaar.filter((b) => (ui.bazaar.cat === 'All' || b.category === ui.bazaar.cat) && match(ui.bazaar.q, b.name, b.owner, b.desc, b.city, b.category))
        .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
      return r.length ? `<div class="grid-cards">${r.map((b) => `
        <article class="card biz">
          <div class="biz-tile" style="--h:${hue(b.category) }">${icon(BZ_IC[b.category] || 'store', 28)}
            ${b.featured ? `<span class="ribbon">${L('Featured', 'ફીચર્ડ')}</span>` : ''}</div>
          <div class="biz-body">
            <h3>${esc(b.name)} ${b.premium ? `<span class="badge badge-prem">${icon('star', 11)} ${L('Premium', 'પ્રીમિયમ')}</span>` : ''} ${b.pendingVerify ? `<span class="badge badge-wait">${L('Awaiting verification', 'ચકાસણી બાકી')}</span>` : ''}</h3>
            <p class="muted small">${esc(b.owner)} · ${icon('pin', 12)} ${esc(b.city)}</p>
            <p>${esc(b.desc)}</p>
            <div class="biz-foot"><strong>${esc(b.price)}</strong><span class="tag">${esc(cat(b.category))}</span></div>
            <div class="row-actions">
              <button class="btn btn-primary btn-sm" data-action="enquiry" data-name="${esc(b.name)}" data-to="${esc(b.ownerId || '')}" data-about="${esc(b.name)}">${icon('send', 16)} ${L('Enquire', 'પૂછપરછ')}</button>
              <button class="btn btn-soft btn-sm" data-action="share" data-title="${esc(b.name)}">${icon('share', 16)}</button>
              ${b.remote && b.ownerId === myId() ? `<button class="btn btn-text btn-sm" data-action="delete-own" data-coll="bazaar" data-id="${esc(b.id)}">${icon('x', 14)} ${L('Delete', 'કાઢી નાખો')}</button>` : ''}
            </div>
          </div>
        </article>`).join('')}</div>` : empty('No businesses found.', 'કોઈ વ્યવસાય મળ્યો નથી.');
    };
    return pageHead('store', 'Rana Bazaar', 'રાણા બજાર', 'Products and services from community businesses, home-based businesses and service providers.', 'સમાજના વ્યવસાયો, ગૃહઉદ્યોગ અને સેવા પ્રદાતાઓના ઉત્પાદનો અને સેવાઓ.',
      `<button class="btn btn-primary" data-action="add-business">${icon('plus', 18)} ${L('List your business', 'તમારો વ્યવસાય ઉમેરો')}</button>`) +
      `<div class="toolbar">${searchBox('bazaar.q', 'bz-list', ui.bazaar.q, L('Search cakes, sarees, GST, electricals…', 'કેક, સાડી, GST, ઇલેક્ટ્રિકલ શોધો…'))}</div>
      ${chips('bazaar.cat', 'bz-list', cats, ui.bazaar.cat)}
      ${mount('bz-list', list)}`;
  };

  /* ---- industry */
  V.industry = function () {
    const tab = ui.ind.tab;
    const tabs = `<div class="tabs">
      <button class="tab ${tab === 'req' ? 'active' : ''}" data-action="tab" data-bind="ind.tab" data-val="req">${L('Requirements', 'જરૂરિયાતો')} <span class="count">${S.requirements.length}</span></button>
      <button class="tab ${tab === 'ven' ? 'active' : ''}" data-action="tab" data-bind="ind.tab" data-val="ven">${L('Vendors & suppliers', 'વેન્ડર્સ અને સપ્લાયર્સ')} <span class="count">${S.vendors.length}</span></button></div>`;
    let body;
    if (tab === 'req') {
      body = `<div class="stack">${S.requirements.map((r) => `
        <article class="card req">
          <div class="req-head"><span class="badge badge-cat">${esc(cat(r.category))}</span><small class="muted">${ago(r.ts)}</small></div>
          <h3>${esc(r.title)}</h3>
          <p class="muted small">${esc(r.by)} · ${esc(r.company)} · ${icon('pin', 12)} ${esc(r.city)}</p>
          <p>${esc(r.desc)}</p>
          <div class="kv"><span>${L('Quantity', 'જથ્થો')}: <b>${esc(r.qty)}</b></span><span>${L('Deadline', 'છેલ્લી તારીખ')}: <b>${esc(r.deadline)}</b></span><span>${L('Quotations', 'ક્વોટેશન')}: <b>${r.quotes}</b></span></div>
          <div class="row-actions">${r.remote && r.ownerId === myId() ? `<span class="muted small">${L('Your requirement — quotations arrive in Messages', 'તમારી જરૂરિયાત — ક્વોટેશન સંદેશાઓમાં આવશે')}</span>`
            : `<button class="btn btn-sm ${r.quoted ? 'btn-soft' : 'btn-primary'}" data-action="quote" data-id="${esc(r.id)}">${r.quoted ? icon('check', 16) + ' ' + L('Quotation sent', 'ક્વોટેશન મોકલ્યું') : icon('rupee', 16) + ' ' + L('Send quotation', 'ક્વોટેશન મોકલો')}</button>`}
            ${r.remote && r.ownerId === myId() ? `<button class="btn btn-text btn-sm" data-action="delete-own" data-coll="requirement" data-id="${esc(r.id)}">${icon('x', 14)} ${L('Delete', 'કાઢી નાખો')}</button>` : ''}</div>
        </article>`).join('')}</div>`;
    } else {
      const cats = ['All', 'Electrical', 'Mechanical', 'Fabrication', 'Chemicals', 'Safety', 'Logistics'];
      const list = () => {
        const r = S.vendors.filter((v) => (ui.ind.cat === 'All' || v.category === ui.ind.cat) && match(ui.ind.q, v.name, v.products, v.city));
        return r.length ? `<div class="grid-cards">${r.map((v) => `
          <article class="card vendor">
            <div class="member-top"><span class="module-ic">${icon('factory', 20)}</span>
              <div class="member-id"><strong>${esc(v.name)}</strong><span class="meta">${icon('pin', 13)} ${esc(v.city)} · ${esc(cat(v.category))}</span></div>
              ${verifiedBadge(v.verified)}</div>
            <p>${esc(v.products)}</p>
            <div class="rating">${v.rating ? icon('star', 14) + ' ' + Number(v.rating).toFixed(1) : `<span class="tag">${L('New', 'નવું')}</span>`}</div>
            <div class="row-actions"><button class="btn btn-primary btn-sm" data-action="enquiry" data-name="${esc(v.name)}" data-to="${esc(v.ownerId || '')}" data-about="${L('Quotation request', 'ક્વોટેશન વિનંતી')}">${L('Request quote', 'ક્વોટ માંગો')}</button>
            ${v.remote && v.ownerId === myId() ? `<button class="btn btn-text btn-sm" data-action="delete-own" data-coll="vendor" data-id="${esc(v.id)}">${icon('x', 14)} ${L('Delete', 'કાઢી નાખો')}</button>` : ''}</div>
          </article>`).join('')}</div>` : empty('No vendors found.', 'કોઈ વેન્ડર મળ્યા નથી.');
      };
      body = `<div class="toolbar">${searchBox('ind.q', 'ven-list', ui.ind.q, L('Search pumps, cables, PPE, transport…', 'પંપ, કેબલ, PPE, ટ્રાન્સપોર્ટ શોધો…'))}</div>
        ${chips('ind.cat', 'ven-list', cats, ui.ind.cat)}${mount('ven-list', list)}`;
    }
    return pageHead('factory', 'Industry Connect', 'ઉદ્યોગ કનેક્ટ', 'Business requirement exchange — post needs, find suppliers, receive quotations.', 'બિઝનેસ જરૂરિયાત એક્સચેન્જ — જરૂરિયાત મૂકો, સપ્લાયર શોધો, ક્વોટેશન મેળવો.',
      `<button class="btn btn-primary" data-action="add-requirement">${icon('plus', 18)} ${L('Post requirement', 'જરૂરિયાત મૂકો')}</button>
       <button class="btn btn-soft" data-action="add-vendor">${icon('factory', 18)} ${L('List as vendor', 'વેન્ડર તરીકે નોંધાવો')}</button>`) + tabs + body;
  };

  /* ---- careers */
  V.careers = function () {
    const types = ['All', 'Full-time', 'Internship', 'Part-time', 'Referral'];
    const list = () => {
      const r = S.jobs.filter((j) => (ui.jobs.type === 'All' || j.type === ui.jobs.type) && match(ui.jobs.q, j.title, j.company, j.city, j.skills.join(' ')));
      return r.length ? `<div class="stack">${r.map((j) => `
        <article class="card job">
          <div class="job-main">
            <span class="module-ic">${icon('briefcase', 20)}</span>
            <div><h3>${esc(j.title)}</h3>
              <p class="muted small">${esc(j.company)} · ${icon('pin', 12)} ${esc(j.city)}</p>
              <div class="kv"><span>${icon('clock', 13)} ${esc(j.exp)}</span><span>${icon('rupee', 13)} ${esc(j.salary)}</span></div>
              <div class="tags">${j.skills.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>
              <p class="muted small">${L('Posted by', 'પોસ્ટ કરનાર')} ${esc(j.postedBy)} · ${ago(j.ts)}</p></div>
            <span class="badge badge-cat cat-${esc(j.type)}">${esc(cat(j.type))}</span>
          </div>
          <div class="row-actions">${j.remote && j.ownerId === myId() ? `<span class="muted small">${L('Your job post — applications arrive in Messages', 'તમારી નોકરી — અરજીઓ સંદેશાઓમાં આવશે')}</span>`
            : `<button class="btn btn-sm ${j.applied ? 'btn-soft' : 'btn-primary'}" data-action="apply" data-id="${esc(j.id)}">${j.applied ? icon('check', 16) + ' ' + L('Applied', 'અરજી કરી') : j.type === 'Referral' ? L('Ask for referral', 'રેફરલ માંગો') : L('Apply', 'અરજી કરો')}</button>`}
          <button class="btn btn-soft btn-sm" data-action="share" data-title="${esc(j.title)}">${icon('share', 16)}</button>
          ${j.remote && j.ownerId === myId() ? `<button class="btn btn-text btn-sm" data-action="delete-own" data-coll="job" data-id="${esc(j.id)}">${icon('x', 14)} ${L('Delete', 'કાઢી નાખો')}</button>` : ''}</div>
        </article>`).join('')}</div>` : empty('No jobs match.', 'કોઈ નોકરી મળી નથી.');
    };
    return pageHead('briefcase', 'Career & Jobs', 'કારકિર્દી અને નોકરી', 'Jobs, internships and referrals from within our community.', 'સમાજની અંદરથી નોકરી, ઇન્ટર્નશિપ અને રેફરલ.',
      `<button class="btn btn-primary" data-action="add-job">${icon('plus', 18)} ${L('Post a job', 'નોકરી મૂકો')}</button>`) +
      `<div class="toolbar">${searchBox('jobs.q', 'job-list', ui.jobs.q, L('Search role, company, skill, city…', 'પદ, કંપની, કૌશલ્ય, શહેર શોધો…'))}</div>
      ${chips('jobs.type', 'job-list', types, ui.jobs.type)}${mount('job-list', list)}
      ${S.applications.length ? `<p class="muted small">${icon('check', 14)} ${L('You have applied to', 'તમે અરજી કરી છે')} ${S.applications.length} ${L('job(s).', 'નોકરી(ઓ)માં.')}</p>` : ''}`;
  };

  /* ---- education */
  V.education = function () {
    const tab = ui.edu.tab;
    const tabs = `<div class="tabs">
      <button class="tab ${tab === 'sch' ? 'active' : ''}" data-action="tab" data-bind="edu.tab" data-val="sch">${L('Scholarships', 'શિષ્યવૃત્તિ')}</button>
      <button class="tab ${tab === 'abroad' ? 'active' : ''}" data-action="tab" data-bind="edu.tab" data-val="abroad">${L('Study abroad', 'વિદેશ અભ્યાસ')}</button>
      <button class="tab ${tab === 'guide' ? 'active' : ''}" data-action="tab" data-bind="edu.tab" data-val="guide">${L('Career guidance', 'કારકિર્દી માર્ગદર્શન')}</button></div>`;
    let body = '';
    if (tab === 'sch') {
      body = `<div class="grid-cards">${S.scholarships.map((s) => `
        <article class="card sch">
          <div class="sch-head"><span class="module-ic">${icon('award', 20)}</span><span class="badge badge-cat">${esc(cat(s.kind))}</span></div>
          <h3>${esc(s.title)}</h3>
          <p class="sch-amt">${esc(s.amount)}</p>
          <p class="muted small">${esc(s.provider)}</p>
          <p>${esc(s.eligibility)}</p>
          <div class="kv"><span>${L('Deadline', 'છેલ્લી તારીખ')}: <b>${esc(s.deadline)}</b></span><span>${L('Seats', 'બેઠકો')}: <b>${s.seats}</b></span></div>
          <div class="row-actions"><button class="btn btn-primary btn-sm" data-action="apply-sch" data-id="${esc(s.id)}">${L('Apply', 'અરજી કરો')}</button></div>
        </article>`).join('')}</div>
        <p class="privacy-note">${icon('shield', 14)} ${L('Scholarship names and amounts are proposals for the committee to decide.', 'શિષ્યવૃત્તિના નામ અને રકમ સમિતિના નિર્ણય માટેના પ્રસ્તાવ છે.')}</p>`;
    } else if (tab === 'abroad') {
      const countries = [['Canada', 'કેનેડા', 'PG diplomas, Master’s, work permits'], ['UK', 'યુકે', '1-year Master’s, nursing pathway'], ['Australia', 'ઓસ્ટ્રેલિયા', 'IT & engineering Master’s'], ['USA', 'અમેરિકા', 'MS, STEM OPT'], ['Germany', 'જર્મની', 'Low-tuition public universities']];
      body = `<div class="grid-cards">${countries.map((c) => {
        const n = S.members.filter((m) => m.country === c[0]).length;
        return `<article class="card abroad"><span class="module-ic">${icon('globe', 20)}</span>
          <h3>${L(c[0], c[1])}</h3><p class="muted">${esc(c[2])}</p>
          <p class="small">${n ? `${n} ${L('community member(s) there can guide you', 'સભ્ય(ો) ત્યાંથી માર્ગદર્શન આપી શકે છે')}` : L('Members joining soon', 'સભ્યો જલ્દી જોડાશે')}</p>
          <div class="row-actions">${n ? `<a class="btn btn-soft btn-sm" href="#/global">${L('Meet members', 'સભ્યોને મળો')}</a>` : ''}
          <a class="btn btn-primary btn-sm" href="#/mentors">${L('Book guidance', 'માર્ગદર્શન બુક કરો')}</a></div></article>`;
      }).join('')}</div>`;
    } else {
      const guides = [
        ['After Class 10', 'ધોરણ 10 પછી', 'Science, Commerce, Arts, Diploma or ITI — how to choose.', 'સાયન્સ, કોમર્સ, આર્ટ્સ, ડિપ્લોમા કે ITI — કેવી રીતે પસંદ કરવું.'],
        ['After Class 12 Science', 'ધોરણ 12 સાયન્સ પછી', 'Engineering (GUJCET/JEE), Medical (NEET), Pharmacy, B.Sc.', 'એન્જિનિયરિંગ (GUJCET/JEE), મેડિકલ (NEET), ફાર્મસી, B.Sc.'],
        ['After Class 12 Commerce', 'ધોરણ 12 કોમર્સ પછી', 'CA, CS, CMA, BBA, B.Com and banking.', 'CA, CS, CMA, BBA, B.Com અને બેંકિંગ.'],
        ['Government jobs', 'સરકારી નોકરી', 'GPSC, UPSC, banking, railway and police exams.', 'GPSC, UPSC, બેંકિંગ, રેલવે અને પોલીસ પરીક્ષાઓ.']
      ];
      body = `<div class="grid-cards">${guides.map((g) => `<article class="card"><span class="module-ic">${icon('bulb', 20)}</span>
        <h3>${L(g[0], g[1])}</h3><p class="muted">${L(g[2], g[3])}</p>
        <a class="link" href="#/mentors">${L('Talk to a mentor', 'મેન્ટર સાથે વાત કરો')} ${icon('arrow', 14)}</a></article>`).join('')}</div>`;
    }
    return pageHead('cap', 'Education Connect', 'શિક્ષણ કનેક્ટ', 'Scholarships, study abroad and career guidance for our students.', 'આપણા વિદ્યાર્થીઓ માટે શિષ્યવૃત્તિ, વિદેશ અભ્યાસ અને કારકિર્દી માર્ગદર્શન.') + tabs + body;
  };

  /* ---- mentors */
  V.mentors = function () {
    const mine = S.bookings;
    const forMe = recList('booking').filter((r) => r.toId && r.toId === myId());
    const amMentor = S.mentors.some((m) => m.remote && m.ownerId === myId());
    return pageHead('mentor', 'Book a Mentor', 'મેન્ટર બુક કરો', 'Request a 15- or 30-minute guidance session with experienced professionals.', 'અનુભવી વ્યાવસાયિકો સાથે 15 કે 30 મિનિટનું માર્ગદર્શન સત્ર બુક કરો.',
      `<button class="btn ${amMentor ? 'btn-soft' : 'btn-primary'}" data-action="become-mentor">${icon('mentor', 18)} ${amMentor ? L('Edit my mentor profile', 'મારી મેન્ટર પ્રોફાઇલ') : L('Become a mentor', 'મેન્ટર બનો')}</button>`) +
      (forMe.length ? `<div class="card highlight"><h3 class="card-title">${icon('clock', 18)} ${L('Session requests for you', 'તમારા માટે સત્રની વિનંતીઓ')} <span class="count">${forMe.length}</span></h3>
        <ul class="plain">${forMe.map((r) => `<li><b>${esc(r.data.name || r.ownerName)}</b> — ${esc(r.data.date)} · ${esc(r.data.slot)} · ${esc(r.data.mins)} ${L('min', 'મિનિટ')}<br><span class="muted small">${esc(r.data.q)}${r.data.phone ? ' · ' + icon('phone', 12) + ' ' + esc(r.data.phone) : ''}</span>
          <button class="btn btn-text btn-sm" data-action="enquiry" data-name="${esc(r.data.name || r.ownerName)}" data-to="${esc(r.owner)}" data-about="${L('Mentor session', 'મેન્ટર સત્ર')} — ${esc(r.data.date)}">${icon('send', 14)} ${L('Reply', 'જવાબ')}</button></li>`).join('')}</ul></div>` : '') +
      (mine.length ? `<div class="card highlight"><h3 class="card-title">${icon('calendar', 18)} ${L('My bookings', 'મારા બુકિંગ')}</h3>
        <ul class="plain">${mine.map((b) => `<li><b>${esc(b.mentor)}</b> — ${esc(b.date)} · ${esc(b.slot)} · ${b.mins} ${L('min', 'મિનિટ')} <span class="badge badge-wait">${L('Requested', 'વિનંતી મોકલી')}</span></li>`).join('')}</ul></div>` : '') +
      `<div class="grid-cards">${S.mentors.map((m) => `
        <article class="card mentor">
          <div class="member-top">${avatar(m.name, 52)}
            <div class="member-id"><a class="member-name" href="#/member/${esc(m.memberId)}">${esc(m.name)}</a><span class="muted">${esc(m.title)}</span>
            <span class="meta">${icon('pin', 13)} ${esc(m.city)}</span></div></div>
          <div class="tags">${m.topics.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          <div class="kv">${m.rating ? `<span class="rating">${icon('star', 14)} ${Number(m.rating).toFixed(1)}</span><span>${m.sessions} ${L('sessions', 'સત્રો')}</span>` : `<span class="tag">${L('New mentor', 'નવા મેન્ટર')}</span>`}<span>${esc(m.langs || '')}</span></div>
          <div class="row-actions">${m.remote && m.ownerId === myId() ? `<span class="muted small">${L('This is you', 'આ તમે છો')}</span>` : ''}
            <button class="btn btn-soft btn-sm" data-action="book" data-id="${esc(m.id)}" data-mins="15">${icon('clock', 16)} 15 ${L('min', 'મિનિટ')}</button>
            <button class="btn btn-primary btn-sm" data-action="book" data-id="${esc(m.id)}" data-mins="30">${icon('clock', 16)} 30 ${L('min', 'મિનિટ')}</button>
          </div>
        </article>`).join('')}</div>`;
  };

  /* ---- talent */
  const TL_IC = { Academic: 'cap', Sports: 'trophy', Professional: 'briefcase', Business: 'store' };
  V.talent = function () {
    const cats = ['All', 'Academic', 'Sports', 'Professional', 'Business'];
    const list = () => {
      const r = S.achievements.filter((a) => ui.talent.cat === 'All' || a.category === ui.talent.cat);
      return `<div class="grid-cards">${r.map((a) => `
        <article class="card achieve">
          <div class="achieve-ic" style="--h:${hue(a.category)}">${icon(TL_IC[a.category] || 'trophy', 26)}</div>
          <span class="badge badge-cat">${esc(cat(a.category))}</span>
          <h3>${esc(a.title)}</h3>
          <p><b>${esc(a.name)}</b> · ${esc(a.city)}</p>
          <p class="muted small">${esc(a.desc)}</p>
          <button class="btn btn-sm ${S.congratulated[a.id] ? 'btn-soft' : 'btn-accent'}" data-action="congrats" data-id="${esc(a.id)}">
            ${icon('sparkle', 16)} ${S.congratulated[a.id] ? L('Congratulated', 'અભિનંદન આપ્યા') : L('Congratulate', 'અભિનંદન આપો')} · ${a.congrats}</button>
        </article>`).join('')}</div>`;
    };
    return pageHead('trophy', 'Rana Talent & Achievements', 'રાણા ટેલેન્ટ અને સિદ્ધિઓ', 'Celebrating academic, sports, professional and business achievements all year round.', 'શૈક્ષણિક, રમતગમત, વ્યાવસાયિક અને વ્યવસાયિક સિદ્ધિઓનું આખું વર્ષ સન્માન.',
      `<button class="btn btn-primary" data-action="add-achievement">${icon('plus', 18)} ${L('Share an achievement', 'સિદ્ધિ શેર કરો')}</button>`) +
      chips('talent.cat', 'tl-list', cats, ui.talent.cat) + mount('tl-list', list);
  };

  /* ---- events */
  function eventCard(e, compact) {
    const d = new Date(e.date + 'T00:00:00');
    return `<article class="event ${compact ? 'compact' : 'card'}">
      <div class="date-block"><strong>${d.getDate()}</strong><span>${fmtDate(e.date, { month: 'short' })}</span></div>
      <div class="event-body">
        <h3>${esc(L(e.title, e.titleGu))}</h3>
        <p class="meta">${icon('clock', 13)} ${fmtDate(e.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · ${esc(e.time)}</p>
        <p class="meta">${icon('pin', 13)} ${esc(e.place)}</p>
        ${compact ? '' : `<p class="muted small">${esc(e.desc)}</p>`}
        <div class="row-actions">
          <button class="btn btn-sm ${e.rsvp ? 'btn-soft' : 'btn-primary'}" data-action="rsvp" data-id="${esc(e.id)}">${e.rsvp ? icon('check', 16) + ' ' + L('Going', 'હાજર રહીશ') : L("I'll attend", 'હું હાજર રહીશ')}</button>
          <span class="muted small">${e.going} ${L('attending', 'હાજરી')}</span>
        </div>
      </div>
    </article>`;
  }
  V.events = function () {
    return pageHead('calendar', 'Samaj Events', 'સમાજના કાર્યક્રમો', 'Events, invitations and registrations — no more missed messages in WhatsApp groups.', 'કાર્યક્રમો, આમંત્રણ અને નોંધણી — WhatsApp ગ્રુપમાં સંદેશ ચૂકી જવાની ચિંતા નહીં.',
      isAdmin() || !SYNC ? `<button class="btn btn-primary" data-action="add-event">${icon('plus', 18)} ${L('Add event', 'કાર્યક્રમ ઉમેરો')}</button>` : '') +
      `<div class="stack">${S.events.slice().sort((a, b) => a.date.localeCompare(b.date)).map((e) => eventCard(e)).join('')}</div>`;
  };

  /* ---- helping hands */
  V.help = function () {
    const groups = ['All', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
    const donors = () => {
      const r = S.members.filter((m) => m.country === 'India' && (ui.help.blood === 'All' || m.blood === ui.help.blood));
      return r.length ? `<div class="donor-list">${r.map((m) => `
        <div class="donor">${avatar(m.name, 36)}<div><strong>${esc(m.name)}</strong><small class="muted">${esc(m.city)}</small></div>
          <span class="blood">${esc(m.blood)}</span>
          <button class="btn btn-soft btn-sm" data-action="enquiry" data-name="${esc(m.name)}" data-to="${esc(m.remote ? String(m.id).replace(/^s_/, '') : '')}" data-about="${L('Blood donation request', 'રક્તદાન વિનંતી')} (${esc(m.blood)})">${L('Request', 'વિનંતી')}</button></div>`).join('')}</div>`
        : empty('No donors with this blood group in the sample data.', 'નમૂના ડેટામાં આ બ્લડ ગ્રુપના રક્તદાતા નથી.');
    };
    return pageHead('heart', 'Helping Hands', 'સહાયનો હાથ', 'Verified social, medical and educational assistance — and a blood donor network.', 'ચકાસાયેલ સામાજિક, તબીબી અને શૈક્ષણિક સહાય — અને રક્તદાતા નેટવર્ક.',
      `<button class="btn btn-primary" data-action="ask-help">${icon('plus', 18)} ${L('Request support', 'સહાયની વિનંતી')}</button>`) +
      `<div class="section-head"><h2>${L('Support requests', 'સહાય વિનંતીઓ')}</h2></div>
      <div class="grid-cards">${S.helpRequests.map((h) => `
        <article class="card">
          <div class="req-head"><span class="badge badge-cat">${esc(cat(h.type))}</span>${h.pendingVerify ? `<span class="badge badge-wait">${L('Awaiting verification', 'ચકાસણી બાકી')}</span>` : verifiedBadge(h.verified)}</div>
          <h3>${esc(h.title)}</h3>
          <p class="muted small">${icon('pin', 12)} ${esc(h.city)} · ${L('Need', 'જરૂર')}: <b>${esc(h.need)}</b></p>
          <div class="progress" role="progressbar" aria-valuenow="${h.raised}" aria-valuemin="0" aria-valuemax="100"><span style="width:${h.raised}%"></span></div>
          <p class="small">${h.raised}% ${L('supported', 'સહાય મળી')}${h.pledges ? ` · ${h.pledges} ${L('pledge(s)', 'સંકલ્પ')}` : ''}</p>
          <button class="btn btn-primary btn-sm" data-action="contribute" data-id="${esc(h.id)}" data-to="${esc(h.ownerId || '')}" data-title="${esc(h.title)}">${icon('heart', 16)} ${L('Support', 'સહાય કરો')}</button>
        </article>`).join('')}</div>
      <div class="section-head"><h2>${icon('drop', 20)} ${L('Blood donor finder', 'રક્તદાતા શોધો')}</h2></div>
      ${chips('help.blood', 'donor-list', groups, ui.help.blood)}
      ${mount('donor-list', donors)}
      <p class="privacy-note">${icon('shield', 14)} ${L('Contributions in the production version would go only through the Samaj trust’s official, audited account.', 'પ્રોડક્શન વર્ઝનમાં સહાય ફક્ત સમાજ ટ્રસ્ટના સત્તાવાર, ઓડિટેડ ખાતા દ્વારા જ થશે.')}</p>`;
  };

  /* ---- AI assistant (rule-based demo over sample data) */
  const SUGGEST = [
    ['Show me jobs', 'મને નોકરીઓ બતાવો'], ['I need career guidance', 'મને કારકિર્દી માર્ગદર્શન જોઈએ છે'], ['Scholarships for students', 'વિદ્યાર્થીઓ માટે શિષ્યવૃત્તિ'],
    ['Find B+ blood donor', 'B+ રક્તદાતા શોધો'], ['Industrial suppliers in Bharuch', 'ભરૂચમાં ઔદ્યોગિક સપ્લાયર'], ['Study in Canada', 'કેનેડામાં અભ્યાસ']
  ];
  function linkBtn(route, en, gu) { return `<a class="btn btn-soft btn-sm" href="#/${route}">${L(en, gu)} ${icon('arrow', 14)}</a>`; }
  function answer(qRaw) {
    const q = qRaw.toLowerCase();
    const has = (...w) => w.some((x) => q.includes(x));
    const li = (arr) => `<ul>${arr.join('')}</ul>`;
    const blood = qRaw.toUpperCase().match(/\b(AB|A|B|O)\s?([+-]|POSITIVE|NEGATIVE)/);
    if (blood || has('blood', 'donor', 'રક્ત', 'લોહી', 'બ્લડ')) {
      const g = blood ? blood[1] + (blood[2].startsWith('N') || blood[2] === '-' ? '-' : '+') : null;
      const r = S.members.filter((m) => m.country === 'India' && (!g || m.blood === g));
      if (g) ui.help.blood = g;
      return `${L('Found', 'મળ્યા')} <b>${r.length}</b> ${g ? g + ' ' : ''}${L('donors in India:', 'રક્તદાતા (ભારતમાં):')}` +
        li(r.slice(0, 4).map((m) => `<li>${esc(m.name)} — ${esc(m.city)} (${esc(m.blood)})</li>`)) + linkBtn('help', 'Open blood donor finder', 'રક્તદાતા શોધ ખોલો');
    }
    if (has('scholar', 'શિષ્યવૃત્તિ', 'fees', 'ફી')) {
      return L('Current scholarships (proposed):', 'હાલની શિષ્યવૃત્તિઓ (પ્રસ્તાવિત):') + li(S.scholarships.map((s) => `<li><b>${esc(s.title)}</b> — ${esc(s.amount)}</li>`)) + linkBtn('education', 'Apply in Education Connect', 'શિક્ષણ કનેક્ટમાં અરજી કરો');
    }
    if (has('canada', 'uk', 'london', 'australia', 'abroad', 'usa', 'germany', 'વિદેશ', 'કેનેડા')) {
      const r = S.members.filter((m) => m.country !== 'India');
      return L('These members abroad can guide you:', 'વિદેશમાં રહેતા આ સભ્યો માર્ગદર્શન આપી શકે છે:') + li(r.map((m) => `<li>${esc(m.name)} — ${esc(m.profession)}, ${esc(m.city)}, ${esc(m.country)}</li>`)) + linkBtn('mentors', 'Book a session', 'સત્ર બુક કરો');
    }
    if (has('guid', 'mentor', 'career', 'advice', 'માર્ગદર્શન', 'કારકિર્દી', 'મેન્ટર', 'neet', 'engineering')) {
      const r = S.mentors.filter((m) => m.topics.join(' ').toLowerCase().split(/\W+/).some((w) => w.length > 3 && q.includes(w)));
      const show = r.length ? r : S.mentors.slice(0, 4);
      return L('These mentors can help (15 or 30 min sessions):', 'આ મેન્ટર્સ મદદ કરી શકે (15 કે 30 મિનિટ):') + li(show.map((m) => `<li><b>${esc(m.name)}</b> — ${esc(m.topics.join(', '))}</li>`)) + linkBtn('mentors', 'Book a mentor', 'મેન્ટર બુક કરો');
    }
    if (has('supplier', 'vendor', 'industr', 'quotation', 'pump', 'cable', 'ppe', 'સપ્લાયર', 'ઉદ્યોગ', 'ઔદ્યોગિક', 'ભરૂચ', 'bharuch', 'ankleshwar')) {
      const city = ['bharuch', 'ankleshwar', 'dahej', 'vadodara', 'surat', 'ahmedabad'].find((c) => q.includes(c)) || (q.includes('ભરૂચ') ? 'bharuch' : null);
      const r = S.vendors.filter((v) => !city || v.city.toLowerCase() === city);
      return `${L('Verified vendors', 'વેન્ડર્સ')}${city ? ' — ' + esc(city[0].toUpperCase() + city.slice(1)) : ''}:` + li((r.length ? r : S.vendors).slice(0, 5).map((v) => `<li><b>${esc(v.name)}</b> — ${esc(v.products)}</li>`)) + linkBtn('industry', 'Post a requirement', 'જરૂરિયાત મૂકો');
    }
    if (has('job', 'work', 'intern', 'naukri', 'નોકરી', 'referral', 'રેફરલ')) {
      return `${L('There are', 'હાલ')} <b>${S.jobs.length}</b> ${L('open opportunities. Latest:', 'તકો ઉપલબ્ધ છે. તાજેતરની:')}` + li(S.jobs.slice(0, 4).map((j) => `<li><b>${esc(j.title)}</b> — ${esc(j.company)}, ${esc(j.city)} (${esc(cat(j.type))})</li>`)) + linkBtn('careers', 'Open Career & Jobs', 'કારકિર્દી અને નોકરી ખોલો');
    }
    if (has('event', 'function', 'કાર્યક્રમ', 'program')) {
      const e = S.events.slice().sort((a, b) => a.date.localeCompare(b.date))[0];
      return `${L('Next event:', 'આગામી કાર્યક્રમ:')} <b>${esc(L(e.title, e.titleGu))}</b> — ${fmtDate(e.date, { day: 'numeric', month: 'long' })}, ${esc(e.place)}.<br>` + linkBtn('events', 'See all events', 'બધા કાર્યક્રમો જુઓ');
    }
    if (has('matrimon', 'marriage', 'bride', 'groom', 'rishta', 'લગ્ન', 'મેટ્રિમોની', 'કન્યા', 'જીવનસાથી')) {
      return L('Rana Matrimony has voluntary, Samaj-verified profiles. Only first names are shown, and photos and contact details are shared after interest is accepted.', 'રાણા મેટ્રિમોનીમાં સ્વૈચ્છિક, સમાજ દ્વારા ચકાસાયેલ પ્રોફાઇલ છે. ફક્ત પહેલું નામ દેખાય છે; રસ સ્વીકારાય પછી જ ફોટો અને સંપર્ક શેર થાય છે.') + '<br>' + linkBtn('matrimony', 'Open Rana Matrimony', 'રાણા મેટ્રિમોની ખોલો');
    }
    if (has('doctor', 'clinic', 'hospital', 'health', 'ડોક્ટર', 'દવાખાન', 'આરોગ્ય', 'હોસ્પિટલ')) {
      const city = S.doctors.map((d) => d.city).find((c) => q.includes(c.toLowerCase()));
      const r = S.doctors.filter((d) => !city || d.city === city);
      return `${L('Doctors from our community', 'સમાજના ડોક્ટરો')}${city ? ' — ' + esc(city) : ''}:` + li((r.length ? r : S.doctors).slice(0, 4).map((d) => `<li><b>${esc(d.name)}</b> — ${esc(d.specialty)}, ${esc(d.city)}</li>`)) +
        `<small>${L('Emergency: call 112 or 108.', 'ઇમરજન્સી: 112 કે 108 પર ફોન કરો.')}</small><br>` + linkBtn('health', 'Open Health Connect', 'હેલ્થ કનેક્ટ ખોલો');
    }
    if (has('startup', 'co-founder', 'cofounder', 'founder', 'investor', 'સ્ટાર્ટઅપ')) {
      return L('Startups from our community:', 'સમાજના સ્ટાર્ટઅપ:') + li(S.startups.slice(0, 4).map((s) => `<li><b>${esc(s.name)}</b> — ${esc(s.pitch)}</li>`)) + linkBtn('startup', 'Open Startup Connect', 'સ્ટાર્ટઅપ કનેક્ટ ખોલો');
    }
    if (has('news', 'notice', 'announcement', 'meeting', 'સમાચાર', 'સૂચના', 'જાહેરાત', 'બેઠક')) {
      return L('Latest announcements:', 'તાજેતરની જાહેરાતો:') + li(S.news.slice(0, 3).map((n) => `<li><b>${esc(L(n.title, n.titleGu))}</b></li>`)) + linkBtn('news', 'Open Rana News', 'રાણા સમાચાર ખોલો');
    }
    if (has('register', 'join', 'card', 'member', 'નોંધણી', 'સભ્ય', 'કાર્ડ')) {
      return L('Register once and you get a digital membership card with a QR code, a searchable profile and access to every module.', 'એક વખત નોંધણી કરો અને તમને QR સાથે ડિજિટલ સભ્યપદ કાર્ડ, પ્રોફાઇલ અને દરેક મોડ્યુલનો ઉપયોગ મળશે.') + '<br>' + linkBtn('register', 'Register now', 'હમણાં નોંધણી કરો');
    }
    // generic search across sample data
    const words = q.split(/\s+/).filter((w) => w.length > 2);
    const hit = (txt) => words.some((w) => txt.toLowerCase().includes(w));
    const biz = S.bazaar.filter((b) => hit(b.name + ' ' + b.desc + ' ' + b.category));
    const ppl = S.members.filter((m) => hit(m.name + ' ' + m.profession + ' ' + (m.skills || []).join(' ')));
    if (biz.length || ppl.length) {
      return L('Here is what I found in the community:', 'સમાજમાં મને આ મળ્યું:') +
        li(biz.slice(0, 3).map((b) => `<li>${icon('store', 14)} <b>${esc(b.name)}</b> — ${esc(b.desc)}</li>`).concat(ppl.slice(0, 3).map((m) => `<li>${icon('users', 14)} <b>${esc(m.name)}</b> — ${esc(m.profession)}, ${esc(m.city)}</li>`)));
    }
    return L('I can help you find jobs, mentors, scholarships, blood donors, suppliers, businesses and events. Try one of the suggestions below.', 'હું નોકરી, મેન્ટર, શિષ્યવૃત્તિ, રક્તદાતા, સપ્લાયર, વ્યવસાય અને કાર્યક્રમો શોધવામાં મદદ કરી શકું છું. નીચેના સૂચનોમાંથી એક અજમાવો.');
  }
  function chatHTML() {
    const msgs = ui.chat.length ? ui.chat : [{ who: 'bot', html: L('Namaste! I am the Rana Connect assistant. Ask me in English or Gujarati.', 'નમસ્તે! હું રાણા કનેક્ટ સહાયક છું. અંગ્રેજી કે ગુજરાતીમાં પૂછો.') }];
    return msgs.map((m) => `<div class="msg ${m.who}">${m.who === 'bot' ? `<span class="msg-ic">${icon('bot', 16)}</span>` : ''}<div class="bubble">${m.html}</div></div>`).join('');
  }
  V.assistant = function () {
    after.push(() => { const b = $('#chat-log'); if (b) b.scrollTop = b.scrollHeight; });
    return pageHead('bot', 'Ask Rana Connect', 'આસ્ક રાણા કનેક્ટ', 'Your smart community assistant — in English and Gujarati.', 'તમારો સ્માર્ટ સમુદાય સહાયક — અંગ્રેજી અને ગુજરાતીમાં.') +
      `<section class="card chat">
        <div class="chat-log" id="chat-log">${chatHTML()}</div>
        <div class="chips suggest">${SUGGEST.map((s) => `<button class="chip" data-action="ask" data-q="${esc(L(s[0], s[1]))}">${esc(L(s[0], s[1]))}</button>`).join('')}</div>
        <form class="chat-form" data-form="chat">
          <input name="q" required autocomplete="off" placeholder="${L('Type your question…', 'તમારો પ્રશ્ન લખો…')}">
          <button class="btn btn-primary" type="submit" aria-label="Send">${icon('send', 18)}</button>
        </form>
      </section>
      <p class="privacy-note">${icon('sparkle', 14)} ${L('Demo assistant answers from the sample data. The production version would use an AI model over verified community data.', 'ડેમો સહાયક નમૂનાના ડેટા પરથી જવાબ આપે છે. પ્રોડક્શન વર્ઝનમાં ચકાસાયેલ ડેટા પર AI મોડેલનો ઉપયોગ થશે.')}</p>`;
  };
  function ask(q) {
    ui.chat.push({ who: 'me', html: esc(q) });
    ui.chat.push({ who: 'bot', html: '<span class="typing"><i></i><i></i><i></i></span>' });
    const log = $('#chat-log'); if (log) { log.innerHTML = chatHTML(); log.scrollTop = log.scrollHeight; }
    setTimeout(() => {
      ui.chat[ui.chat.length - 1] = { who: 'bot', html: answer(q) };
      const l2 = $('#chat-log'); if (l2) { l2.innerHTML = chatHTML(); l2.scrollTop = l2.scrollHeight; }
    }, 650);
  }

  /* ---- Rana Matrimony (voluntary, privacy-first) */
  const MIN_AGE = { F: 18, M: 21 }; // legal minimum marriage age in India
  const matPhoto = (p) => (p.remote ? (S.rec['matrimony:' + p.id] || {}).image : p.photo) || '';
  const matMine = (p) => !!(S.myMat && p.id === S.myMat.id);
  const matCanSee = (p) => matMine(p) || isAdmin() || p.photoVis === 'members' || !!S.matAccepted[p.id];
  function matPic(p, cls) {
    const src = matPhoto(p);
    if (!src) return `<span class="${cls} mat-noimg" style="--h:${hue(p.name)}">${esc(initials(p.name))}</span>`;
    const see = matCanSee(p);
    return `<span class="${cls} ${see ? '' : 'locked'}"><img src="${esc(src)}" alt="${see ? L('Profile picture', 'પ્રોફાઇલ ચિત્ર') : ''}" loading="lazy">${see ? '' : `<span class="mat-lockchip">${icon('lock', 14)}</span>`}</span>`;
  }
  function matCard(p) {
    const sent = !!S.matInterest[p.id], short = !!S.matShort[p.id], mine = matMine(p);
    return `<article class="card mat">
      <a class="mat-link" href="#/matrimony/${esc(p.id)}" aria-label="${L('View profile of', 'પ્રોફાઇલ જુઓ:')} ${esc(p.name)}">
        <div class="member-top">
          ${matPic(p, 'mat-thumb')}
          <div class="member-id">
            <strong class="member-name">${esc(p.name)}${mine ? ` <span class="badge badge-cat">${L('Your profile', 'તમારી પ્રોફાઇલ')}</span>` : ''}</strong>
            <span class="muted">${esc(p.age)} ${L('yrs', 'વર્ષ')} · ${esc(p.height)} · ${esc(p.profession)}</span>
            <span class="meta">${icon('pin', 14)} ${esc(p.city)}, ${esc(p.country)}</span>
          </div>
          ${p.pendingVerify ? `<span class="badge badge-wait">${L('Awaiting verification', 'ચકાસણી બાકી')}</span>` : verifiedBadge(true)}
        </div>
        <div class="kv"><span>${icon('cap', 13)} ${esc(p.education)}</span>
          <span>${icon('users', 13)} ${p.managedBy === 'Parent' ? L('Managed by parent', 'વાલી દ્વારા સંચાલિત') : L('Managed by self', 'સ્વયં સંચાલિત')}</span></div>
        <p class="muted small mat-about">${esc(p.about)}</p>
      </a>
      <div class="row-actions">
        <a class="btn btn-soft btn-sm" href="#/matrimony/${esc(p.id)}">${L('View full profile', 'પૂરી પ્રોફાઇલ જુઓ')}</a>
        ${mine ? '' : `<button class="btn btn-sm ${sent ? 'btn-soft' : 'btn-primary'}" data-action="mat-interest" data-id="${esc(p.id)}">${sent ? icon('check', 16) + ' ' + (S.matAccepted[p.id] ? L('Accepted', 'સ્વીકાર્યું') : L('Interest sent', 'રસ મોકલ્યો')) : icon('heart', 16) + ' ' + L('Send interest', 'રસ દર્શાવો')}</button>
        <button class="btn btn-text btn-sm" data-action="mat-short" data-id="${esc(p.id)}" aria-label="${L('Shortlist', 'શોર્ટલિસ્ટ')}">${icon('bookmark', 16)} ${short ? L('Shortlisted', 'શોર્ટલિસ્ટ કર્યું') : L('Shortlist', 'શોર્ટલિસ્ટ')}</button>`}
      </div>
    </article>`;
  }
  function matReceived() {
    if (!S.myMat) return '';
    const got = recList('matint').filter((r) => r.toId === myId());
    if (!got.length) return `<div class="card"><h3 class="card-title">${icon('heart', 18)} ${L('Interests received', 'મળેલા રસ')}</h3><p class="muted small">${L('No interests yet. Families who like your profile will appear here.', 'હજુ કોઈ રસ નથી. તમારી પ્રોફાઇલ પસંદ કરનાર પરિવારો અહીં દેખાશે.')}</p></div>`;
    return `<div class="card highlight"><h3 class="card-title">${icon('heart', 18)} ${L('Interests received', 'મળેલા રસ')} <span class="count">${got.length}</span></h3>
      <ul class="queue">${got.map((r) => {
        const acc = recList('matacc').some((x) => x.owner === myId() && x.toId === r.owner);
        return `<li>${avatar(r.data.name || r.ownerName, 36)}<div><strong>${esc(r.data.name || r.ownerName)}</strong><small class="muted">${ago(tsOf(r))}</small></div>
          <div class="queue-act">${acc ? `<span class="badge badge-ok">${icon('check', 12)} ${L('Accepted', 'સ્વીકાર્યું')}</span>
            <button class="btn btn-soft btn-sm" data-action="enquiry" data-name="${esc(r.data.name || r.ownerName)}" data-to="${esc(r.owner)}" data-about="${L('Matrimony', 'મેટ્રિમોની')}">${icon('send', 14)}</button>`
            : `<button class="btn btn-primary btn-sm" data-action="mat-accept" data-from="${esc(r.owner)}">${L('Accept', 'સ્વીકારો')}</button>`}</div></li>`;
      }).join('')}</ul></div>`;
  }
  function matDetail(id) {
    const p = S.matrimony.find((x) => x.id === id);
    if (!p) return `${homeBtn()}` + empty('Profile not found.', 'પ્રોફાઇલ મળી નથી.');
    const mine = matMine(p), sent = !!S.matInterest[p.id], acc = !!S.matAccepted[p.id];
    const sect = (ic, en, gu, rows) => `<section class="card mat-sect"><h3 class="card-title">${icon(ic, 18)} ${L(en, gu)}</h3>
      <dl class="details">${rows.filter((r) => r[2]).map((r) => `<div><dt>${L(r[0], r[1])}</dt><dd>${esc(r[2])}</dd></div>`).join('')}</dl></section>`;
    const para = (ic, en, gu, txt) => txt ? `<section class="card mat-sect"><h3 class="card-title">${icon(ic, 18)} ${L(en, gu)}</h3><p>${esc(txt)}</p></section>` : '';
    const see = matCanSee(p);
    return `<div class="back-row">${homeBtn()}<a class="back" href="#/matrimony">← ${L('All profiles', 'બધી પ્રોફાઇલ')}</a></div>
      <div class="mat-detail">
        <aside class="mat-side">
          <div class="mat-big ${see || !matPhoto(p) ? '' : 'locked'}">
            ${matPhoto(p) ? `<img src="${esc(matPhoto(p))}" alt="${see ? L('Profile picture of', 'પ્રોફાઇલ ચિત્ર:') + ' ' + esc(p.name) : ''}">` : `<span class="mat-noimg big" style="--h:${hue(p.name)}">${esc(initials(p.name))}</span>`}
            ${see || !matPhoto(p) ? '' : `<div class="mat-big-lock">${icon('lock', 22)}<p>${L('Photo is shared after the family accepts your interest', 'પરિવાર તમારો રસ સ્વીકારે પછી ફોટો દેખાશે')}</p></div>`}
          </div>
          ${mine ? `<button class="btn btn-primary" data-action="mat-create">${icon('plus', 18)} ${L('Edit my profile', 'મારી પ્રોફાઇલ સુધારો')}</button>`
            : `<button class="btn ${sent ? 'btn-soft' : 'btn-primary'}" data-action="mat-interest" data-id="${esc(p.id)}">${sent ? icon('check', 18) + ' ' + (acc ? L('Interest accepted', 'રસ સ્વીકાર્યો') : L('Interest sent — tap to withdraw', 'રસ મોકલ્યો — પાછો ખેંચવા દબાવો')) : icon('heart', 18) + ' ' + L('Send interest', 'રસ દર્શાવો')}</button>
               <button class="btn btn-soft" data-action="mat-short" data-id="${esc(p.id)}">${icon('bookmark', 18)} ${S.matShort[p.id] ? L('Shortlisted', 'શોર્ટલિસ્ટ કર્યું') : L('Shortlist', 'શોર્ટલિસ્ટ')}</button>`}
        </aside>
        <div class="mat-main">
          <section class="card mat-headcard">
            <h1>${esc(p.name)} ${p.pendingVerify ? `<span class="badge badge-wait">${L('Awaiting verification', 'ચકાસણી બાકી')}</span>` : verifiedBadge(true)}</h1>
            <p class="muted">${esc(p.age)} ${L('yrs', 'વર્ષ')} · ${esc(p.height)} · ${esc(p.profession)} · ${esc(p.city)}, ${esc(p.country)}</p>
            <div class="tags"><span class="tag">${icon('users', 12)} ${p.managedBy === 'Parent' ? L('Managed by parent', 'વાલી દ્વારા સંચાલિત') : L('Managed by self', 'સ્વયં સંચાલિત')}</span>
              ${p.diet ? `<span class="tag">${esc(p.diet)}</span>` : ''}${p.hobbies ? `<span class="tag">${esc(p.hobbies)}</span>` : ''}</div>
          </section>
          ${para('feed', 'About', 'પરિચય', p.about)}
          ${sect('idcard', 'Basic details', 'મૂળભૂત વિગતો', [['Age', 'ઉંમર', p.age + ' ' + L('years', 'વર્ષ')], ['Height', 'ઊંચાઈ', p.height], ['Marital status', 'વૈવાહિક સ્થિતિ', p.maritalStatus ? L(p.maritalStatus, 'અપરિણીત') : ''], ['Native place', 'વતન', p.native], ['Lives in', 'રહેઠાણ', p.city + ', ' + p.country]])}
          ${sect('cap', 'Education & career', 'શિક્ષણ અને કારકિર્દી', [['Education', 'શિક્ષણ', p.education], ['Profession', 'વ્યવસાય', p.profession]])}
          ${sect('home', 'Family', 'પરિવાર', [['Family type', 'કુટુંબનો પ્રકાર', p.familyType ? L(p.familyType, p.familyType === 'Joint' ? 'સંયુક્ત' : 'વિભક્ત') : ''], ['Family details', 'કુટુંબની વિગતો', p.familyDetails]])}
          ${para('heart', 'Partner expectations', 'જીવનસાથી પાસે અપેક્ષા', p.expectations)}
          <section class="card mat-sect"><h3 class="card-title">${icon('phone', 18)} ${L('Contact', 'સંપર્ક')}</h3>
            ${mine || acc || isAdmin() ? `<p>${esc(p.contact || L('Shared by the family', 'પરિવાર દ્વારા શેર'))}</p>`
              : `<p class="muted">${icon('lock', 14)} ${L('Contact details are shared only after the family accepts your interest.', 'પરિવાર તમારો રસ સ્વીકારે પછી જ સંપર્ક વિગતો મળશે.')}</p>`}</section>
          ${mine ? matReceived() : ''}
        </div>
      </div>`;
  }
  V.matrimony = function (id) {
    if (id) return matDetail(id);
    const ages = ['All', '18–25', '26–30', '31+'];
    const cities = ['All'].concat([...new Set(S.matrimony.map((p) => p.city))].sort());
    const inAge = (a, r) => r === 'All' || (r === '18–25' ? a <= 25 : r === '26–30' ? a >= 26 && a <= 30 : a >= 31);
    const list = () => {
      const f = ui.mat, g = f.seek === 'Bride' ? 'F' : 'M';
      const r = S.matrimony.filter((p) => p.gender === g && inAge(Number(p.age), f.age) && (f.city === 'All' || p.city === f.city) &&
        match(f.q, p.education, p.profession, p.city, p.country, p.about, p.native));
      return `<p class="result-count">${r.length} ${L('profiles', 'પ્રોફાઇલ')}</p>` +
        (r.length ? `<div class="grid-cards">${r.map(matCard).join('')}</div>` : empty('No profiles match these filters.', 'આ ફિલ્ટર મુજબ કોઈ પ્રોફાઇલ નથી.'));
    };
    const shortN = Object.keys(S.matShort).length, sentN = Object.keys(S.matInterest).length;
    return pageHead('rings', 'Rana Matrimony', 'રાણા મેટ્રિમોની', 'Voluntary matrimonial registration within our community — verified, private and family-friendly.', 'સમાજની અંદર સ્વૈચ્છિક વૈવાહિક નોંધણી — ચકાસાયેલ, ખાનગી અને પરિવાર માટે અનુકૂળ.',
      S.myMat ? `<a class="btn btn-soft" href="#/matrimony/${esc(S.myMat.id)}">${icon('idcard', 18)} ${L('My profile', 'મારી પ્રોફાઇલ')}</a>`
        : `<button class="btn btn-primary" data-action="mat-create">${icon('plus', 18)} ${L('Create profile', 'પ્રોફાઇલ બનાવો')}</button>`) +
      `<div class="mat-trust">
        <span>${icon('shield', 16)} ${L('Every profile verified by the Samaj', 'દરેક પ્રોફાઇલ સમાજ દ્વારા ચકાસાયેલ')}</span>
        <span>${icon('lock', 16)} ${L('Visible only to verified members', 'ફક્ત ચકાસાયેલ સભ્યોને દેખાય')}</span>
        <span>${icon('eyeoff', 16)} ${L('Families choose who sees photos', 'ફોટો કોણ જુએ તે પરિવાર નક્કી કરે')}</span>
        <span>${icon('users', 16)} ${L('Parents can manage profiles', 'વાલી પ્રોફાઇલ સંભાળી શકે')}</span>
      </div>
      ${S.myMat ? matReceived() : ''}
      <div class="tabs">${['Bride', 'Groom'].map((x) => `<button class="tab ${ui.mat.seek === x ? 'active' : ''}" data-action="tab" data-bind="mat.seek" data-val="${x}">${x === 'Bride' ? L('Looking for a bride', 'કન્યા શોધો') : L('Looking for a groom', 'વર શોધો')}</button>`).join('')}</div>
      <div class="toolbar">
        ${searchBox('mat.q', 'mat-list', ui.mat.q, L('Search education, profession, city, native place…', 'શિક્ષણ, વ્યવસાય, શહેર, વતન શોધો…'))}
        <label class="select-field">${icon('pin', 16)}<select data-bind="mat.city" data-list="mat-list" aria-label="City">${cities.map((c) => `<option value="${esc(c)}" ${c === ui.mat.city ? 'selected' : ''}>${c === 'All' ? L('All cities', 'બધા શહેરો') : esc(c)}</option>`).join('')}</select></label>
      </div>
      <p class="chips-label">${L('Age', 'ઉંમર')}</p>
      ${chips('mat.age', 'mat-list', ages, ui.mat.age)}
      ${shortN || sentN ? `<p class="muted small">${icon('bookmark', 14)} ${shortN} ${L('shortlisted', 'શોર્ટલિસ્ટ')} · ${icon('heart', 14)} ${sentN} ${L('interests sent', 'રસ મોકલ્યા')}</p>` : ''}
      ${mount('mat-list', list)}
      <p class="privacy-note">${icon('shield', 14)} ${L('Registration is completely voluntary. Minimum age as per Indian law: 18 for women, 21 for men. Report any misuse to the Samaj admin. Sample profiles and their illustrated portraits are fictional.', 'નોંધણી સંપૂર્ણપણે સ્વૈચ્છિક છે. ભારતીય કાયદા મુજબ ઓછામાં ઓછી ઉંમર: યુવતી 18, યુવક 21. કોઈ દુરુપયોગ જણાય તો સમાજ એડમિનને જાણ કરો. નમૂનાની પ્રોફાઇલ અને તેના ચિત્રો કાલ્પનિક છે.')}</p>`;
  };

  /* ---- Rana News */
  V.news = function () {
    const cats = ['All', 'Notice', 'Committee', 'Congratulations', 'Community'];
    const list = () => {
      const r = S.news.filter((n) => ui.news.cat === 'All' || n.category === ui.news.cat)
        .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.date.localeCompare(a.date));
      return r.length ? `<div class="stack">${r.map((n) => `
        <article class="card news ${n.pinned ? 'highlight' : ''}">
          <div class="req-head"><span class="badge badge-cat">${esc(cat(n.category))}</span>
            ${n.pinned ? `<span class="badge badge-prem">${icon('star', 11)} ${L('Pinned', 'પિન કરેલ')}</span>` : ''}
            <small class="muted news-date">${fmtDate(n.date, { day: 'numeric', month: 'short', year: 'numeric' })}</small></div>
          <h3>${esc(L(n.title, n.titleGu))}</h3>
          <p class="muted">${esc(n.body)}</p>
          <div class="row-actions"><span class="muted small">— ${esc(n.by)}</span>
            <button class="btn btn-soft btn-sm" data-action="share" data-title="${esc(n.title)}">${icon('share', 16)} ${L('Share', 'શેર')}</button></div>
        </article>`).join('')}</div>` : empty('No announcements here yet.', 'અહીં હજુ કોઈ જાહેરાત નથી.');
    };
    return pageHead('news', 'Rana News', 'રાણા સમાચાર', 'Official notices, committee updates and community announcements in one place.', 'સત્તાવાર સૂચનાઓ, સમિતિના સમાચાર અને સમાજની જાહેરાતો એક જ સ્થળે.',
      isAdmin() || !SYNC ? `<button class="btn btn-primary" data-action="add-news">${icon('plus', 18)} ${L('Post announcement', 'જાહેરાત મૂકો')}</button>` : '') +
      chips('news.cat', 'news-list', cats, ui.news.cat) + mount('news-list', list) +
      `<p class="privacy-note">${icon('shield', 14)} ${L('In the production version only committee members and admins can post announcements.', 'પ્રોડક્શન વર્ઝનમાં ફક્ત સમિતિ સભ્યો અને એડમિન જ જાહેરાત મૂકી શકશે.')}</p>`;
  };

  /* ---- Startup Connect */
  V.startup = function () {
    const stages = ['All', 'Idea', 'Prototype', 'Early revenue'];
    const list = () => {
      const r = S.startups.filter((s) => ui.startup.stage === 'All' || s.stage === ui.startup.stage);
      return r.length ? `<div class="grid-cards">${r.map((s) => {
        const on = !!S.ideaInterest[s.id];
        return `<article class="card startup">
          <div class="req-head"><span class="module-ic">${icon('rocket', 20)}</span><span class="badge badge-cat">${esc(cat(s.stage))}</span></div>
          <h3>${esc(s.name)}</h3>
          <p class="muted small">${esc(s.founder)} · ${esc(s.sector)} · ${icon('pin', 12)} ${esc(s.city)}</p>
          <p>${esc(s.pitch)}</p>
          <p class="small needs-label"><b>${L('Looking for', 'શોધે છે')}:</b></p>
          <div class="tags">${s.needs.map((n) => `<span class="tag tag-need">${esc(n)}</span>`).join('')}</div>
          <div class="row-actions">
            <button class="btn btn-sm ${on ? 'btn-soft' : 'btn-primary'}" data-action="idea-interest" data-id="${esc(s.id)}">${on ? icon('check', 16) + ' ' + L('Interested', 'રસ દર્શાવ્યો') : icon('thumb', 16) + ' ' + L("I'm interested", 'મને રસ છે')} · ${s.interested}</button>
            ${s.remote && s.ownerId === myId() ? '' : `<button class="btn btn-soft btn-sm" data-action="enquiry" data-name="${esc(s.founder)}" data-to="${esc(s.ownerId || '')}" data-about="${esc(s.name)}">${icon('send', 16)} ${L('Message founder', 'સ્થાપકને સંદેશ')}</button>`}
            ${s.remote && s.ownerId === myId() ? `<button class="btn btn-text btn-sm" data-action="delete-own" data-coll="idea" data-id="${esc(s.id)}">${icon('x', 14)} ${L('Delete', 'કાઢી નાખો')}</button>` : ''}
          </div>
        </article>`;
      }).join('')}</div>` : empty('No ideas at this stage yet.', 'આ તબક્કામાં હજુ કોઈ વિચાર નથી.');
    };
    return pageHead('rocket', 'Startup Connect', 'સ્ટાર્ટઅપ કનેક્ટ', 'Young entrepreneurs share ideas, find co-founders and connect with mentors and investors.', 'યુવા ઉદ્યોગસાહસિકો વિચારો શેર કરે, સહ-સ્થાપકો શોધે અને મેન્ટર તથા રોકાણકારો સાથે જોડાય.',
      `<button class="btn btn-primary" data-action="add-idea">${icon('plus', 18)} ${L('Share your idea', 'તમારો વિચાર શેર કરો')}</button>`) +
      chips('startup.stage', 'st-list', stages, ui.startup.stage) + mount('st-list', list) +
      `<div class="card highlight cta-mini">
        <div><h3>${L('Need guidance before you start?', 'શરૂ કરતા પહેલાં માર્ગદર્શન જોઈએ છે?')}</h3>
        <p class="muted small">${L('Book a session with a founder or business mentor from our community.', 'સમાજના સ્થાપક કે બિઝનેસ મેન્ટર સાથે સત્ર બુક કરો.')}</p></div>
        <a class="btn btn-primary btn-sm" href="#/mentors">${L('Find a mentor', 'મેન્ટર શોધો')} ${icon('arrow', 16)}</a>
      </div>`;
  };

  /* ---- Health Connect */
  V.health = function () {
    const list = () => {
      const r = S.doctors.filter((d) => match(ui.health.q, d.name, d.specialty, d.city, d.clinic));
      return r.length ? `<div class="grid-cards">${r.map((d) => `
        <article class="card doctor">
          <div class="member-top">${avatar(d.name, 48)}
            <div class="member-id"><strong class="member-name">${esc(d.name)}</strong><span class="muted">${esc(d.specialty)}</span>
            <span class="meta">${icon('pin', 13)} ${esc(d.clinic)}, ${esc(d.city)}</span></div></div>
          <div class="kv"><span>${icon('clock', 13)} ${esc(d.timing)}</span></div>
          ${d.offer ? `<p class="offer">${icon('star', 13)} ${esc(d.offer)}</p>` : ''}
          <div class="row-actions">${d.pendingVerify ? `<span class="badge badge-wait">${L('Awaiting verification', 'ચકાસણી બાકી')}</span>` : ''}
            <button class="btn btn-primary btn-sm" data-action="enquiry" data-name="${esc(d.name)}" data-to="${esc(d.ownerId || '')}" data-about="${L('Appointment request', 'એપોઇન્ટમેન્ટ વિનંતી')}">${icon('calendar', 16)} ${L('Request appointment', 'એપોઇન્ટમેન્ટ માંગો')}</button>
            ${d.remote && d.ownerId === myId() ? `<button class="btn btn-text btn-sm" data-action="delete-own" data-coll="doctor" data-id="${esc(d.id)}">${icon('x', 14)} ${L('Delete', 'કાઢી નાખો')}</button>` : ''}</div>
        </article>`).join('')}</div>` : empty('No doctors found.', 'કોઈ ડોક્ટર મળ્યા નથી.');
    };
    return pageHead('medical', 'Health Connect', 'હેલ્થ કનેક્ટ', 'Doctors from our community, health camps and emergency help.', 'સમાજના ડોક્ટરો, આરોગ્ય શિબિરો અને ઇમરજન્સી મદદ.',
      `<button class="btn btn-soft" data-action="add-clinic">${icon('plus', 18)} ${L('List your clinic', 'તમારું ક્લિનિક ઉમેરો')}</button>`) +
      `<div class="emergency">
        <a class="em" href="tel:112"><strong>112</strong><span>${L('National emergency', 'રાષ્ટ્રીય ઇમરજન્સી')}</span></a>
        <a class="em" href="tel:108"><strong>108</strong><span>${L('Ambulance', 'એમ્બ્યુલન્સ')}</span></a>
        <a class="em em-blood" href="#/help"><strong>${icon('drop', 24)}</strong><span>${L('Find a blood donor', 'રક્તદાતા શોધો')}</span></a>
      </div>
      <div class="section-head"><h2>${L('Community doctors', 'સમાજના ડોક્ટરો')}</h2></div>
      <div class="toolbar">${searchBox('health.q', 'doc-list', ui.health.q, L('Search specialty, city, clinic…', 'વિશેષતા, શહેર, ક્લિનિક શોધો…'))}</div>
      ${mount('doc-list', list)}
      <div class="section-head section-gap"><h2>${L('Upcoming health camps', 'આગામી આરોગ્ય શિબિરો')}</h2></div>
      <div class="stack">${S.healthCamps.map((c) => {
        const d = new Date(c.date + 'T00:00:00');
        return `<article class="event card">
          <div class="date-block"><strong>${d.getDate()}</strong><span>${fmtDate(c.date, { month: 'short' })}</span></div>
          <div class="event-body"><h3>${esc(L(c.title, c.titleGu))}</h3><p class="meta">${icon('pin', 13)} ${esc(c.place)}</p>
            <div class="row-actions"><button class="btn btn-sm ${c.rsvp ? 'btn-soft' : 'btn-primary'}" data-action="camp-rsvp" data-id="${esc(c.id)}">${c.rsvp ? icon('check', 16) + ' ' + L('Registered', 'નોંધાયેલ') : L('Register free', 'મફત નોંધણી')}</button>
            <span class="muted small">${c.registered} ${L('registered', 'નોંધાયા')}</span></div></div>
        </article>`;
      }).join('')}</div>
      <p class="privacy-note">${icon('shield', 14)} ${L('Sample doctors and clinics are fictional. In an emergency, always call 112 or 108 first.', 'નમૂનાના ડોક્ટરો અને ક્લિનિક કાલ્પનિક છે. ઇમરજન્સીમાં હંમેશા પહેલા 112 કે 108 પર ફોન કરો.')}</p>`;
  };

  /* ---- messages inbox */
  const unreadCount = () => {
    if (!(isMember() || isAdmin())) return 0;
    const since = S.readMsgs || '';
    return ['msg', 'application', 'booking', 'pledge'].reduce((n, c) => n + recList(c).filter((r) => r.toId === myId() && r.createdAt > since).length, 0);
  };
  V.messages = function () {
    const me = myId();
    const received = recList('msg').filter((r) => r.toId === me);
    const sent = recList('msg').filter((r) => r.owner === me);
    const apps = recList('application').filter((r) => r.toId === me);
    const pledges = recList('pledge').filter((r) => r.toId === me);
    const lastRead = S.readMsgs || '';
    S.readMsgs = new Date().toISOString(); save();
    after.push(() => renderChrome(currentRoute));
    const item = (r, inbox) => `<article class="card msg-card ${inbox && r.createdAt > lastRead ? 'unread' : ''}">
      <header class="post-head">${avatar(inbox ? (r.data.name || r.ownerName) : (r.data.toName || '?'), 40)}
        <div><strong>${inbox ? esc(r.data.name || r.ownerName) : L('To', 'પ્રતિ') + ' ' + esc(r.data.toName || '')}</strong>
        <small class="muted">${ago(tsOf(r))}${r.data.about ? ' · ' + esc(r.data.about) : ''}</small></div></header>
      <p class="msg-text">${esc(r.data.text)}</p>
      ${inbox && r.data.phone ? `<p class="muted small">${icon('phone', 13)} ${esc(r.data.phone)}</p>` : ''}
      ${inbox ? `<div class="row-actions"><button class="btn btn-soft btn-sm" data-action="enquiry" data-name="${esc(r.data.name || r.ownerName)}" data-to="${esc(r.owner)}" data-about="${esc(r.data.about ? 'Re: ' + r.data.about : '')}">${icon('send', 14)} ${L('Reply', 'જવાબ')}</button></div>` : ''}
    </article>`;
    const appItem = (r) => `<article class="card msg-card"><header class="post-head">${avatar(r.data.name || r.ownerName, 40)}
        <div><strong>${esc(r.data.name || r.ownerName)}</strong><small class="muted">${L('Applied for', 'અરજી કરી:')} ${esc(r.data.job)} · ${ago(tsOf(r))}</small></div></header>
      <p class="msg-text">${esc(r.data.note)}</p>
      <p class="muted small">${icon('phone', 13)} ${esc(r.data.phone)}${r.data.resume ? ` · <a href="${esc(r.data.resume)}" target="_blank" rel="noopener">${L('Resume', 'રિઝ્યુમ')}</a>` : ''}</p></article>`;
    return pageHead('feed', 'Messages', 'સંદેશાઓ', 'Enquiries, replies, job applications and pledges sent to you by other members.', 'બીજા સભ્યોએ તમને મોકલેલી પૂછપરછ, જવાબ, નોકરીની અરજીઓ અને સંકલ્પ.') +
      (SYNC && !(isMember() || isAdmin()) ? empty('Log in to see your messages.', 'સંદેશા જોવા લોગિન કરો.') : '') +
      `<div class="section-head"><h2>${L('Inbox', 'આવેલા સંદેશા')} <span class="count">${received.length}</span></h2></div>
      ${received.length ? `<div class="stack">${received.map((r) => item(r, true)).join('')}</div>` : `<p class="muted">${L('No messages yet. When members reply to your posts, listings or jobs, they appear here.', 'હજુ કોઈ સંદેશ નથી. સભ્યો તમારી પોસ્ટ, લિસ્ટિંગ કે નોકરીનો જવાબ આપે ત્યારે અહીં દેખાશે.')}</p>`}
      ${apps.length ? `<div class="section-head section-gap"><h2>${L('Job applications', 'નોકરીની અરજીઓ')} <span class="count">${apps.length}</span></h2></div><div class="stack">${apps.map(appItem).join('')}</div>` : ''}
      ${pledges.length ? `<div class="section-head section-gap"><h2>${L('Support pledges', 'સહાયના સંકલ્પ')} <span class="count">${pledges.length}</span></h2></div>
        <ul class="plain">${pledges.map((r) => `<li><b>${esc(r.data.name)}</b> — ₹${esc(r.data.amount)} · ${icon('phone', 12)} ${esc(r.data.phone)}</li>`).join('')}</ul>` : ''}
      <div class="section-head section-gap"><h2>${L('Sent', 'મોકલેલા')} <span class="count">${sent.length}</span></h2></div>
      ${sent.length ? `<div class="stack">${sent.map((r) => item(r, false)).join('')}</div>` : `<p class="muted">${L('Nothing sent yet.', 'હજુ કંઈ મોકલ્યું નથી.')}</p>`}`;
  };

  /* ---- admin */
  V.admin = function () {
    const kpis = [
      ['users', S.members.length, 'Members', 'સભ્યો'], ['store', S.bazaar.length, 'Businesses', 'વ્યવસાયો'], ['briefcase', S.jobs.length, 'Jobs', 'નોકરીઓ'],
      ['feed', S.posts.length, 'Feed posts', 'ફીડ પોસ્ટ'], ['clock', S.bookings.length, 'Mentor bookings', 'મેન્ટર બુકિંગ'], ['send', S.enquiries, 'Enquiries', 'પૂછપરછ']
    ];
    const byCity = {};
    S.members.forEach((m) => { byCity[m.city] = (byCity[m.city] || 0) + 1; });
    const cities = Object.entries(byCity).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const max = Math.max.apply(null, cities.map((c) => c[1]));
    const pricing = [
      ['Member registration', 'સભ્ય નોંધણી', 'Free', 'મફત'], ['Student registration', 'વિદ્યાર્થી નોંધણી', 'Free', 'મફત'], ['Job posting', 'નોકરી પોસ્ટ', 'Free initially', 'શરૂઆતમાં મફત'],
      ['Basic business listing', 'બેઝિક વ્યવસાય લિસ્ટિંગ', 'Free', 'મફત'], ['Premium business profile', 'પ્રીમિયમ વ્યવસાય પ્રોફાઇલ', '₹499 / year', '₹499 / વર્ષ'],
      ['Business advertisement', 'વ્યવસાય જાહેરાત', '₹299 / month', '₹299 / મહિનો'], ['Featured promotion', 'ફીચર્ડ પ્રમોશન', '₹199 / week', '₹199 / અઠવાડિયું'],
      ['Event sponsorship', 'કાર્યક્રમ સ્પોન્સરશિપ', 'Customised', 'જરૂરિયાત મુજબ'], ['Community donations', 'સામાજિક દાન', 'Voluntary', 'સ્વૈચ્છિક']
    ];
    const joins = SYNC ? [] : S.pending.filter((p) => p.type === 'Member');
    if (SYNC) { after.push(loadRemoteJoins); after.push(loadAdminMembers); after.push(loadPendingRecords); }
    const others = S.pending.filter((p) => p.type !== 'Member');
    const queue = (arr) => `<ul class="queue">${arr.map((p) => `
            <li>${avatar(p.name, 36)}<div><strong>${esc(p.name)}</strong><small class="muted">${esc(cat(p.type))} · ${esc(p.detail)} · ${ago(p.ts)}</small></div>
              <div class="queue-act"><button class="btn btn-primary btn-sm" data-action="review" data-id="${esc(p.id)}">${L('Review', 'ચકાસો')}</button></div></li>`).join('')}</ul>`;
    return pageHead('shield', 'Admin dashboard', 'એડમિન ડેશબોર્ડ', 'Logged in as the Samaj admin. Review join requests, verify listings and see reports.', 'સમાજ એડમિન તરીકે લોગિન. જોડાણ વિનંતીઓ ચકાસો, લિસ્ટિંગ મંજૂર કરો અને અહેવાલ જુઓ.',
      `<button class="btn btn-soft" data-action="reset">${icon('refresh', 18)} ${L('Reset demo data', 'ડેમો ડેટા રીસેટ')}</button>
       <button class="btn btn-soft" data-action="admin-logout">${icon('logout', 18)} ${L('Log out', 'લોગઆઉટ')}</button>`) +
      `<section class="card join-requests">
        <h3 class="card-title">${icon('users', 18)} ${L('Join requests', 'જોડાણ વિનંતીઓ')} <span class="count" id="join-count">${SYNC ? '…' : joins.length}</span>
          ${SYNC ? `<span class="badge badge-ok">${icon('check', 12)} ${L('Google Sheet connected', 'Google Sheet જોડાયેલ')}</span>` : ''}</h3>
        <p class="muted small">${L('Check that each person belongs to the Rana Samaj before approving. Only approved members can open the app.', 'મંજૂરી આપતા પહેલાં ખાતરી કરો કે વ્યક્તિ રાણા સમાજની છે. ફક્ત મંજૂર સભ્યો જ એપ ખોલી શકે છે.')}</p>
        ${SYNC ? '<div id="remote-joins"></div>' : joins.length ? queue(joins) : `<p class="muted">${L('No join requests waiting.', 'કોઈ જોડાણ વિનંતી બાકી નથી.')}</p>`}
      </section>
      ${SYNC ? `<section class="card admin-members">
        <h3 class="card-title">${icon('key', 18)} ${L('Members & PIN reset', 'સભ્યો અને PIN રીસેટ')}</h3>
        <p class="muted small">${L('If a member forgets their PIN, reset it here and tell them the temporary PIN privately.', 'કોઈ સભ્ય PIN ભૂલી જાય તો અહીં રીસેટ કરો અને કામચલાઉ PIN ખાનગી રીતે જણાવો.')}</p>
        <div id="admin-members"><p class="muted small">${L('Loading…', 'લોડ થઈ રહ્યું છે…')}</p></div>
      </section>` : ''}
      <div class="kpis">${kpis.map((k) => `<div class="kpi"><span class="module-ic">${icon(k[0], 18)}</span><strong>${k[1]}</strong><small>${L(k[2], k[3])}</small></div>`).join('')}</div>
      <div class="two-col">
        <section class="card">
          <h3 class="card-title">${icon('shield', 18)} ${L('Listings to verify', 'ચકાસવાની યાદીઓ')} ${SYNC ? '<span class="count" id="verify-count">…</span>' : `<span class="count">${others.length}</span>`}</h3>
          ${SYNC ? `<p class="muted small">${L('Businesses, vendors, clinics, help requests and matrimony profiles appear to members only after you approve them.', 'વ્યવસાય, વેન્ડર, ક્લિનિક, સહાય વિનંતી અને મેટ્રિમોની પ્રોફાઇલ તમે મંજૂર કરો પછી જ સભ્યોને દેખાય છે.')}</p><div id="remote-verify"><p class="muted small">${L('Loading…', 'લોડ થઈ રહ્યું છે…')}</p></div>`
            : others.length ? queue(others) : `<p class="muted">${L('All caught up. Nothing pending.', 'બધું પૂર્ણ. કંઈ બાકી નથી.')}</p>`}
        </section>
        <section class="card">
          <h3 class="card-title">${icon('chart', 18)} ${L('Members by city', 'શહેર મુજબ સભ્યો')}</h3>
          <div class="bars">${cities.map((c) => `<div class="bar-row"><span>${esc(c[0])}</span><div class="bar"><i style="width:${(c[1] / max) * 100}%"></i></div><b>${c[1]}</b></div>`).join('')}</div>
        </section>
      </div>
      <section class="card">
        <h3 class="card-title">${icon('rupee', 18)} ${L('Proposed revenue model for maintenance', 'જાળવણી માટે પ્રસ્તાવિત આવક મોડેલ')}</h3>
        <div class="table-wrap"><table><thead><tr><th>${L('Service', 'સેવા')}</th><th>${L('Proposed pricing', 'પ્રસ્તાવિત ફી')}</th></tr></thead>
        <tbody>${pricing.map((p) => `<tr><td>${L(p[0], p[1])}</td><td>${L(p[2], p[3])}</td></tr>`).join('')}</tbody></table></div>
        <p class="privacy-note">${icon('shield', 14)} ${L('Suggested prices only. The Samaj committee approves the revenue model, privacy policy and financial process.', 'ફક્ત સૂચિત કિંમતો. આવક મોડેલ, ગોપનીયતા નીતિ અને નાણાકીય પ્રક્રિયા સમાજ સમિતિ મંજૂર કરશે.')}</p>
      </section>`;
  };

  /* ---- global search */
  V.search = function (_, params) {
    const q = (params.get('q') || '').trim();
    const groups = [
      ['users', 'Members', 'સભ્યો', S.members.filter((m) => match(q, m.name, m.profession, m.city, m.company, (m.skills || []).join(' '))).map((m) => [`#/member/${m.id}`, m.name, m.profession + ' · ' + m.city])],
      ['store', 'Businesses', 'વ્યવસાયો', S.bazaar.filter((b) => match(q, b.name, b.desc, b.city, b.category)).map((b) => ['#/bazaar', b.name, b.desc])],
      ['briefcase', 'Jobs', 'નોકરીઓ', S.jobs.filter((j) => match(q, j.title, j.company, j.city, j.skills.join(' '))).map((j) => ['#/careers', j.title, j.company + ' · ' + j.city])],
      ['factory', 'Vendors', 'વેન્ડર્સ', S.vendors.filter((v) => match(q, v.name, v.products, v.city)).map((v) => ['#/industry', v.name, v.products])],
      ['feed', 'Posts', 'પોસ્ટ', S.posts.filter((p) => match(q, p.title, p.body, p.author)).map((p) => ['#/feed', p.title, p.author])]
    ].filter((g) => g[3].length);
    const total = groups.reduce((n, g) => n + g[3].length, 0);
    return pageHead('search', 'Search results', 'શોધ પરિણામો', `${total} results for “${q}”`, `“${q}” માટે ${total} પરિણામો`) +
      `<form class="hero-search inline" data-form="search">${icon('search', 20)}<input name="q" type="search" value="${esc(q)}"><button class="btn btn-primary" type="submit">${L('Search', 'શોધો')}</button></form>` +
      (groups.length ? groups.map((g) => `<section class="section"><h2 class="group-title">${icon(g[0], 18)} ${L(g[1], g[2])} <span class="count">${g[3].length}</span></h2>
        <div class="stack">${g[3].slice(0, 6).map((r) => `<a class="card result" href="${r[0]}"><strong>${esc(r[1])}</strong><span class="muted small">${esc(r[2])}</span></a>`).join('')}</div></section>`).join('')
        : empty('Nothing found. Try “Java”, “Bharuch”, “cake” or “doctor”.', 'કંઈ મળ્યું નથી. “Java”, “Bharuch”, “cake” કે “doctor” અજમાવો.'));
  };

  /* ------------------------------------------------------------- modals */
  function openModal(title, body) {
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-backdrop" data-action="close-modal"></div>
      <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <header><h2>${esc(title)}</h2><button class="icon-btn" data-action="close-modal" aria-label="Close">${icon('x', 20)}</button></header>
        <div class="modal-body">${body}</div></div>`;
    root.hidden = false;
    document.body.classList.add('no-scroll');
    const f = root.querySelector('input, textarea, select'); if (f) setTimeout(() => f.focus(), 50);
  }
  function closeModal() { const r = $('#modal-root'); r.hidden = true; r.innerHTML = ''; document.body.classList.remove('no-scroll'); }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `${icon('check', 18)}<span>${msg}</span>`;
    $('#toast-root').appendChild(t);
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3000);
  }
  const meName = () => (S.me ? S.me.name : '');
  const mePhone = () => (S.me ? S.me.phone : '');
  const contactFields = () => `
    <label>${L('Your name', 'તમારું નામ')}<input name="name" required value="${esc(meName())}"></label>
    <label>${L('Mobile', 'મોબાઇલ')}<input name="phone" required inputmode="tel" value="${esc(mePhone())}"></label>`;
  const submitRow = (en, gu) => `<div class="row-actions"><button class="btn btn-primary" type="submit">${icon('send', 18)} ${L(en, gu)}</button></div>`;

  /* ------------------------------------------------------------- actions */
  const A = {
    'toggle-lang'() { prefs.lang = prefs.lang === 'gu' ? 'en' : 'gu'; savePrefs(); applyPrefs(); route(); },
    'toggle-theme'() {
      const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      prefs.theme = cur === 'dark' ? 'light' : 'dark'; savePrefs(); applyPrefs();
    },
    'close-modal': closeModal,
    chip(el) {
      setBind(el.dataset.bind, el.dataset.val);
      el.parentElement.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === el));
      refresh(el.dataset.list);
    },
    tab(el) { setBind(el.dataset.bind, el.dataset.val); route(true); },
    connect(el) { A.enquiry(el, null, L('Namaste! I would like to connect with you on Rana Connect.', 'નમસ્તે! હું રાણા કનેક્ટ પર તમારી સાથે જોડાવા માગું છું.')); },
    share(el) {
      const data = { title: el.dataset.title || 'Rana Connect', text: (el.dataset.title || '') + ' — Rana Connect', url: location.href };
      if (navigator.share) { navigator.share(data).catch(() => { }); return; }
      try { navigator.clipboard.writeText(location.href).then(() => toast(L('Link copied', 'લિંક કૉપી થઈ'))).catch(() => toast(L('Copy the link from the address bar', 'સરનામાં બારમાંથી લિંક કૉપી કરો'))); }
      catch (e) { toast(L('Link copied', 'લિંક કૉપી થઈ')); }
    },
    enquiry(el, e, preset) {
      const to = el.dataset.to || '', about = el.dataset.about || '';
      if (to && to === myId()) { toast(L('This is your own listing', 'આ તમારી પોતાની યાદી છે')); return; }
      openModal(L('Send a message', 'સંદેશ મોકલો') + ' — ' + el.dataset.name,
        `<form class="form" data-form="enquiry" data-to="${esc(to)}" data-name="${esc(el.dataset.name)}" data-about="${esc(about)}">
          ${about ? `<p class="muted small">${icon('feed', 13)} ${esc(about)}</p>` : ''}${contactFields()}
          <label>${L('Message', 'સંદેશ')}<textarea name="msg" rows="3" required placeholder="${L('Hello, I am interested…', 'નમસ્તે, મને રસ છે…')}">${esc(preset || '')}</textarea></label>
          ${submitRow('Send', 'મોકલો')}</form>`);
    },
    async helpful(el) {
      const p = S.posts.find((x) => x.id === el.dataset.id); if (!p) return;
      await toggle('like', p.id, {}, { toId: p.ownerId || '' }); refresh('feed-list'); refreshAny();
    },
    'save-post'(el) {
      const id = el.dataset.id;
      if (S.savedPosts[id]) delete S.savedPosts[id]; else S.savedPosts[id] = 1;
      rebuild(); save(); refresh('feed-list'); refresh('saved-list'); refreshAny();
      toast(S.savedPosts[id] ? L('Saved to your list', 'તમારી યાદીમાં સાચવ્યું') : L('Removed from saved', 'સાચવેલામાંથી દૂર કર્યું'));
    },
    async 'delete-own'(el) {
      if (!confirm(L('Delete this? It will be removed for everyone.', 'આ કાઢી નાખવું છે? બધા માટે દૂર થશે.'))) return;
      await del(el.dataset.coll, el.dataset.id); route(true); toast(L('Deleted', 'કાઢી નાખ્યું'));
    },
    'remove-photo'(el) {
      pendingPhoto = '';
      const f = el.closest('form'); const inp = f && f.querySelector('input[name="photo"]'); if (inp) inp.value = '';
      const pv = f && f.querySelector('#photo-preview'); if (pv) pv.innerHTML = '';
    },
    'add-business'() {
      const cats = ['Food', 'Fashion', 'Home business', 'Services', 'Industrial', 'Health'];
      openModal(L('List your business', 'તમારો વ્યવસાય ઉમેરો'), `<form class="form" data-form="business">
        <label>${L('Business name', 'વ્યવસાયનું નામ')}<input name="name" required></label>
        <label>${L('Category', 'શ્રેણી')}<select name="category">${cats.map((c) => `<option value="${c}">${esc(cat(c))}</option>`).join('')}</select></label>
        <label>${L('City', 'શહેર')}<input name="city" required value="${esc(S.me ? S.me.city : '')}"></label>
        <label>${L('What do you offer?', 'તમે શું આપો છો?')}<textarea name="desc" rows="2" required></textarea></label>
        <label>${L('Price / range', 'કિંમત / શ્રેણી')}<input name="price" placeholder="From ₹500"></label>
        ${submitRow('Publish listing', 'લિસ્ટિંગ પ્રકાશિત કરો')}</form>`);
    },
    'add-requirement'() {
      const cats = ['Electrical', 'Mechanical', 'Fabrication', 'Chemicals', 'Safety', 'Logistics'];
      openModal(L('Post a business requirement', 'વ્યવસાયિક જરૂરિયાત મૂકો'), `<form class="form" data-form="requirement">
        <label>${L('What do you need?', 'તમારે શું જોઈએ છે?')}<input name="title" required placeholder="${L('e.g. SS pipes for a new line', 'દા.ત. નવી લાઇન માટે SS પાઇપ')}"></label>
        <label>${L('Category', 'શ્રેણી')}<select name="category">${cats.map((c) => `<option value="${c}">${esc(cat(c))}</option>`).join('')}</select></label>
        <div class="form-grid"><label>${L('Quantity', 'જથ્થો')}<input name="qty" required></label><label>${L('City', 'શહેર')}<input name="city" required value="${esc(S.me ? S.me.city : '')}"></label></div>
        <label>${L('Details', 'વિગતો')}<textarea name="desc" rows="2"></textarea></label>
        ${submitRow('Post requirement', 'જરૂરિયાત મૂકો')}</form>`);
    },
    quote(el) {
      const r = S.requirements.find((x) => x.id === el.dataset.id); if (!r) return;
      if (r.quoted) { toast(L('You have already sent a quotation for this', 'તમે આ માટે ક્વોટેશન મોકલી દીધું છે')); return; }
      openModal(L('Send quotation', 'ક્વોટેશન મોકલો') + ' — ' + r.title, `<form class="form" data-form="quote" data-id="${esc(r.id)}">
        <label>${L('Company name', 'કંપનીનું નામ')}<input name="company" required></label>${contactFields()}
        <label>${L('Quoted amount (₹)', 'ક્વોટ રકમ (₹)')}<input name="amount" required inputmode="numeric"></label>
        ${submitRow('Submit quotation', 'ક્વોટેશન મોકલો')}</form>`);
    },
    'add-job'() {
      const types = ['Full-time', 'Internship', 'Part-time', 'Referral'];
      openModal(L('Post a job', 'નોકરી મૂકો'), `<form class="form" data-form="job">
        <label>${L('Job title', 'પદ')}<input name="title" required></label>
        <div class="form-grid"><label>${L('Company', 'કંપની')}<input name="company" required></label><label>${L('City', 'શહેર')}<input name="city" required></label>
        <label>${L('Type', 'પ્રકાર')}<select name="type">${types.map((t) => `<option value="${t}">${esc(cat(t))}</option>`).join('')}</select></label>
        <label>${L('Experience', 'અનુભવ')}<input name="exp" placeholder="0–2 years"></label></div>
        <label>${L('Salary', 'પગાર')}<input name="salary" placeholder="₹20k / month"></label>
        <label>${L('Skills (comma separated)', 'કૌશલ્ય (અલ્પવિરામથી અલગ)')}<input name="skills"></label>
        ${submitRow('Publish job', 'નોકરી પ્રકાશિત કરો')}</form>`);
    },
    apply(el) {
      const j = S.jobs.find((x) => x.id === el.dataset.id); if (!j) return;
      if (j.applied) { toast(L('You have already applied for this job', 'તમે આ નોકરી માટે અરજી કરી દીધી છે')); return; }
      openModal((j.type === 'Referral' ? L('Ask for referral', 'રેફરલ માંગો') : L('Apply', 'અરજી કરો')) + ' — ' + j.title, `<form class="form" data-form="apply" data-id="${esc(j.id)}">
        ${contactFields()}<label>${L('Qualification & experience', 'લાયકાત અને અનુભવ')}<textarea name="note" rows="3" required></textarea></label>
        <label>${L('Resume link (optional)', 'રિઝ્યુમ લિંક (વૈકલ્પિક)')}<input name="resume" type="url" placeholder="https://"></label>
        ${submitRow('Submit', 'મોકલો')}</form>`);
    },
    'apply-sch'(el) {
      const s = S.scholarships.find((x) => x.id === el.dataset.id); if (!s) return;
      openModal(L('Scholarship application', 'શિષ્યવૃત્તિ અરજી') + ' — ' + s.title, `<form class="form" data-form="apply-sch" data-id="${esc(s.id)}" data-title="${esc(s.title)}">
        <label>${L('Student name', 'વિદ્યાર્થીનું નામ')}<input name="name" required></label>
        <div class="form-grid"><label>${L('Course / class', 'અભ્યાસક્રમ / ધોરણ')}<input name="course" required></label><label>${L('Last result (%)', 'છેલ્લું પરિણામ (%)')}<input name="pct" required inputmode="decimal"></label></div>
        <label>${L('Parent mobile', 'વાલીનો મોબાઇલ')}<input name="phone" required inputmode="tel" value="${esc(mePhone())}"></label>
        <p class="muted small">${L('Mark sheets and income certificate would be uploaded in the production version.', 'પ્રોડક્શન વર્ઝનમાં માર્કશીટ અને આવકનો દાખલો અપલોડ થશે.')}</p>
        ${submitRow('Submit application', 'અરજી મોકલો')}</form>`);
    },
    book(el) {
      const m = S.mentors.find((x) => x.id === el.dataset.id); if (!m) return;
      const mins = el.dataset.mins;
      const d = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
      openModal(`${L('Book', 'બુક કરો')} ${mins} ${L('min with', 'મિનિટ —')} ${m.name}`, `<form class="form" data-form="book" data-id="${esc(m.id)}" data-mins="${mins}">
        <div class="form-grid"><label>${L('Date', 'તારીખ')}<input type="date" name="date" required value="${d}" min="${new Date().toISOString().slice(0, 10)}"></label>
        <label>${L('Time slot', 'સમય')}<select name="slot"><option>6:00 PM</option><option>7:00 PM</option><option>8:00 PM</option><option>Sat 10:00 AM</option><option>Sun 11:00 AM</option></select></label></div>
        <label>${L('What would you like guidance on?', 'તમારે શેના વિશે માર્ગદર્શન જોઈએ છે?')}<textarea name="q" rows="3" required></textarea></label>
        <label>${L('Your name', 'તમારું નામ')}<input name="name" required value="${esc(meName())}"></label>
        ${submitRow('Request session', 'સત્રની વિનંતી મોકલો')}</form>`);
    },
    async congrats(el) {
      const a = S.achievements.find((x) => x.id === el.dataset.id); if (!a) return;
      const on = await toggle('congrats', a.id, {}, { toId: a.ownerId || '' });
      if (on) toast(L(`You congratulated ${esc(a.name)} 🎉`, `તમે ${esc(a.name)} ને અભિનંદન આપ્યા 🎉`));
      refresh('tl-list');
    },
    'add-achievement'() {
      const cats = ['Academic', 'Sports', 'Professional', 'Business'];
      openModal(L('Share an achievement', 'સિદ્ધિ શેર કરો'), `<form class="form" data-form="achievement">
        <div class="form-grid"><label>${L('Name', 'નામ')}<input name="name" required></label><label>${L('City', 'શહેર')}<input name="city" required></label></div>
        <label>${L('Category', 'શ્રેણી')}<select name="category">${cats.map((c) => `<option value="${c}">${esc(cat(c))}</option>`).join('')}</select></label>
        <label>${L('Achievement', 'સિદ્ધિ')}<input name="title" required placeholder="${L('e.g. 95% in Class 10', 'દા.ત. ધોરણ 10માં 95%')}"></label>
        <label>${L('A few words', 'થોડા શબ્દો')}<textarea name="desc" rows="2"></textarea></label>
        ${submitRow('Share', 'શેર કરો')}</form>`);
    },
    async rsvp(el) {
      const e = S.events.find((x) => x.id === el.dataset.id); if (!e) return;
      const on = await toggle('rsvp', e.id, { name: myName() });
      route(true);
      if (on) toast(L('Registered — see you there!', 'નોંધણી થઈ — ત્યાં મળીએ!'));
    },
    'add-event'() {
      openModal(L('Add a Samaj event', 'સમાજનો કાર્યક્રમ ઉમેરો'), `<form class="form" data-form="event">
        <label>${L('Event name', 'કાર્યક્રમનું નામ')}<input name="title" required maxlength="120"></label>
        <div class="form-grid"><label>${L('Date', 'તારીખ')}<input type="date" name="date" required min="${new Date().toISOString().slice(0, 10)}"></label>
        <label>${L('Time', 'સમય')}<input name="time" required placeholder="10:00 AM"></label></div>
        <label>${L('Place', 'સ્થળ')}<input name="place" required></label>
        <label>${L('Details', 'વિગતો')}<textarea name="desc" rows="2" maxlength="400"></textarea></label>
        ${submitRow('Publish event', 'કાર્યક્રમ પ્રકાશિત કરો')}</form>`);
    },
    'become-mentor'() {
      const m = S.mentors.find((x) => x.remote && x.ownerId === myId()) || {};
      openModal(L('Become a mentor', 'મેન્ટર બનો'), `<form class="form" data-form="mentor">
        <p class="muted small">${L('Students and young members will be able to book 15- or 30-minute guidance sessions with you.', 'વિદ્યાર્થીઓ અને યુવાનો તમારી સાથે 15 કે 30 મિનિટનું માર્ગદર્શન સત્ર બુક કરી શકશે.')}</p>
        <label>${L('Your title', 'તમારું પદ / વ્યવસાય')}<input name="title" required value="${esc(m.title || (S.me ? S.me.profession : ''))}"></label>
        <label>${L('Topics you can guide on (comma separated)', 'કયા વિષયો પર માર્ગદર્શન આપી શકો (અલ્પવિરામથી અલગ)')}<input name="topics" required value="${esc((m.topics || []).join(', '))}" placeholder="Engineering careers, Study in UK"></label>
        <div class="form-grid"><label>${L('City', 'શહેર')}<input name="city" required value="${esc(m.city || (S.me ? S.me.city : ''))}"></label>
        <label>${L('Languages', 'ભાષાઓ')}<input name="langs" value="${esc(m.langs || 'Gujarati, English')}"></label></div>
        ${submitRow(m.id ? 'Save' : 'Become a mentor', m.id ? 'સાચવો' : 'મેન્ટર બનો')}</form>`);
    },
    'add-vendor'() {
      const cats = ['Electrical', 'Mechanical', 'Fabrication', 'Chemicals', 'Safety', 'Logistics'];
      openModal(L('List as a vendor / supplier', 'વેન્ડર / સપ્લાયર તરીકે નોંધાવો'), `<form class="form" data-form="vendor">
        <label>${L('Company name', 'કંપનીનું નામ')}<input name="name" required></label>
        <div class="form-grid"><label>${L('Category', 'શ્રેણી')}<select name="category">${cats.map((c) => `<option value="${c}">${esc(cat(c))}</option>`).join('')}</select></label>
        <label>${L('City', 'શહેર')}<input name="city" required value="${esc(S.me ? S.me.city : '')}"></label></div>
        <label>${L('Products / services', 'ઉત્પાદનો / સેવાઓ')}<textarea name="products" rows="2" required></textarea></label>
        <p class="muted small">${icon('shield', 13)} ${L('Shown to members after the Samaj admin verifies it.', 'સમાજ એડમિન ચકાસે પછી સભ્યોને દેખાશે.')}</p>
        ${submitRow('Submit for verification', 'ચકાસણી માટે મોકલો')}</form>`);
    },
    'add-clinic'() {
      openModal(L('List your clinic', 'તમારું ક્લિનિક ઉમેરો'), `<form class="form" data-form="clinic">
        <div class="form-grid"><label>${L('Doctor name', 'ડોક્ટરનું નામ')}<input name="name" required value="${esc(S.me ? S.me.name : '')}"></label>
        <label>${L('Specialty', 'વિશેષતા')}<input name="specialty" required placeholder="General Physician"></label>
        <label>${L('Clinic / hospital', 'ક્લિનિક / હોસ્પિટલ')}<input name="clinic" required></label>
        <label>${L('City', 'શહેર')}<input name="city" required value="${esc(S.me ? S.me.city : '')}"></label></div>
        <label>${L('Timings', 'સમય')}<input name="timing" placeholder="Mon–Sat, 10 AM–1 PM"></label>
        <label>${L('Offer for members (optional)', 'સભ્યો માટે ઓફર (વૈકલ્પિક)')}<input name="offer" placeholder="10% off for members"></label>
        ${submitRow('Submit for verification', 'ચકાસણી માટે મોકલો')}</form>`);
    },
    'ask-help'() {
      openModal(L('Request support', 'સહાયની વિનંતી'), `<form class="form" data-form="helpreq">
        <label>${L('Type', 'પ્રકાર')}<select name="type">${['Medical', 'Education', 'Other'].map((t) => `<option value="${t}">${esc(cat(t))}</option>`).join('')}</select></label>
        <label>${L('What is the support for?', 'સહાય શેના માટે?')}<input name="title" required maxlength="120"></label>
        <div class="form-grid"><label>${L('City', 'શહેર')}<input name="city" required value="${esc(S.me ? S.me.city : '')}"></label>
        <label>${L('Amount needed', 'જરૂરી રકમ')}<input name="need" required placeholder="₹50,000"></label></div>
        <p class="muted small">${icon('shield', 13)} ${L('The Samaj admin verifies every request before it is shown.', 'દરેક વિનંતી દર્શાવતા પહેલાં સમાજ એડમિન ચકાસે છે.')}</p>
        ${submitRow('Submit request', 'વિનંતી મોકલો')}</form>`);
    },
    contribute(el) {
      openModal(L('Support', 'સહાય') + ' — ' + el.dataset.title, `<form class="form" data-form="contribute" data-id="${esc(el.dataset.id || '')}" data-to="${esc(el.dataset.to || '')}" data-title="${esc(el.dataset.title)}">
        <p class="muted">${L('In the production version, contributions go only through the Samaj trust’s official account with a receipt.', 'પ્રોડક્શન વર્ઝનમાં સહાય ફક્ત સમાજ ટ્રસ્ટના સત્તાવાર ખાતા દ્વારા રસીદ સાથે થશે.')}</p>
        ${contactFields()}<label>${L('Pledge amount (₹)', 'સહાય રકમ (₹)')}<input name="amount" required inputmode="numeric" placeholder="1000"></label>
        ${submitRow('Pledge support', 'સહાયનો સંકલ્પ કરો')}</form>`);
    },
    ask(el) { ask(el.dataset.q); },
    print() { window.print(); },
    logout() {
      if (!confirm(L('Remove your demo profile from this browser?', 'આ બ્રાઉઝરમાંથી તમારી ડેમો પ્રોફાઇલ દૂર કરવી છે?'))) return;
      if (SYNC && S.me && S.me.token && meStatus() !== 'approved') api('withdraw', { id: S.me.id, token: S.me.token });
      stopPoll();
      S.members = S.members.filter((m) => m.id !== (S.me && S.me.id));
      S.pending = S.pending.filter((p) => p.memberId !== (S.me && S.me.id));
      S.me = null; save(); location.hash = '#/';
    },
    'fill-sample'() {
      const f = $('form[data-form="register"]'); if (!f) return;
      const v = { name: 'Rahul Rana', phone: '98765 43210', fatherName: 'Mahendrabhai Rana', native: 'Jhagadia', city: 'Bharuch', country: 'India', profession: 'Software Engineer', category: 'IT', company: 'Self-employed', education: 'B.E. Computer', blood: 'B+', family: 4, skills: 'Java, Spring Boot, React', reference: 'Amit Rana, Bharuch' };
      Object.keys(v).forEach((k) => { if (f.elements[k]) f.elements[k].value = v[k]; });
      f.elements.consent.checked = true; f.elements.donor.checked = true;
    },
    review(el) {
      const remote = !!el.dataset.remote;
      let p;
      if (remote) {
        const q = remoteReqs.find((x) => x.id === el.dataset.id); if (!q) return;
        p = { id: q.id, name: q.name, type: 'Member', ts: new Date(q.submittedAt).getTime() || Date.now(),
          info: { phone: q.phone, fatherName: q.fatherName, native: q.native, city: [q.city, q.country].filter(Boolean).join(', '), profession: q.profession, education: q.education, family: q.family, blood: q.blood, reference: q.reference } };
      } else p = S.pending.find((x) => x.id === el.dataset.id);
      if (!p) return;
      const rAttr = remote ? ' data-remote="1"' : '';
      const info = p.info || {};
      const labels = [['phone', 'Mobile', 'મોબાઇલ'], ['fatherName', 'Father / guardian', 'પિતા / વાલી'], ['native', 'Native place', 'વતન'], ['city', 'City', 'શહેર'],
        ['profession', 'Profession', 'વ્યવસાય'], ['education', 'Education', 'શિક્ષણ'], ['family', 'Family members', 'કુટુંબના સભ્યો'], ['blood', 'Blood group', 'બ્લડ ગ્રુપ'], ['reference', 'Reference', 'સંદર્ભ']];
      const rows = labels.filter((l) => info[l[0]]).map((l) => `<div><dt>${L(l[1], l[2])}</dt><dd>${esc(info[l[0]])}</dd></div>`).join('');
      const isJoin = p.type === 'Member';
      const reasons = [['Not a member of the Rana Samaj', 'રાણા સમાજના સભ્ય નથી'], ['Details incomplete or incorrect', 'વિગતો અધૂરી કે ખોટી'], ['Duplicate request', 'ડુપ્લિકેટ વિનંતી'], ['Could not verify', 'ચકાસણી થઈ શકી નથી']];
      openModal(L('Review', 'ચકાસણી') + ' — ' + p.name, `
        <div class="review-head">${avatar(p.name, 48)}<div><strong>${esc(p.name)}</strong><small class="muted">${esc(cat(p.type))} · ${ago(p.ts)}</small></div></div>
        ${rows ? `<dl class="details review-details">${rows}</dl>` : `<p class="muted">${esc(p.detail)}</p>`}
        ${isJoin ? `<div class="checklist"><p class="small"><b>${L('Before approving, confirm:', 'મંજૂરી પહેલાં ખાતરી કરો:')}</b></p>
          <ul class="plain small"><li>${L('The family and native place belong to the Rana Samaj', 'પરિવાર અને વતન રાણા સમાજના છે')}</li>
          <li>${L('The mobile number is reachable (call if needed)', 'મોબાઇલ નંબર ચાલુ છે (જરૂર પડે તો ફોન કરો)')}</li>
          <li>${L('The reference, if given, knows this person', 'સંદર્ભ આપેલ હોય તો તે આ વ્યક્તિને ઓળખે છે')}</li></ul></div>` : ''}
        <div class="row-actions"><button class="btn btn-primary" data-action="approve" data-id="${esc(p.id)}"${rAttr}>${icon('check', 18)} ${L('Approve', 'મંજૂર કરો')}</button></div>
        <form class="form reject-form" data-form="reject" data-id="${esc(p.id)}"${rAttr}>
          <label>${L('Or reject with a reason', 'અથવા કારણ સાથે નામંજૂર કરો')}<select name="reason">${reasons.map((r) => `<option value="${esc(L(r[0], r[1]))}">${L(r[0], r[1])}</option>`).join('')}</select></label>
          <div class="row-actions"><button class="btn btn-soft btn-danger" type="submit">${icon('x', 18)} ${L('Reject', 'નામંજૂર કરો')}</button></div>
        </form>`);
    },
    approve(el) { if (el.dataset.remote) { decideRemote(el.dataset.id, 'approved'); return; } closeModal(); moderate(el.dataset.id, true); },
    'reload-joins'() { loadRemoteJoins(); },
    async 'reset-pin'(el) {
      if (!confirm(L(`Reset the PIN for ${el.dataset.name}? A new temporary PIN will be shown to you.`, `${el.dataset.name} નો PIN રીસેટ કરવો છે? નવો કામચલાઉ PIN તમને દેખાશે.`))) return;
      el.disabled = true;
      const r = await api('resetPin', { adminToken: adminToken(), id: el.dataset.id });
      el.disabled = false;
      if (!r.ok) { toast(r.error === 'network' ? netErr() : L('Could not reset the PIN', 'PIN રીસેટ થઈ શક્યો નથી')); return; }
      openModal(L('Temporary PIN', 'કામચલાઉ PIN'), `<div class="temp-pin">
        <p>${L(`Share this PIN with ${esc(el.dataset.name)} privately (call or in person):`, `આ PIN ${esc(el.dataset.name)} ને ખાનગી રીતે (ફોન કે રૂબરૂ) જણાવો:`)}</p>
        <p class="pin-big">${esc(r.pin)}</p>
        <p class="muted small">${L('They log in with their mobile number and this PIN. The old PIN no longer works.', 'તેઓ મોબાઇલ નંબર અને આ PIN થી લોગિન કરશે. જૂનો PIN હવે ચાલશે નહીં.')}</p></div>`);
      loadAdminMembers();
    },
    'member-logout'() {
      if (!confirm(L('Log out of Rana Connect on this device?', 'આ ડિવાઇસ પરથી રાણા કનેક્ટમાંથી લોગઆઉટ કરવું છે?'))) return;
      stopPoll();
      S.members = S.members.filter((m) => !m.remote && m.id !== (S.me && S.me.id));
      S.me = null; resetShared();
      toast(L('Logged out', 'લોગઆઉટ થયું')); location.hash = '#/';
    },
    'check-now'(el) { el.disabled = true; checkStatus().finally(() => { el.disabled = false; }); },
    'admin-logout'() { setAdmin(false); if (!isMember()) resetShared(); toast(L('Logged out of admin', 'એડમિનમાંથી લોગઆઉટ થયું')); location.hash = '#/'; route(true); },

    /* matrimony */
    async 'mat-interest'(el) {
      const p = S.matrimony.find((x) => x.id === el.dataset.id); if (!p) return;
      if (S.myMat && p.id === S.myMat.id) return;
      const on = await toggle('matint', p.id, { name: myName(), profileName: p.name }, { toId: p.ownerId || '' });
      route(true);
      if (!on) { delete S.demoAccepted[p.id]; rebuild(); save(); route(true); return; }
      toast(L('Interest sent — the family will be notified', 'રસ મોકલ્યો — પરિવારને જાણ કરાશે'));
      if (!p.remote) { // sample profiles: simulate the family accepting, so the demo shows the next step
        setTimeout(() => { if (!S.matInterest[p.id]) return; S.demoAccepted[p.id] = 1; rebuild(); save(); rerender();
          toast(L(`${esc(p.name)}'s family accepted your interest — photo and contact unlocked`, `${esc(p.name)} ના પરિવારે તમારો રસ સ્વીકાર્યો — ફોટો અને સંપર્ક ખુલ્યા`)); }, 4000);
      }
    },
    async 'mat-accept'(el) {
      if (!S.myMat) return;
      await put('matacc', S.myMat.id + '|' + el.dataset.from, { target: S.myMat.id, name: myName() }, { toId: el.dataset.from });
      route(true); toast(L('Interest accepted — they can now see your photo and contact', 'રસ સ્વીકાર્યો — હવે તેઓ ફોટો અને સંપર્ક જોઈ શકશે'));
    },
    'mat-short'(el) {
      const id = el.dataset.id; if (S.matShort[id]) delete S.matShort[id]; else S.matShort[id] = 1; save(); route(true);
      toast(S.matShort[id] ? L('Added to your shortlist', 'શોર્ટલિસ્ટમાં ઉમેર્યું') : L('Removed from shortlist', 'શોર્ટલિસ્ટમાંથી દૂર કર્યું'));
    },
    'mat-create'() {
      const p = S.myMat || {};
      const whom = [['Self', 'પોતે'], ['Son', 'પુત્ર'], ['Daughter', 'પુત્રી'], ['Brother', 'ભાઈ'], ['Sister', 'બહેન'], ['Relative', 'સંબંધી']];
      openModal(S.myMat ? L('Edit matrimony profile', 'મેટ્રિમોની પ્રોફાઇલ સુધારો') : L('Create matrimony profile', 'મેટ્રિમોની પ્રોફાઇલ બનાવો'), `<form class="form" data-form="mat-profile">
        <div class="form-grid">
          <label>${L('Profile for', 'કોના માટે')}<select name="forWhom">${whom.map((w) => `<option value="${w[0]}" ${p.forWhom === w[0] ? 'selected' : ''}>${L(w[0], w[1])}</option>`).join('')}</select></label>
          <label>${L('Gender', 'જાતિ')}<select name="gender"><option value="F" ${p.gender === 'F' ? 'selected' : ''}>${L('Female', 'સ્ત્રી')}</option><option value="M" ${p.gender === 'M' ? 'selected' : ''}>${L('Male', 'પુરુષ')}</option></select></label>
          <label>${L('Full name', 'પૂરું નામ')}<input name="name" required value="${esc(p.fullName)}"></label>
          <label>${L('Age', 'ઉંમર')}<input name="age" type="number" required min="18" max="70" value="${esc(p.age)}"></label>
          <label>${L('Height', 'ઊંચાઈ')}<input name="height" value="${esc(p.height)}" placeholder="5'6&quot;"></label>
          <label>${L('Education', 'શિક્ષણ')}<input name="education" required value="${esc(p.education)}"></label>
          <label>${L('Profession', 'વ્યવસાય')}<input name="profession" required value="${esc(p.profession)}"></label>
          <label>${L('City', 'શહેર')}<input name="city" required value="${esc(p.city || (S.me ? S.me.city : ''))}"></label>
          <label>${L('Native place', 'વતન')}<input name="native" value="${esc(p.native || (S.me ? S.me.native : ''))}"></label>
          <label>${L('Family type', 'કુટુંબનો પ્રકાર')}<select name="familyType">${[['Joint', 'સંયુક્ત'], ['Nuclear', 'વિભક્ત']].map((f) => `<option value="${f[0]}" ${p.familyType === f[0] ? 'selected' : ''}>${L(f[0], f[1])}</option>`).join('')}</select></label>
          <label class="span-2">${L('Family details', 'કુટુંબની વિગતો')}<input name="familyDetails" value="${esc(p.familyDetails)}" placeholder="${L('Father: business; Mother: homemaker; 1 brother', 'પિતા: વ્યવસાય; માતા: ગૃહિણી; 1 ભાઈ')}"></label>
          <label class="span-2">${L('About', 'પરિચય')}<textarea name="about" rows="2" maxlength="300">${esc(p.about)}</textarea></label>
          <label class="span-2">${L('Partner expectations', 'જીવનસાથી પાસે અપેક્ષા')}<textarea name="expectations" rows="2" maxlength="300">${esc(p.expectations)}</textarea></label>
          <label class="span-2">${L('Photo (optional)', 'ફોટો (વૈકલ્પિક)')}<input type="file" name="photo" accept="image/*"></label>
          <label class="span-2">${L('Who can see the photo?', 'ફોટો કોણ જોઈ શકે?')}<select name="photoVis">
            <option value="interest" ${p.photoVis !== 'members' ? 'selected' : ''}>${L('Only families whose interest I accept', 'ફક્ત જેમનો રસ હું સ્વીકારું તે પરિવારો')}</option>
            <option value="members" ${p.photoVis === 'members' ? 'selected' : ''}>${L('All verified Samaj members', 'બધા ચકાસાયેલ સમાજ સભ્યો')}</option></select></label>
          <div id="photo-preview" class="span-2"></div>
        </div>
        <p class="muted small">${icon('lock', 13)} ${L('Only the first name and initial are shown. Contact details are shared only after you accept an interest.', 'ફક્ત પહેલું નામ અને અટકનો પહેલો અક્ષર દેખાશે. તમે રસ સ્વીકારો પછી જ સંપર્ક શેર થશે.')}</p>
        <label class="check"><input type="checkbox" name="consent" required ${S.myMat ? 'checked' : ''}> ${L('I/we confirm the details are true and consent to show this profile to verified Samaj members.', 'હું/અમે પુષ્ટિ કરીએ છીએ કે વિગતો સાચી છે અને ચકાસાયેલ સમાજ સભ્યોને પ્રોફાઇલ બતાવવા સંમતિ આપીએ છીએ.')} *</label>
        ${submitRow(S.myMat ? 'Save changes' : 'Submit for verification', S.myMat ? 'ફેરફાર સાચવો' : 'ચકાસણી માટે મોકલો')}</form>`);
    },
    /* news, startups, health */
    'add-news'() {
      const cats = ['Notice', 'Committee', 'Congratulations', 'Community', 'Tribute'];
      openModal(L('Post announcement', 'જાહેરાત મૂકો'), `<form class="form" data-form="news">
        <label>${L('Category', 'શ્રેણી')}<select name="category">${cats.map((c) => `<option value="${c}">${esc(cat(c))}</option>`).join('')}</select></label>
        <label>${L('Title', 'શીર્ષક')}<input name="title" required maxlength="120"></label>
        <label>${L('Details', 'વિગતો')}<textarea name="body" rows="3" required maxlength="600"></textarea></label>
        ${submitRow('Publish', 'પ્રકાશિત કરો')}</form>`);
    },
    'add-idea'() {
      const needs = ['Co-founder', 'Mentor', 'Investor', 'Pilot customers'];
      openModal(L('Share your startup idea', 'તમારો સ્ટાર્ટઅપ વિચાર શેર કરો'), `<form class="form" data-form="idea">
        <div class="form-grid"><label>${L('Idea / startup name', 'વિચાર / સ્ટાર્ટઅપનું નામ')}<input name="name" required></label>
        <label>${L('Sector', 'ક્ષેત્ર')}<input name="sector" required placeholder="AgriTech, Food, EdTech…"></label></div>
        <label>${L('Stage', 'તબક્કો')}<select name="stage">${['Idea', 'Prototype', 'Early revenue'].map((s) => `<option value="${s}">${esc(cat(s))}</option>`).join('')}</select></label>
        <label>${L('Your idea in two lines', 'બે લીટીમાં તમારો વિચાર')}<textarea name="pitch" rows="3" required maxlength="300"></textarea></label>
        <fieldset class="needs"><legend>${L('Looking for', 'શોધો છો')}</legend>${needs.map((n) => `<label class="check"><input type="checkbox" name="needs" value="${n}"> ${n}</label>`).join('')}</fieldset>
        ${submitRow('Share idea', 'વિચાર શેર કરો')}</form>`);
    },
    async 'idea-interest'(el) {
      const s = S.startups.find((x) => x.id === el.dataset.id); if (!s) return;
      const on = await toggle('ideaint', s.id, { name: myName() }, { toId: s.ownerId || '' });
      if (on) toast(L(`${esc(s.founder)} will see that you are interested`, `${esc(s.founder)} ને તમારા રસની જાણ થશે`));
      refresh('st-list');
    },
    async 'camp-rsvp'(el) {
      const c = S.healthCamps.find((x) => x.id === el.dataset.id); if (!c) return;
      const on = await toggle('camprsvp', c.id, { name: myName() });
      route(true);
      if (on) toast(L('Registered for the health camp', 'આરોગ્ય શિબિર માટે નોંધણી થઈ'));
    },
    async 'verify-rec'(el) {
      const ok = el.dataset.ok === '1';
      if (!ok && !confirm(L('Reject and remove this listing?', 'આ લિસ્ટિંગ નામંજૂર કરી દૂર કરવી છે?'))) return;
      el.disabled = true;
      const r = await api('verifyRecord', { adminToken: adminToken(), key: el.dataset.key, approve: ok });
      if (!r.ok) { el.disabled = false; toast(syncErr(r)); return; }
      toast(ok ? L('Approved — now visible to members', 'મંજૂર — હવે સભ્યોને દેખાશે') : L('Rejected and removed', 'નામંજૂર કરી દૂર કર્યું'));
      await pull(); loadPendingRecords();
    },
    reset() {
      if (!confirm(L('Reset the demo data on this device? (Shared data in the Google Sheet is not touched.)', 'આ ડિવાઇસ પરનો ડેમો ડેટા રીસેટ કરવો છે? (Google Sheet નો શેર કરેલ ડેટા બદલાશે નહીં.)'))) return;
      const me = SYNC ? S.me : null;
      S = window.RC_SEED(); S.me = me; ['rec', 'savedPosts', 'demoAccepted', 'matShort'].forEach((k) => { S[k] = {}; }); S.recSince = '';
      ui.chat = []; rebuild(); save(); toast(L('Demo data reset', 'ડેમો ડેટા રીસેટ થયો')); location.hash = '#/';
      route(true); pull();
    }
  };

  function memberFromMe(me) {
    return Object.assign({}, me, { company: me.company || '—', education: me.education || '—', profession: me.profession || cat(me.category) });
  }
  function moderate(id, ok, reason) {
    const p = S.pending.find((x) => x.id === id); if (!p) return;
    S.pending = S.pending.filter((x) => x.id !== id);
    const mine = !!(S.me && p.memberId && p.memberId === S.me.id);
    if (ok) {
      if (mine) {
        // The applicant on this device: open the app for them and list them in the directory.
        S.me.status = 'approved'; S.me.verified = true; S.me.rejectReason = '';
        const idx = S.members.findIndex((m) => m.id === S.me.id);
        if (idx >= 0) S.members[idx] = memberFromMe(S.me); else S.members.unshift(memberFromMe(S.me));
      } else {
        const m = S.members.find((x) => x.name === p.name);
        if (m) m.verified = true;
        else if (p.type === 'Member' && p.info) S.members.unshift(Object.assign({ id: uid('m'), name: p.name, country: 'India', category: 'Other', company: '—', skills: [], verified: true }, p.info));
      }
      const v = S.vendors.find((x) => x.name === p.name); if (v) v.verified = true;
      if (p.matId) {
        const mp = S.matrimony.find((x) => x.id === p.matId); if (mp) mp.verified = true;
        if (S.myMat && S.myMat.id === p.matId) S.myMat.verified = true;
      }
    } else {
      if (mine) { S.me.status = 'rejected'; S.me.verified = false; S.me.rejectReason = reason || ''; }
      if (p.matId) { S.matrimony = S.matrimony.filter((x) => x.id !== p.matId); if (S.myMat && S.myMat.id === p.matId) S.myMat = null; }
    }
    save(); route(true);
    toast(ok ? L(`${esc(p.name)} approved`, `${esc(p.name)} મંજૂર`) : L(`${esc(p.name)} rejected`, `${esc(p.name)} નામંજૂર`));
  }
  function refreshAny() { /* home page shows posts too */ if (currentRoute === '') route(true); }

  /* --------------------------------------------------------------- forms */
  const F = {
    search(fd) { const q = (fd.get('q') || '').trim(); if (q) location.hash = '#/search?q=' + encodeURIComponent(q); },
    async register(fd, form) {
      const prev = S.me;
      const approved = meStatus() === 'approved';
      const id = prev ? prev.id : uid('me_');
      const me = {
        id, name: fd.get('name').trim(), phone: fd.get('phone').trim(), city: fd.get('city').trim(), country: (fd.get('country') || 'India').trim(),
        fatherName: fd.get('fatherName').trim(), native: fd.get('native').trim(), reference: fd.get('reference').trim(),
        profession: fd.get('profession').trim(), category: fd.get('category'), company: fd.get('company').trim(), education: fd.get('education').trim(),
        blood: fd.get('blood'), family: Number(fd.get('family')) || 1, skills: fd.get('skills').split(',').map((s) => s.trim()).filter(Boolean),
        donor: !!fd.get('donor'),
        status: approved ? 'approved' : 'pending', verified: approved, rejectReason: '',
        submittedAt: prev && meStatus() === 'pending' ? prev.submittedAt : Date.now(),
        memberNo: prev ? prev.memberNo : 'RC-2026-' + String(1000 + S.members.length + Math.floor(Math.random() * 9000)).slice(-5),
        since: prev ? prev.since : new Date().getFullYear(),
        token: (prev && prev.token) || ('t_' + Math.random().toString(36).slice(2) + Date.now().toString(36))
      };
      if (SYNC && !approved) {
        const pin = String(fd.get('pin') || ''), pin2 = String(fd.get('pin2') || '');
        if (pin || !prev || !prev.hasPin || prev.notSent) {
          if (!/^\d{4,6}$/.test(pin)) { toast(L('PIN must be 4–6 digits', 'PIN 4–6 અંકનો હોવો જોઈએ')); return; }
          if (pin !== pin2) { toast(L('The two PINs do not match', 'બંને PIN સરખા નથી')); return; }
        }
        me.pin = pin;
        const btn = form.querySelector('button[type="submit"]');
        const label = btn.innerHTML;
        btn.disabled = true; btn.textContent = L('Sending…', 'મોકલી રહ્યા છીએ…');
        const r = await api('submit', { request: me });
        btn.disabled = false; btn.innerHTML = label;
        delete me.pin;
        if (!r.ok) {
          if (r.error === 'phone-exists') { toast(L('This mobile number is already registered — please log in', 'આ મોબાઇલ નંબર પહેલેથી નોંધાયેલ છે — કૃપા કરી લોગિન કરો')); location.hash = '#/login'; return; }
          toast(r.error === 'network' ? netErr() : L('Could not send the request (' + esc(r.error) + ')', 'વિનંતી મોકલી શકાઈ નથી (' + esc(r.error) + ')'));
          return;
        }
        me.hasPin = true;
      }
      S.me = me;
      if (approved) {
        const idx = S.members.findIndex((m) => m.id === id);
        if (idx >= 0) S.members[idx] = memberFromMe(me); else S.members.unshift(memberFromMe(me));
      } else if (!SYNC) {
        // (Re)submit the join request for the admin to review (this device only).
        S.pending = S.pending.filter((p) => p.memberId !== id);
        S.pending.unshift({
          id: uid('q'), memberId: id, name: me.name, type: 'Member', detail: me.city + ' · ' + (me.profession || cat(me.category)), ts: Date.now(),
          info: { phone: me.phone, fatherName: me.fatherName, native: me.native, city: me.city + ', ' + me.country, profession: me.profession, education: me.education, family: me.family, blood: me.blood, reference: me.reference }
        });
      }
      save();
      toast(approved ? L('Profile updated', 'પ્રોફાઇલ અપડેટ થઈ') : L('Join request sent — the Samaj admin will review it', 'જોડાણ વિનંતી મોકલી — સમાજ એડમિન તેની ચકાસણી કરશે'));
      location.hash = approved ? '#/card' : '#/';
    },
    async 'member-login'(fd, form) {
      if (!SYNC) { toast(L('Member login works when the Google Sheet is connected', 'Google Sheet જોડાયેલ હોય ત્યારે સભ્ય લોગિન ચાલે છે')); return; }
      const pin = String(fd.get('pin') || '');
      const btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
      const r = await api('login', { phone: fd.get('phone'), pin });
      btn.disabled = false;
      if (!r.ok) {
        const msg = {
          network: netErr(),
          locked: L('Too many wrong PINs. Try again in 15 minutes, or ask the admin to reset your PIN.', 'ઘણી વાર ખોટો PIN. 15 મિનિટ પછી ફરી પ્રયત્ન કરો, અથવા એડમિનને PIN રીસેટ કરવા કહો.'),
          'no-pin': L('No PIN is set for this number yet. Ask the Samaj admin to reset your PIN.', 'આ નંબર માટે હજુ PIN નથી. સમાજ એડમિનને PIN રીસેટ કરવા કહો.'),
          'unknown-action': L('The Google Sheet script needs updating — ask the admin (see SETUP.md).', 'Google Sheet સ્ક્રિપ્ટ અપડેટ કરવી પડશે — એડમિનને કહો (SETUP.md જુઓ).')
        }[r.error] || L('Mobile number or PIN is incorrect', 'મોબાઇલ નંબર કે PIN ખોટો છે') + (r.triesLeft != null ? L(` (${r.triesLeft} tries left)`, ` (${r.triesLeft} પ્રયત્ન બાકી)`) : '');
        toast(msg); return;
      }
      const m = r.member || {};
      S.me = {
        id: m.id, token: r.token, name: m.name, phone: m.phone, city: m.city, country: m.country || 'India', fatherName: m.fatherName, native: m.native,
        reference: m.reference, profession: m.profession, category: m.category || 'Other', company: m.company, education: m.education, blood: m.blood,
        family: Number(m.family) || 1, skills: String(m.skills || '').split(',').map((x) => x.trim()).filter(Boolean), donor: m.donor === 'yes',
        status: m.status, verified: m.status === 'approved', rejectReason: m.rejectReason || '', hasPin: true,
        submittedAt: new Date(m.submittedAt).getTime() || Date.now(),
        memberNo: m.memberNo || ('RC-2026-' + String(Math.floor(10000 + Math.random() * 89999))), since: new Date().getFullYear()
      };
      S.members = S.members.filter((x) => x.id !== S.me.id);
      if (S.me.status === 'approved') S.members.unshift(memberFromMe(S.me));
      resetShared(); pull();
      toast(S.me.status === 'approved' ? L(`Welcome back, ${esc(S.me.name)}!`, `ફરી સ્વાગત છે, ${esc(S.me.name)}!`) : L('Logged in — your request is still under review', 'લોગિન થયું — તમારી વિનંતીની ચકાસણી હજુ ચાલુ છે'));
      location.hash = '#/'; syncMembers(true);
    },
    async 'set-pin'(fd, form) {
      const pin = String(fd.get('pin') || ''), pin2 = String(fd.get('pin2') || '');
      if (!/^\d{4,6}$/.test(pin)) { toast(L('PIN must be 4–6 digits', 'PIN 4–6 અંકનો હોવો જોઈએ')); return; }
      if (pin !== pin2) { toast(L('The two PINs do not match', 'બંને PIN સરખા નથી')); return; }
      form.querySelector('button[type="submit"]').disabled = true;
      const r = await api('setPin', { id: S.me.id, token: S.me.token, pin });
      if (!r.ok) { form.querySelector('button[type="submit"]').disabled = false; toast(r.error === 'network' ? netErr() : L('Could not save the PIN', 'PIN સાચવી શકાયો નથી')); return; }
      S.me.hasPin = true; save(); closeModal();
      toast(L('PIN saved — use it to log in on other devices', 'PIN સચવાયો — બીજા ફોનમાં લોગિન માટે તેનો ઉપયોગ કરો'));
    },
    async 'admin-login'(fd, form) {
      if (SYNC) {
        const btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
        const r = await api('adminLogin', { user: fd.get('user'), pass: fd.get('pass') });
        btn.disabled = false;
        if (r.ok) { setAdmin(true, r.token); if (!isMember()) resetShared(); pull(); toast(L('Welcome, Samaj admin', 'સમાજ એડમિન, આપનું સ્વાગત છે')); location.hash = '#/admin'; }
        else if (r.error === 'network') toast(netErr());
        else if (r.error === 'password-not-set') toast(L('Set ADMIN_PASSWORD in the Apps Script first', 'પહેલા Apps Script માં ADMIN_PASSWORD સેટ કરો'));
        else toast(L('Incorrect username or password', 'યુઝરનેમ કે પાસવર્ડ ખોટો છે'));
        return;
      }
      if (String(fd.get('user')).trim().toLowerCase() === ADMIN.user && fd.get('pass') === ADMIN.pass) {
        setAdmin(true); toast(L('Welcome, Samaj admin', 'સમાજ એડમિન, આપનું સ્વાગત છે')); location.hash = '#/admin';
      } else toast(L('Incorrect username or password', 'યુઝરનેમ કે પાસવર્ડ ખોટો છે'));
    },
    reject(fd, form) {
      if (form.dataset.remote) { decideRemote(form.dataset.id, 'rejected', fd.get('reason')); return; }
      closeModal(); moderate(form.dataset.id, false, fd.get('reason'));
    },
    async 'mat-profile'(fd, form) {
      const gender = fd.get('gender'), age = Number(fd.get('age'));
      if (age < MIN_AGE[gender]) {
        toast(L(`Minimum age for ${gender === 'F' ? 'women' : 'men'} is ${MIN_AGE[gender]}`, `${gender === 'F' ? 'યુવતી' : 'યુવક'} માટે ઓછામાં ઓછી ઉંમર ${MIN_AGE[gender]} છે`));
        return;
      }
      const full = fd.get('name').trim(), parts = full.split(/\s+/);
      const isNew = !S.myMat;
      const file = form.elements.photo && form.elements.photo.files[0];
      let photo = isNew ? '' : (S.rec['matrimony:' + S.myMat.id] || {}).image || '';
      if (file) { try { photo = await compressImage(file); } catch (e) { toast(L('Could not use that photo — try another', 'આ ફોટો વાપરી શકાયો નથી — બીજો અજમાવો')); return; } }
      const data = {
        fullName: full, name: parts[0] + (parts[1] ? ' ' + parts[1][0].toUpperCase() + '.' : ''),
        gender, age, height: fd.get('height').trim() || '—', education: fd.get('education').trim(), profession: fd.get('profession').trim(),
        city: fd.get('city').trim(), country: S.me ? S.me.country : 'India', native: fd.get('native').trim(), familyType: fd.get('familyType'),
        familyDetails: fd.get('familyDetails').trim(), about: fd.get('about').trim(), expectations: fd.get('expectations').trim(),
        forWhom: fd.get('forWhom'), managedBy: fd.get('forWhom') === 'Self' ? 'Self' : 'Parent', photoVis: fd.get('photoVis'),
        contact: S.me ? S.me.phone : ''
      };
      const ok = await put('matrimony', isNew ? uid('mm') : S.myMat.id, data, { image: photo });
      if (!ok) return;
      closeModal(); ui.mat.seek = gender === 'F' ? 'Bride' : 'Groom'; route(true);
      toast(isNew ? L('Profile sent for Samaj verification', 'પ્રોફાઇલ સમાજ ચકાસણી માટે મોકલી') : L('Profile updated — it will be re-verified', 'પ્રોફાઇલ અપડેટ થઈ — ફરી ચકાસણી થશે'));
    },
    async news(fd) {
      const ok = await put('news', uid('n'), { category: fd.get('category'), title: fd.get('title').trim(), body: fd.get('body').trim(), pinned: false });
      if (!ok) return;
      closeModal(); ui.news.cat = 'All'; route(true); toast(L('Announcement published', 'જાહેરાત પ્રકાશિત થઈ'));
    },
    async event(fd) {
      const ok = await put('event', uid('ev'), { title: fd.get('title').trim(), date: fd.get('date'), time: fd.get('time').trim(), place: fd.get('place').trim(), desc: fd.get('desc').trim() });
      if (!ok) return;
      closeModal(); route(true); toast(L('Event published for all members', 'કાર્યક્રમ બધા સભ્યો માટે પ્રકાશિત થયો'));
    },
    async idea(fd) {
      const ok = await put('idea', uid('st'), { name: fd.get('name').trim(), city: S.me ? S.me.city : '—', sector: fd.get('sector').trim(), stage: fd.get('stage'), pitch: fd.get('pitch').trim(), needs: fd.getAll('needs') });
      if (!ok) return;
      closeModal(); ui.startup.stage = 'All'; route(true); toast(L('Your idea is live in Startup Connect', 'તમારો વિચાર સ્ટાર્ટઅપ કનેક્ટમાં મુકાયો'));
    },
    async post(fd, form) {
      const btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
      const ok = await put('post', uid('p'), { role: S.me ? (S.me.profession || cat(S.me.category)) : 'Community member', category: fd.get('category'), title: fd.get('title').trim(), body: fd.get('body').trim() }, { image: pendingPhoto });
      btn.disabled = false;
      if (!ok) return;
      pendingPhoto = ''; form.reset(); ui.feed.cat = 'All'; route(true); toast(L('Posted to the community feed', 'સમુદાય ફીડમાં પોસ્ટ થયું'));
    },
    async enquiry(fd, form) {
      const ok = await put('msg', uid('m'), { text: fd.get('msg').trim(), name: fd.get('name').trim(), phone: fd.get('phone').trim(), toName: form.dataset.name, about: form.dataset.about || '' }, { toId: form.dataset.to || '' });
      if (!ok) return;
      closeModal(); toast(L(`Message sent to ${esc(form.dataset.name)}`, `${esc(form.dataset.name)} ને સંદેશ મોકલ્યો`));
    },
    async business(fd) {
      const ok = await put('bazaar', uid('b'), { name: fd.get('name').trim(), category: fd.get('category'), city: fd.get('city').trim(), desc: fd.get('desc').trim(), price: fd.get('price').trim() || 'On request', featured: false, premium: false });
      if (!ok) return;
      closeModal(); ui.bazaar.cat = 'All'; ui.bazaar.q = ''; route(true);
      toast(isAdmin() ? L('Business listed', 'વ્યવસાય ઉમેરાયો') : L('Sent for verification — it appears for everyone once the admin approves', 'ચકાસણી માટે મોકલ્યું — એડમિન મંજૂર કરે પછી બધાને દેખાશે'));
    },
    async vendor(fd) {
      const ok = await put('vendor', uid('v'), { name: fd.get('name').trim(), category: fd.get('category'), city: fd.get('city').trim(), products: fd.get('products').trim() });
      if (!ok) return;
      closeModal(); ui.ind.tab = 'ven'; route(true); toast(L('Sent for verification', 'ચકાસણી માટે મોકલ્યું'));
    },
    async clinic(fd) {
      const ok = await put('doctor', uid('d'), { name: fd.get('name').trim(), specialty: fd.get('specialty').trim(), clinic: fd.get('clinic').trim(), city: fd.get('city').trim(), timing: fd.get('timing').trim() || '—', offer: fd.get('offer').trim() });
      if (!ok) return;
      closeModal(); route(true); toast(L('Sent for verification', 'ચકાસણી માટે મોકલ્યું'));
    },
    async helpreq(fd) {
      const ok = await put('helpreq', uid('h'), { type: fd.get('type'), title: fd.get('title').trim(), city: fd.get('city').trim(), need: fd.get('need').trim() });
      if (!ok) return;
      closeModal(); route(true); toast(L('Request sent — the Samaj admin will verify it', 'વિનંતી મોકલી — સમાજ એડમિન ચકાસશે'));
    },
    async mentor(fd) {
      const ok = await put('mentor', myId(), { title: fd.get('title').trim(), topics: fd.get('topics').split(',').map((x) => x.trim()).filter(Boolean), city: fd.get('city').trim(), langs: fd.get('langs').trim() });
      if (!ok) return;
      closeModal(); route(true); toast(L('You are now listed as a mentor', 'તમે હવે મેન્ટર તરીકે નોંધાયા છો'));
    },
    async requirement(fd) {
      const ok = await put('requirement', uid('r'), { title: fd.get('title').trim(), company: S.me ? (S.me.company || '—') : '—', city: fd.get('city').trim(), category: fd.get('category'), qty: fd.get('qty').trim(), deadline: L('Open', 'ખુલ્લું'), desc: fd.get('desc').trim() });
      if (!ok) return;
      closeModal(); ui.ind.tab = 'req'; route(true); toast(L('Requirement posted — suppliers can now send quotations', 'જરૂરિયાત મૂકાઈ — હવે સપ્લાયર્સ ક્વોટેશન મોકલી શકે'));
    },
    async quote(fd, form) {
      const r = S.requirements.find((x) => x.id === form.dataset.id); if (!r) return;
      const ok = await put('quote', r.id + '|' + myId(), { target: r.id, company: fd.get('company').trim() });
      if (!ok) return;
      await put('msg', uid('m'), { text: L(`Quotation: ₹${fd.get('amount').trim()} from ${fd.get('company').trim()}`, `ક્વોટેશન: ₹${fd.get('amount').trim()} — ${fd.get('company').trim()}`), name: fd.get('name').trim(), phone: fd.get('phone').trim(), toName: r.by, about: r.title }, { toId: r.ownerId || '' });
      closeModal(); route(true); toast(L('Quotation sent to the buyer', 'ક્વોટેશન ખરીદનારને મોકલાયું'));
    },
    async job(fd) {
      const ok = await put('job', uid('j'), { title: fd.get('title').trim(), company: fd.get('company').trim(), city: fd.get('city').trim(), type: fd.get('type'), exp: fd.get('exp').trim() || '—', salary: fd.get('salary').trim() || '—', skills: fd.get('skills').split(',').map((s) => s.trim()).filter(Boolean) });
      if (!ok) return;
      closeModal(); ui.jobs.type = 'All'; ui.jobs.q = ''; route(true); toast(L('Job published', 'નોકરી પ્રકાશિત થઈ'));
    },
    async apply(fd, form) {
      const j = S.jobs.find((x) => x.id === form.dataset.id); if (!j) return;
      const ok = await put('application', j.id + '|' + myId(), { target: j.id, job: j.title, company: j.company, name: fd.get('name').trim(), phone: fd.get('phone').trim(), note: fd.get('note').trim(), resume: fd.get('resume').trim() }, { toId: j.ownerId || '' });
      if (!ok) return;
      closeModal(); route(true); toast(L('Application sent to the employer', 'અરજી નોકરીદાતાને મોકલાઈ'));
    },
    async 'apply-sch'(fd, form) {
      const ok = await put('schapp', form.dataset.id + '|' + myId(), { target: form.dataset.id, scholarship: form.dataset.title, name: fd.get('name').trim(), course: fd.get('course').trim(), pct: fd.get('pct').trim(), phone: fd.get('phone').trim() });
      if (!ok) return;
      closeModal(); toast(L(`Application received for ${esc(form.dataset.title)} — the committee will contact you`, `${esc(form.dataset.title)} માટે અરજી મળી — સમિતિ તમારો સંપર્ક કરશે`));
    },
    async book(fd, form) {
      const m = S.mentors.find((x) => x.id === form.dataset.id); if (!m) return;
      const ok = await put('booking', uid('bk'), { target: m.id, mentor: m.name, date: fd.get('date'), slot: fd.get('slot'), mins: form.dataset.mins, q: fd.get('q').trim(), name: fd.get('name').trim(), phone: mePhone() }, { toId: m.ownerId || '' });
      if (!ok) return;
      closeModal(); route(true); toast(L(`Session requested with ${esc(m.name)}`, `${esc(m.name)} સાથે સત્રની વિનંતી મોકલી`));
    },
    async achievement(fd) {
      const ok = await put('achievement', uid('a'), { name: fd.get('name').trim(), city: fd.get('city').trim(), category: fd.get('category'), title: fd.get('title').trim(), desc: fd.get('desc').trim() });
      if (!ok) return;
      closeModal(); ui.talent.cat = 'All'; route(true); toast(L('Achievement shared 🎉', 'સિદ્ધિ શેર થઈ 🎉'));
    },
    async contribute(fd, form) {
      const ok = await put('pledge', uid('pl'), { target: form.dataset.id, title: form.dataset.title, amount: fd.get('amount').trim(), name: fd.get('name').trim(), phone: fd.get('phone').trim() }, { toId: form.dataset.to || '' });
      if (!ok) return;
      closeModal(); route(true); toast(L('Thank you! Your pledge has been recorded — the Samaj trust will contact you.', 'આભાર! તમારો સંકલ્પ નોંધાયો — સમાજ ટ્રસ્ટ તમારો સંપર્ક કરશે.'));
    },
    chat(fd, form) { const q = (fd.get('q') || '').trim(); if (!q) return; form.reset(); ask(q); }
  };

  /* --------------------------------------------------------------- router */
  const ROUTES = {
    '': 'home', modules: 'modules', directory: 'directory', member: 'member', global: 'global', register: 'register', card: 'card',
    feed: 'feed', bazaar: 'bazaar', industry: 'industry', careers: 'careers', education: 'education', mentors: 'mentors',
    talent: 'talent', events: 'events', help: 'help', assistant: 'assistant', admin: 'admin', search: 'search',
    matrimony: 'matrimony', news: 'news', startup: 'startup', health: 'health', login: 'login', 'admin-login': 'adminLogin', messages: 'messages'
  };
  const NAV = [
    ['', 'home', 'Home', 'હોમ'], ['directory', 'users', 'People', 'સભ્યો'], ['feed', 'feed', 'Feed', 'ફીડ'], ['bazaar', 'store', 'Bazaar', 'બજાર'],
    ['industry', 'factory', 'Industry', 'ઉદ્યોગ'], ['careers', 'briefcase', 'Jobs', 'નોકરી'], ['education', 'cap', 'Education', 'શિક્ષણ'], ['admin', 'shield', 'Admin', 'એડમિન']
  ];
  const BOTTOM = [
    ['', 'home', 'Home', 'હોમ'], ['directory', 'users', 'People', 'સભ્યો'], ['feed', 'feed', 'Feed', 'ફીડ'], ['card', 'idcard', 'My Card', 'કાર્ડ'], ['modules', 'grid', 'More', 'વધુ']
  ];
  let currentRoute = null;

  let renderChrome = function (r) {
    const acc = access();
    const top = acc === 'admin' ? NAV : acc === 'member' ? NAV.filter((n) => n[0] !== 'admin') : [];
    const bottom = acc === 'admin' ? BOTTOM.slice(0, 4).concat([['admin', 'shield', 'Admin', 'એડમિન']])
      : acc === 'member' ? BOTTOM
        : [['', 'home', acc === 'guest' ? 'Home' : 'Status', acc === 'guest' ? 'હોમ' : 'સ્થિતિ'], ['register', 'idcard', acc === 'guest' ? 'Join' : 'My request', acc === 'guest' ? 'જોડાઓ' : 'મારી વિનંતી'], ['login', 'lock', 'Login', 'લોગિન']];
    $('#topnav').innerHTML = top.map((n) => `<a href="#/${n[0]}" class="${r === n[0] ? 'active' : ''}">${L(n[2], n[3])}</a>`).join('');
    const bn = $('#bottomnav');
    bn.style.gridTemplateColumns = `repeat(${bottom.length}, 1fr)`;
    bn.innerHTML = bottom.map((n) => `<a href="#/${n[0] === 'card' && !S.me ? 'register' : n[0]}" class="${r === n[0] ? 'active' : ''}">${icon(n[1], 22)}<span>${L(n[2], n[3])}</span></a>`).join('');
    $('#brand-tag').textContent = L('Grow Together', 'સાથે મળી આગળ વધીએ');
    $('#lang-btn').textContent = prefs.lang === 'gu' ? 'EN' : 'ગુ';
    $('#lang-btn').title = prefs.lang === 'gu' ? 'Switch to English' : 'ગુજરાતીમાં જુઓ';
    const cta = acc === 'member' ? ['#/card', L('My Card', 'મારું કાર્ડ')]
      : acc === 'admin' ? ['#/admin', L('Admin', 'એડમિન')]
        : acc === 'guest' ? ['#/login', L('Login', 'લોગિન')] : ['#/', L('My request', 'મારી વિનંતી')];
    const mb = $('#msg-btn');
    if (mb) {
      mb.hidden = !(acc === 'member' || acc === 'admin');
      const n = unreadCount();
      mb.innerHTML = icon('feed', 20) + (n ? `<span class="dot-count">${n > 9 ? '9+' : n}</span>` : '');
      mb.setAttribute('aria-label', L('Messages', 'સંદેશાઓ') + (n ? ` (${n})` : ''));
    }
    $('#cta-register').setAttribute('href', cta[0]);
    $('#cta-register').textContent = cta[1];
    $('#demo-banner').innerHTML = `${icon('sparkle', 14)} ${L('Demo preview with fictional sample data — proposed model, not a live service.', 'નમૂનાના ડેટા સાથેનું ડેમો — એપ્લિકેશનનું પ્રસ્તાવિત મોડેલ, કાર્યરત સેવા નથી.')}`;
    $('#footer').innerHTML = `<div class="footer-inner">
      <div><strong>Rana Connect</strong><p>${L('Connect People. Create Opportunities. Grow Together.', 'લોકોને જોડીએ. તકો સર્જીએ. સાથે મળી આગળ વધીએ.')}</p></div>
      <p class="muted small">${L('Proposed model of the application with fictional sample data. Data is stored only in this browser.', 'નમૂનાના ડેટા સાથે એપ્લિકેશનનું પ્રસ્તાવિત મોડેલ. ડેટા ફક્ત આ બ્રાઉઝરમાં સંગ્રહિત છે.')}</p>
      <p class="jay">જય માતાજી · જય રાણા સમાજ</p></div>`;
  };

  function route(keepScroll) {
    const raw = location.hash.replace(/^#\/?/, '');
    const [pathPart, qs] = raw.split('?');
    const parts = pathPart.split('/').filter(Boolean);
    const r = parts[0] || '';
    // Members-only guard: everything except the welcome/status page, join form and admin login needs approval.
    if (r === 'admin' && !isAdmin()) { location.replace('#/admin-login'); return; }
    if (r === 'admin-login' && isAdmin()) { location.replace('#/admin'); return; }
    if (r === 'login' && hasAccess() && !isAdmin()) { location.replace('#/'); return; }
    if (!hasAccess() && !OPEN_ROUTES.includes(r)) {
      if (ROUTES[r]) toast(L('Members only — your request must be approved first', 'ફક્ત સભ્યો માટે — પહેલા તમારી વિનંતી મંજૂર થવી જોઈએ'));
      location.replace('#/'); return;
    }
    const view = V[ROUTES[r]] || V.home;
    const changed = currentRoute !== r;
    currentRoute = ROUTES[r] ? r : '';
    lists = {}; after = [];
    renderChrome(currentRoute);
    const app = $('#app');
    app.className = 'page page-' + (ROUTES[r] || 'home');
    app.innerHTML = view(parts[1], new URLSearchParams(qs || ''));
    after.forEach((fn) => fn());
    if (SYNC && currentRoute === '' && meStatus() === 'pending' && !S.me.notSent) startPoll(); else stopPoll();
    if (SYNC && currentRoute === 'directory') syncMembers();
    if (changed && keepScroll !== true) window.scrollTo(0, 0);
    document.title = currentRoute ? `${(NAV.concat(BOTTOM).find((n) => n[0] === r) || [, , cap(r)])[2]} · Rana Connect` : 'Rana Connect';
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function applyPrefs() {
    const html = document.documentElement;
    if (prefs.theme) html.dataset.theme = prefs.theme; else delete html.dataset.theme;
    html.lang = prefs.lang === 'gu' ? 'gu' : 'en';
    const dark = prefs.theme ? prefs.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    $('#theme-btn').innerHTML = icon(dark ? 'sun' : 'moon', 20);
  }

  /* ---------------------------------------------------------- listeners */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !A[el.dataset.action]) return;
    if (el.tagName === 'A') e.preventDefault();
    A[el.dataset.action](el, e);
  });
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (!f.dataset || !F[f.dataset.form]) return;
    e.preventDefault();
    F[f.dataset.form](new FormData(f), f);
  });
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.dataset || !el.dataset.bind || !el.dataset.list) return;
    setBind(el.dataset.bind, el.value);
    refresh(el.dataset.list);
  });
  // Photo pickers (feed post, matrimony profile): compress and preview.
  document.addEventListener('change', async (e) => {
    const el = e.target;
    if (!el || el.tagName !== 'INPUT' || el.type !== 'file' || el.name !== 'photo') return;
    const file = el.files && el.files[0]; if (!file) return;
    try {
      const img = await compressImage(file);
      if (el.form && el.form.dataset.form === 'post') pendingPhoto = img;
      const pv = el.form && el.form.querySelector('#photo-preview'); if (pv) pv.innerHTML = photoPreview(img);
    } catch (err) { el.value = ''; toast(L('Could not use that photo — try another', 'આ ફોટો વાપરી શકાયો નથી — બીજો અજમાવો')); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#modal-root').hidden) closeModal(); });
  window.addEventListener('hashchange', () => route());
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyPrefs);
  // Re-render QR codes once the optional QR library finishes loading.
  window.addEventListener('load', () => { if (window.QRCode && (currentRoute === 'card' || currentRoute === 'member')) route(true); });

  /* ------------------------------------------------------------- PWA */
  let installEvt = null;
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function updateInstallBtn() {
    const b = $('#install-btn'); if (!b) return;
    b.hidden = isStandalone() || !(installEvt || isIOS);
    b.textContent = L('Install app', 'એપ ઇન્સ્ટોલ કરો');
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; updateInstallBtn(); });
  window.addEventListener('appinstalled', () => { installEvt = null; updateInstallBtn(); toast(L('Rana Connect installed on your device', 'રાણા કનેક્ટ તમારા ફોનમાં ઇન્સ્ટોલ થયું')); });
  A.install = function () {
    if (installEvt) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; updateInstallBtn(); }); return; }
    openModal(L('Install Rana Connect', 'રાણા કનેક્ટ ઇન્સ્ટોલ કરો'), `<ol class="install-steps">
      <li>${L('Open this page in <b>Safari</b>.', 'આ પેજ <b>Safari</b>માં ખોલો.')}</li>
      <li>${L('Tap the <b>Share</b> button (square with an arrow).', '<b>Share</b> બટન (તીર સાથેનું ચોરસ) દબાવો.')}</li>
      <li>${L('Choose <b>Add to Home Screen</b>, then <b>Add</b>.', '<b>Add to Home Screen</b> પસંદ કરો, પછી <b>Add</b> દબાવો.')}</li></ol>
      <p class="muted small">${L('The app opens full-screen from your home screen and works offline.', 'એપ હોમ સ્ક્રીન પરથી ફુલ-સ્ક્રીનમાં ખુલશે અને ઓફલાઇન પણ ચાલશે.')}</p>`);
  };
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { }); });
  }
  const _chrome = renderChrome;
  renderChrome = function (r) { _chrome(r); updateInstallBtn(); };

  rebuild();
  applyPrefs();
  route();
  if (SYNC) {
    setTimeout(() => { syncMembers(true); askForPinIfMissing(); pull(); }, 800);
    setInterval(() => { if (document.visibilityState === 'visible') pull(); }, 15000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(); });
  }
})();
