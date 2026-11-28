/* Rana Connect — demonstration app (vanilla JS, no backend).
   Data lives in this browser's localStorage. Works from file:// too. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- state */
  const KEY = 'rc_demo_v1';
  const PREFS = 'rc_prefs_v1';

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const d = JSON.parse(raw); if (d && d.v === 1) return d; }
    } catch (e) { /* storage unavailable */ }
    return window.RC_SEED();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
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

  function pageHead(ic, en, gu, subEn, subGu, actions) {
    return `<header class="page-head">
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
        { r: 'admin', ic: 'shield', en: 'Admin', gu: 'એડમિન', sen: 'Verification & reports', sgu: 'ચકાસણી અને અહેવાલ' }
      ]));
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
        <button class="btn btn-primary btn-sm" data-action="connect" data-name="${esc(m.name)}">${icon('plus', 16)} ${L('Connect', 'જોડાઓ')}</button>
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
    return `<a class="back" href="#/directory">← ${L('Back to directory', 'ડિરેક્ટરી પર પાછા')}</a>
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
          <button class="btn btn-primary" data-action="connect" data-name="${esc(m.name)}">${icon('plus', 18)} ${L('Connect', 'જોડાઓ')}</button>
          <button class="btn btn-soft" data-action="enquiry" data-name="${esc(m.name)}">${icon('send', 18)} ${L('Message', 'સંદેશ')}</button>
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
    return pageHead('idcard', S.me ? 'Edit your profile' : 'Member registration', S.me ? 'પ્રોફાઇલ સુધારો' : 'સભ્ય નોંધણી',
      'Register once and get a digital membership card with QR code.', 'એક વખત નોંધણી કરો અને QR કોડ સાથે ડિજિટલ સભ્યપદ કાર્ડ મેળવો.') +
      `<form class="card form" data-form="register">
        <div class="form-grid">
          <label>${L('Full name', 'પૂરું નામ')} *<input name="name" required value="${esc(me.name)}" placeholder="${L('e.g. Rahul Rana', 'દા.ત. રાહુલ રાણા')}"></label>
          <label>${L('Mobile number', 'મોબાઇલ નંબર')} *<input name="phone" required inputmode="tel" minlength="8" maxlength="16" value="${esc(me.phone)}" placeholder="98765 43210"></label>
          <label>${L('City / village', 'શહેર / ગામ')} *<input name="city" required value="${esc(me.city)}" placeholder="Bharuch"></label>
          <label>${L('Country', 'દેશ')}<input name="country" value="${esc(me.country || 'India')}"></label>
          <label>${L('Profession', 'વ્યવસાય')}<input name="profession" value="${esc(me.profession)}" placeholder="${L('e.g. Software Engineer', 'દા.ત. સોફ્ટવેર એન્જિનિયર')}"></label>
          <label>${L('Field', 'ક્ષેત્ર')}<select name="category">${cats.map((c) => `<option value="${c}" ${me.category === c ? 'selected' : ''}>${esc(cat(c))}</option>`).join('')}</select></label>
          <label>${L('Organisation / college', 'સંસ્થા / કોલેજ')}<input name="company" value="${esc(me.company)}"></label>
          <label>${L('Education', 'શિક્ષણ')}<input name="education" value="${esc(me.education)}"></label>
          <label>${L('Blood group', 'બ્લડ ગ્રુપ')}<select name="blood">${bloods.map((b) => `<option ${me.blood === b ? 'selected' : ''}>${b}</option>`).join('')}</select></label>
          <label>${L('Family members', 'કુટુંબના સભ્યો')}<input name="family" type="number" min="1" max="30" value="${esc(me.family || 4)}"></label>
          <label class="span-2">${L('Skills (comma separated)', 'કૌશલ્ય (અલ્પવિરામથી અલગ)')}<input name="skills" value="${esc((me.skills || []).join(', '))}" placeholder="Java, Teaching, Accounting"></label>
        </div>
        <label class="check"><input type="checkbox" name="donor" ${me.donor ? 'checked' : ''}> ${L('I am willing to be listed as a blood donor', 'હું રક્તદાતા તરીકે નોંધાવા તૈયાર છું')}</label>
        <label class="check"><input type="checkbox" name="consent" required ${S.me ? 'checked' : ''}> ${L('I agree to share my profile with verified Samaj members.', 'હું મારી પ્રોફાઇલ ચકાસાયેલ સમાજ સભ્યો સાથે શેર કરવા સંમત છું.')} *</label>
        <div class="row-actions">
          <button class="btn btn-primary" type="submit">${icon('check', 18)} ${S.me ? L('Save changes', 'ફેરફાર સાચવો') : L('Register & create my card', 'નોંધણી કરો અને કાર્ડ બનાવો')}</button>
          ${S.me ? '' : `<button class="btn btn-soft" type="button" data-action="fill-sample">${L('Fill sample details', 'નમૂનાની વિગતો ભરો')}</button>`}
        </div>
      </form>`;
  };

  function cardHTML(me) {
    return `<div class="member-card" id="member-card">
      <div class="mc-top">
        <span class="brand-mark sm">R</span>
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
        <button class="btn btn-text" data-action="logout">${icon('logout', 18)} ${L('Remove my demo profile', 'મારી ડેમો પ્રોફાઇલ દૂર કરો')}</button>
      </div>
      <p class="privacy-note center">${icon('shield', 14)} ${L('Your card shows “verification pending” until a Samaj admin approves it (try it in Admin).', 'સમાજ એડમિન મંજૂરી આપે ત્યાં સુધી કાર્ડ પર “ચકાસણી બાકી” દેખાશે (એડમિનમાં અજમાવો).')}</p>`;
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
      <p>${esc(p.body)}</p>
      <footer class="post-actions">
        <button class="pa ${p.liked ? 'on' : ''}" data-action="helpful" data-id="${esc(p.id)}">${icon('thumb', 16)} ${L('Helpful', 'ઉપયોગી')} · ${p.helpful}</button>
        <button class="pa" data-action="enquiry" data-name="${esc(p.author)}">${icon('send', 16)} ${L('Enquiry', 'પૂછપરછ')}</button>
        <button class="pa ${p.saved ? 'on' : ''}" data-action="save-post" data-id="${esc(p.id)}">${icon('bookmark', 16)} ${p.saved ? L('Saved', 'સાચવ્યું') : L('Save', 'સાચવો')}</button>
        <button class="pa" data-action="share" data-title="${esc(p.title)}">${icon('share', 16)} ${L('Share', 'શેર')}</button>
      </footer>
    </article>`;
  }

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
          <div class="composer-foot">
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
            <h3>${esc(b.name)} ${b.premium ? `<span class="badge badge-prem">${icon('star', 11)} ${L('Premium', 'પ્રીમિયમ')}</span>` : ''}</h3>
            <p class="muted small">${esc(b.owner)} · ${icon('pin', 12)} ${esc(b.city)}</p>
            <p>${esc(b.desc)}</p>
            <div class="biz-foot"><strong>${esc(b.price)}</strong><span class="tag">${esc(cat(b.category))}</span></div>
            <div class="row-actions">
              <button class="btn btn-primary btn-sm" data-action="enquiry" data-name="${esc(b.name)}">${icon('send', 16)} ${L('Enquire', 'પૂછપરછ')}</button>
              <button class="btn btn-soft btn-sm" data-action="share" data-title="${esc(b.name)}">${icon('share', 16)}</button>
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
          <div class="row-actions"><button class="btn btn-primary btn-sm" data-action="quote" data-id="${esc(r.id)}">${icon('rupee', 16)} ${L('Send quotation', 'ક્વોટેશન મોકલો')}</button></div>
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
            <div class="rating">${icon('star', 14)} ${v.rating.toFixed(1)}</div>
            <div class="row-actions"><button class="btn btn-primary btn-sm" data-action="enquiry" data-name="${esc(v.name)}">${L('Request quote', 'ક્વોટ માંગો')}</button></div>
          </article>`).join('')}</div>` : empty('No vendors found.', 'કોઈ વેન્ડર મળ્યા નથી.');
      };
      body = `<div class="toolbar">${searchBox('ind.q', 'ven-list', ui.ind.q, L('Search pumps, cables, PPE, transport…', 'પંપ, કેબલ, PPE, ટ્રાન્સપોર્ટ શોધો…'))}</div>
        ${chips('ind.cat', 'ven-list', cats, ui.ind.cat)}${mount('ven-list', list)}`;
    }
    return pageHead('factory', 'Industry Connect', 'ઉદ્યોગ કનેક્ટ', 'Business requirement exchange — post needs, find suppliers, receive quotations.', 'બિઝનેસ જરૂરિયાત એક્સચેન્જ — જરૂરિયાત મૂકો, સપ્લાયર શોધો, ક્વોટેશન મેળવો.',
      `<button class="btn btn-primary" data-action="add-requirement">${icon('plus', 18)} ${L('Post requirement', 'જરૂરિયાત મૂકો')}</button>`) + tabs + body;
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
          <div class="row-actions"><button class="btn btn-primary btn-sm" data-action="apply" data-id="${esc(j.id)}">${j.type === 'Referral' ? L('Ask for referral', 'રેફરલ માંગો') : L('Apply', 'અરજી કરો')}</button>
          <button class="btn btn-soft btn-sm" data-action="share" data-title="${esc(j.title)}">${icon('share', 16)}</button></div>
        </article>`).join('')}</div>` : empty('No jobs match.', 'કોઈ નોકરી મળી નથી.');
    };
    return pageHead('briefcase', 'Career & Jobs', 'કારકિર્દી અને નોકરી', 'Jobs, internships and referrals from within our community.', 'સમાજની અંદરથી નોકરી, ઇન્ટર્નશિપ અને રેફરલ.',
      `<button class="btn btn-primary" data-action="add-job">${icon('plus', 18)} ${L('Post a job', 'નોકરી મૂકો')}</button>`) +
      `<div class="toolbar">${searchBox('jobs.q', 'job-list', ui.jobs.q, L('Search role, company, skill, city…', 'પદ, કંપની, કૌશલ્ય, શહેર શોધો…'))}</div>
      ${chips('jobs.type', 'job-list', types, ui.jobs.type)}${mount('job-list', list)}
      ${S.applications.length ? `<p class="muted small">${icon('check', 14)} ${L('You have applied to', 'તમે અરજી કરી છે')} ${S.applications.length} ${L('job(s) in this demo.', 'નોકરી(ઓ)માં.')}</p>` : ''}`;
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
    return pageHead('mentor', 'Book a Mentor', 'મેન્ટર બુક કરો', 'Request a 15- or 30-minute guidance session with experienced professionals.', 'અનુભવી વ્યાવસાયિકો સાથે 15 કે 30 મિનિટનું માર્ગદર્શન સત્ર બુક કરો.') +
      (mine.length ? `<div class="card highlight"><h3 class="card-title">${icon('calendar', 18)} ${L('My bookings', 'મારા બુકિંગ')}</h3>
        <ul class="plain">${mine.map((b) => `<li><b>${esc(b.mentor)}</b> — ${esc(b.date)} · ${esc(b.slot)} · ${b.mins} ${L('min', 'મિનિટ')} <span class="badge badge-wait">${L('Requested', 'વિનંતી મોકલી')}</span></li>`).join('')}</ul></div>` : '') +
      `<div class="grid-cards">${S.mentors.map((m) => `
        <article class="card mentor">
          <div class="member-top">${avatar(m.name, 52)}
            <div class="member-id"><a class="member-name" href="#/member/${esc(m.memberId)}">${esc(m.name)}</a><span class="muted">${esc(m.title)}</span>
            <span class="meta">${icon('pin', 13)} ${esc(m.city)}</span></div></div>
          <div class="tags">${m.topics.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          <div class="kv"><span class="rating">${icon('star', 14)} ${m.rating.toFixed(1)}</span><span>${m.sessions} ${L('sessions', 'સત્રો')}</span><span>${esc(m.langs)}</span></div>
          <div class="row-actions">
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
    return pageHead('calendar', 'Samaj Events', 'સમાજના કાર્યક્રમો', 'Events, invitations and registrations — no more missed messages in WhatsApp groups.', 'કાર્યક્રમો, આમંત્રણ અને નોંધણી — WhatsApp ગ્રુપમાં સંદેશ ચૂકી જવાની ચિંતા નહીં.') +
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
          <button class="btn btn-soft btn-sm" data-action="enquiry" data-name="${esc(m.name)}">${L('Request', 'વિનંતી')}</button></div>`).join('')}</div>`
        : empty('No donors with this blood group in the sample data.', 'નમૂના ડેટામાં આ બ્લડ ગ્રુપના રક્તદાતા નથી.');
    };
    return pageHead('heart', 'Helping Hands', 'સહાયનો હાથ', 'Verified social, medical and educational assistance — and a blood donor network.', 'ચકાસાયેલ સામાજિક, તબીબી અને શૈક્ષણિક સહાય — અને રક્તદાતા નેટવર્ક.') +
      `<div class="section-head"><h2>${L('Support requests', 'સહાય વિનંતીઓ')}</h2></div>
      <div class="grid-cards">${S.helpRequests.map((h) => `
        <article class="card">
          <div class="req-head"><span class="badge badge-cat">${esc(cat(h.type))}</span>${verifiedBadge(h.verified)}</div>
          <h3>${esc(h.title)}</h3>
          <p class="muted small">${icon('pin', 12)} ${esc(h.city)} · ${L('Need', 'જરૂર')}: <b>${esc(h.need)}</b></p>
          <div class="progress" role="progressbar" aria-valuenow="${h.raised}" aria-valuemin="0" aria-valuemax="100"><span style="width:${h.raised}%"></span></div>
          <p class="small">${h.raised}% ${L('supported', 'સહાય મળી')}</p>
          <button class="btn btn-primary btn-sm" data-action="contribute" data-title="${esc(h.title)}">${icon('heart', 16)} ${L('Support', 'સહાય કરો')}</button>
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
    return pageHead('shield', 'Admin dashboard', 'એડમિન ડેશબોર્ડ', 'Verification, moderation and reports for the Samaj committee (preview).', 'સમાજ સમિતિ માટે ચકાસણી, મોડરેશન અને અહેવાલ (પૂર્વાવલોકન).',
      `<button class="btn btn-soft" data-action="reset">${icon('refresh', 18)} ${L('Reset demo data', 'ડેમો ડેટા રીસેટ કરો')}</button>`) +
      `<div class="kpis">${kpis.map((k) => `<div class="kpi"><span class="module-ic">${icon(k[0], 18)}</span><strong>${k[1]}</strong><small>${L(k[2], k[3])}</small></div>`).join('')}</div>
      <div class="two-col">
        <section class="card">
          <h3 class="card-title">${icon('shield', 18)} ${L('Pending verifications', 'બાકી ચકાસણીઓ')} <span class="count">${S.pending.length}</span></h3>
          ${S.pending.length ? `<ul class="queue">${S.pending.map((p) => `
            <li>${avatar(p.name, 36)}<div><strong>${esc(p.name)}</strong><small class="muted">${esc(cat(p.type))} · ${esc(p.detail)} · ${ago(p.ts)}</small></div>
              <div class="queue-act"><button class="icon-btn ok" data-action="approve" data-id="${esc(p.id)}" aria-label="Approve">${icon('check', 18)}</button>
              <button class="icon-btn no" data-action="reject" data-id="${esc(p.id)}" aria-label="Reject">${icon('x', 18)}</button></div></li>`).join('')}</ul>`
        : `<p class="muted">${L('All caught up. Nothing pending.', 'બધું પૂર્ણ. કંઈ બાકી નથી.')}</p>`}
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
    connect(el) { toast(L(`Connection request sent to ${esc(el.dataset.name)}`, `${esc(el.dataset.name)} ને જોડાણ વિનંતી મોકલી`)); },
    share(el) {
      const data = { title: el.dataset.title || 'Rana Connect', text: (el.dataset.title || '') + ' — Rana Connect', url: location.href };
      if (navigator.share) { navigator.share(data).catch(() => { }); return; }
      try { navigator.clipboard.writeText(location.href).then(() => toast(L('Link copied', 'લિંક કૉપી થઈ'))).catch(() => toast(L('Copy the link from the address bar', 'સરનામાં બારમાંથી લિંક કૉપી કરો'))); }
      catch (e) { toast(L('Link copied', 'લિંક કૉપી થઈ')); }
    },
    enquiry(el) {
      openModal(L('Send enquiry', 'પૂછપરછ મોકલો') + ' — ' + el.dataset.name,
        `<form class="form" data-form="enquiry" data-to="${esc(el.dataset.name)}">${contactFields()}
          <label>${L('Message', 'સંદેશ')}<textarea name="msg" rows="3" required placeholder="${L('Hello, I am interested…', 'નમસ્તે, મને રસ છે…')}"></textarea></label>
          ${submitRow('Send', 'મોકલો')}</form>`);
    },
    helpful(el) {
      const p = S.posts.find((x) => x.id === el.dataset.id); if (!p) return;
      p.liked = !p.liked; p.helpful += p.liked ? 1 : -1; save(); refresh('feed-list'); refreshAny();
    },
    'save-post'(el) {
      const p = S.posts.find((x) => x.id === el.dataset.id); if (!p) return;
      p.saved = !p.saved; save(); refresh('feed-list'); refresh('saved-list'); refreshAny();
      toast(p.saved ? L('Saved to your list', 'તમારી યાદીમાં સાચવ્યું') : L('Removed from saved', 'સાચવેલામાંથી દૂર કર્યું'));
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
      openModal((j.type === 'Referral' ? L('Ask for referral', 'રેફરલ માંગો') : L('Apply', 'અરજી કરો')) + ' — ' + j.title, `<form class="form" data-form="apply" data-id="${esc(j.id)}">
        ${contactFields()}<label>${L('Qualification & experience', 'લાયકાત અને અનુભવ')}<textarea name="note" rows="3" required></textarea></label>
        <label>${L('Resume link (optional)', 'રિઝ્યુમ લિંક (વૈકલ્પિક)')}<input name="resume" type="url" placeholder="https://"></label>
        ${submitRow('Submit', 'મોકલો')}</form>`);
    },
    'apply-sch'(el) {
      const s = S.scholarships.find((x) => x.id === el.dataset.id); if (!s) return;
      openModal(L('Scholarship application', 'શિષ્યવૃત્તિ અરજી') + ' — ' + s.title, `<form class="form" data-form="apply-sch" data-title="${esc(s.title)}">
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
    congrats(el) {
      const a = S.achievements.find((x) => x.id === el.dataset.id); if (!a) return;
      if (S.congratulated[a.id]) { delete S.congratulated[a.id]; a.congrats--; }
      else { S.congratulated[a.id] = 1; a.congrats++; toast(L(`You congratulated ${esc(a.name)} 🎉`, `તમે ${esc(a.name)} ને અભિનંદન આપ્યા 🎉`)); }
      save(); refresh('tl-list');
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
    rsvp(el) {
      const e = S.events.find((x) => x.id === el.dataset.id); if (!e) return;
      e.rsvp = !e.rsvp; e.going += e.rsvp ? 1 : -1; save(); route(true);
      if (e.rsvp) toast(L('Registered — see you there!', 'નોંધણી થઈ — ત્યાં મળીએ!'));
    },
    contribute(el) {
      openModal(L('Support', 'સહાય') + ' — ' + el.dataset.title, `<form class="form" data-form="contribute">
        <p class="muted">${L('In the production version, contributions go only through the Samaj trust’s official account with a receipt.', 'પ્રોડક્શન વર્ઝનમાં સહાય ફક્ત સમાજ ટ્રસ્ટના સત્તાવાર ખાતા દ્વારા રસીદ સાથે થશે.')}</p>
        ${contactFields()}<label>${L('Pledge amount (₹)', 'સહાય રકમ (₹)')}<input name="amount" required inputmode="numeric" placeholder="1000"></label>
        ${submitRow('Pledge support', 'સહાયનો સંકલ્પ કરો')}</form>`);
    },
    ask(el) { ask(el.dataset.q); },
    print() { window.print(); },
    logout() {
      if (!confirm(L('Remove your demo profile from this browser?', 'આ બ્રાઉઝરમાંથી તમારી ડેમો પ્રોફાઇલ દૂર કરવી છે?'))) return;
      S.members = S.members.filter((m) => m.id !== (S.me && S.me.id));
      S.pending = S.pending.filter((p) => p.memberId !== (S.me && S.me.id));
      S.me = null; save(); location.hash = '#/';
    },
    'fill-sample'() {
      const f = $('form[data-form="register"]'); if (!f) return;
      const v = { name: 'Rahul Rana', phone: '98765 43210', city: 'Bharuch', country: 'India', profession: 'Software Engineer', category: 'IT', company: 'Self-employed', education: 'B.E. Computer', blood: 'B+', family: 4, skills: 'Java, Spring Boot, React' };
      Object.keys(v).forEach((k) => { if (f.elements[k]) f.elements[k].value = v[k]; });
      f.elements.consent.checked = true; f.elements.donor.checked = true;
    },
    approve(el) { moderate(el.dataset.id, true); },
    reject(el) { moderate(el.dataset.id, false); },
    reset() {
      if (!confirm(L('Reset all demo data to the original sample?', 'બધો ડેમો ડેટા મૂળ નમૂના મુજબ રીસેટ કરવો છે?'))) return;
      S = window.RC_SEED(); ui.chat = []; save(); toast(L('Demo data reset', 'ડેમો ડેટા રીસેટ થયો')); location.hash = '#/';
      route(true);
    }
  };

  function moderate(id, ok) {
    const p = S.pending.find((x) => x.id === id); if (!p) return;
    S.pending = S.pending.filter((x) => x.id !== id);
    if (ok) {
      const m = S.members.find((x) => x.name === p.name || x.id === p.memberId); if (m) m.verified = true;
      const v = S.vendors.find((x) => x.name === p.name); if (v) v.verified = true;
      if (S.me && (p.memberId === S.me.id)) S.me.verified = true;
    }
    save(); route(true);
    toast(ok ? L(`${esc(p.name)} approved`, `${esc(p.name)} મંજૂર`) : L(`${esc(p.name)} rejected`, `${esc(p.name)} નામંજૂર`));
  }
  function refreshAny() { /* home page shows posts too */ if (currentRoute === '') route(true); }

  /* --------------------------------------------------------------- forms */
  const F = {
    search(fd) { const q = (fd.get('q') || '').trim(); if (q) location.hash = '#/search?q=' + encodeURIComponent(q); },
    register(fd) {
      const isNew = !S.me;
      const id = S.me ? S.me.id : uid('me_');
      const me = {
        id, name: fd.get('name').trim(), phone: fd.get('phone').trim(), city: fd.get('city').trim(), country: (fd.get('country') || 'India').trim(),
        profession: fd.get('profession').trim(), category: fd.get('category'), company: fd.get('company').trim(), education: fd.get('education').trim(),
        blood: fd.get('blood'), family: Number(fd.get('family')) || 1, skills: fd.get('skills').split(',').map((s) => s.trim()).filter(Boolean),
        donor: !!fd.get('donor'), verified: S.me ? S.me.verified : false,
        memberNo: S.me ? S.me.memberNo : 'RC-2026-' + String(1000 + S.members.length + Math.floor(Math.random() * 9000)).slice(-5),
        since: S.me ? S.me.since : new Date().getFullYear()
      };
      S.me = me;
      const idx = S.members.findIndex((m) => m.id === id);
      const asMember = Object.assign({}, me, { company: me.company || '—', education: me.education || '—', profession: me.profession || cat(me.category) });
      if (idx >= 0) S.members[idx] = asMember; else S.members.unshift(asMember);
      if (isNew) S.pending.unshift({ id: uid('q'), memberId: id, name: me.name, type: 'Member', detail: me.city + ' · ' + (me.profession || cat(me.category)), ts: Date.now() });
      save();
      toast(isNew ? L('Welcome to Rana Connect! Your card is ready.', 'રાણા કનેક્ટમાં આપનું સ્વાગત છે! તમારું કાર્ડ તૈયાર છે.') : L('Profile updated', 'પ્રોફાઇલ અપડેટ થઈ'));
      location.hash = '#/card';
    },
    post(fd, form) {
      S.posts.unshift({ id: uid('p'), author: S.me ? S.me.name : 'Guest member', role: S.me ? (S.me.profession || cat(S.me.category)) : 'Community member', category: fd.get('category'), title: fd.get('title').trim(), body: fd.get('body').trim(), ts: Date.now(), helpful: 0, saved: false });
      save(); form.reset(); ui.feed.cat = 'All'; route(true); toast(L('Posted to the community feed', 'સમુદાય ફીડમાં પોસ્ટ થયું'));
    },
    enquiry(fd, form) { S.enquiries++; save(); closeModal(); toast(L(`Enquiry sent to ${esc(form.dataset.to)}`, `${esc(form.dataset.to)} ને પૂછપરછ મોકલી`)); },
    business(fd) {
      S.bazaar.unshift({ id: uid('b'), name: fd.get('name').trim(), owner: S.me ? S.me.name : 'Community member', category: fd.get('category'), city: fd.get('city').trim(), desc: fd.get('desc').trim(), price: fd.get('price').trim() || 'On request', featured: false, premium: false });
      S.pending.unshift({ id: uid('q'), name: fd.get('name').trim(), type: 'Business', detail: fd.get('city').trim() + ' · ' + fd.get('category'), ts: Date.now() });
      save(); closeModal(); ui.bazaar.cat = 'All'; ui.bazaar.q = ''; route(true); toast(L('Your business is listed', 'તમારો વ્યવસાય ઉમેરાયો'));
    },
    requirement(fd) {
      S.requirements.unshift({ id: uid('r'), title: fd.get('title').trim(), by: S.me ? S.me.name : 'Community member', company: S.me ? (S.me.company || '—') : '—', city: fd.get('city').trim(), category: fd.get('category'), qty: fd.get('qty').trim(), deadline: L('Open', 'ખુલ્લું'), quotes: 0, ts: Date.now(), desc: fd.get('desc').trim() });
      save(); closeModal(); ui.ind.tab = 'req'; route(true); toast(L('Requirement posted — matching vendors will be notified', 'જરૂરિયાત મૂકાઈ — યોગ્ય વેન્ડર્સને જાણ કરાશે'));
    },
    quote(fd, form) {
      const r = S.requirements.find((x) => x.id === form.dataset.id); if (r) r.quotes++;
      save(); closeModal(); route(true); toast(L('Quotation submitted', 'ક્વોટેશન મોકલાયું'));
    },
    job(fd) {
      S.jobs.unshift({ id: uid('j'), title: fd.get('title').trim(), company: fd.get('company').trim(), city: fd.get('city').trim(), type: fd.get('type'), exp: fd.get('exp').trim() || '—', salary: fd.get('salary').trim() || '—', postedBy: S.me ? S.me.name : 'Community member', ts: Date.now(), skills: fd.get('skills').split(',').map((s) => s.trim()).filter(Boolean) });
      save(); closeModal(); ui.jobs.type = 'All'; ui.jobs.q = ''; route(true); toast(L('Job published', 'નોકરી પ્રકાશિત થઈ'));
    },
    apply(fd, form) { S.applications.push({ job: form.dataset.id, ts: Date.now() }); save(); closeModal(); route(true); toast(L('Application sent to the employer', 'અરજી મોકલાઈ')); },
    'apply-sch'(fd, form) { closeModal(); toast(L(`Application received for ${esc(form.dataset.title)}`, `${esc(form.dataset.title)} માટે અરજી મળી`)); },
    book(fd, form) {
      const m = S.mentors.find((x) => x.id === form.dataset.id); if (!m) return;
      S.bookings.unshift({ mentor: m.name, date: fd.get('date'), slot: fd.get('slot'), mins: form.dataset.mins, q: fd.get('q') });
      save(); closeModal(); route(true); toast(L(`Session requested with ${esc(m.name)}`, `${esc(m.name)} સાથે સત્રની વિનંતી મોકલી`));
    },
    achievement(fd) {
      S.achievements.unshift({ id: uid('a'), name: fd.get('name').trim(), city: fd.get('city').trim(), category: fd.get('category'), title: fd.get('title').trim(), desc: fd.get('desc').trim(), congrats: 0 });
      save(); closeModal(); ui.talent.cat = 'All'; route(true); toast(L('Achievement shared 🎉', 'સિદ્ધિ શેર થઈ 🎉'));
    },
    contribute() { closeModal(); toast(L('Thank you! Your pledge has been recorded.', 'આભાર! તમારો સંકલ્પ નોંધાયો.')); },
    chat(fd, form) { const q = (fd.get('q') || '').trim(); if (!q) return; form.reset(); ask(q); }
  };

  /* --------------------------------------------------------------- router */
  const ROUTES = {
    '': 'home', modules: 'modules', directory: 'directory', member: 'member', global: 'global', register: 'register', card: 'card',
    feed: 'feed', bazaar: 'bazaar', industry: 'industry', careers: 'careers', education: 'education', mentors: 'mentors',
    talent: 'talent', events: 'events', help: 'help', assistant: 'assistant', admin: 'admin', search: 'search'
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
    $('#topnav').innerHTML = NAV.map((n) => `<a href="#/${n[0]}" class="${r === n[0] ? 'active' : ''}">${L(n[2], n[3])}</a>`).join('');
    $('#bottomnav').innerHTML = BOTTOM.map((n) => `<a href="#/${n[0] === 'card' && !S.me ? 'register' : n[0]}" class="${r === n[0] || (n[0] === 'card' && r === 'register') ? 'active' : ''}">${icon(n[1], 22)}<span>${L(n[2], n[3])}</span></a>`).join('');
    $('#brand-tag').textContent = L('Grow Together', 'સાથે મળી આગળ વધીએ');
    $('#lang-btn').textContent = prefs.lang === 'gu' ? 'EN' : 'ગુ';
    $('#lang-btn').title = prefs.lang === 'gu' ? 'Switch to English' : 'ગુજરાતીમાં જુઓ';
    $('#cta-register').textContent = S.me ? L('My Card', 'મારું કાર્ડ') : L('Join', 'જોડાઓ');
    $('#cta-register').setAttribute('href', S.me ? '#/card' : '#/register');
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
    const view = V[ROUTES[r]] || V.home;
    const changed = currentRoute !== r;
    currentRoute = ROUTES[r] ? r : '';
    lists = {}; after = [];
    renderChrome(currentRoute);
    const app = $('#app');
    app.className = 'page page-' + (ROUTES[r] || 'home');
    app.innerHTML = view(parts[1], new URLSearchParams(qs || ''));
    after.forEach((fn) => fn());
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

  applyPrefs();
  route();
})();
