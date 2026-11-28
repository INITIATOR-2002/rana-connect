/**
 * Rana Connect — Google Sheet backend for join requests, member login and admin approval.
 *
 * Setup (about 5 minutes) — see SETUP.md:
 *   1. Google Sheet → Extensions → Apps Script → paste this file → SET ADMIN_PASSWORD below.
 *   2. Run "setup" once (allow permissions).
 *   3. Deploy → New deployment → Web app · Execute as: Me · Who has access: Anyone → copy the /exec link.
 *   After editing this script later: Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy.
 *
 * The admin password and member PINs never appear in the public app code.
 * PINs are stored only as salted SHA-256 hashes.
 */

const ADMIN_USER = 'admin';
const ADMIN_PASSWORD = 'CHANGE_ME';          // ← set your own admin password before deploying
const SHEET_NAME = 'Join requests';
const ADMIN_SESSION_SECONDS = 6 * 60 * 60;   // admin stays logged in for 6 hours
const MAX_PIN_TRIES = 5;                     // wrong PINs before a 15-minute lock
const LOCK_SECONDS = 15 * 60;

// New columns are only ever added at the END so existing sheets keep working.
const COLS = ['id', 'token', 'status', 'submittedAt', 'decidedAt', 'rejectReason',
  'name', 'phone', 'fatherName', 'native', 'city', 'country', 'profession', 'category',
  'company', 'education', 'blood', 'family', 'skills', 'reference', 'donor', 'memberNo',
  'pinHash'];
// Fields other approved members may see in the directory (no phone, no token, no PIN).
const PUBLIC_FIELDS = ['id', 'name', 'city', 'country', 'profession', 'category', 'company',
  'education', 'blood', 'skills', 'memberNo'];
// Fields a member gets back about THEMSELVES after logging in on a new device.
const OWN_FIELDS = ['id', 'status', 'rejectReason', 'submittedAt', 'name', 'phone', 'fatherName', 'native',
  'city', 'country', 'profession', 'category', 'company', 'education', 'blood', 'family', 'skills',
  'reference', 'donor', 'memberNo'];

/* ---------------------------------------------------------------- setup */
function setup() {
  sheet_();
  rsheet_();
  if (ADMIN_PASSWORD === 'CHANGE_ME') {
    throw new Error('Set ADMIN_PASSWORD at the top of the script, save, then run setup again.');
  }
}

/* --------------------------------------------------------------- web app */
function doGet() {
  return out_({ ok: true, service: 'Rana Connect', version: 3, time: new Date().toISOString() });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'bad-json' }); }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { return out_(handle_(body || {})); }
  catch (err) { return out_({ ok: false, error: 'server', detail: String(err) }); }
  finally { lock.releaseLock(); }
}

function handle_(b) {
  const sh = sheet_();
  switch (b.action) {
    case 'submit': return submit_(sh, b.request || {});
    case 'status': {
      const row = findOwn_(sh, b);
      if (!row) return { ok: false, error: 'not-found' };
      return { ok: true, status: row.status, rejectReason: row.rejectReason || '', hasPin: !!row.pinHash };
    }
    case 'withdraw': {
      const row = findOwn_(sh, b);
      if (!row) return { ok: false, error: 'not-found' };
      setCells_(sh, row._row, { status: 'withdrawn', decidedAt: new Date().toISOString() });
      return { ok: true };
    }
    case 'members': {
      const row = findOwn_(sh, b);
      if (!row || row.status !== 'approved') return { ok: false, error: 'forbidden' };
      return { ok: true, members: rows_(sh).filter((r) => r.status === 'approved').map((r) => pick_(r, PUBLIC_FIELDS)) };
    }
    case 'login': return login_(sh, b);
    case 'setPin': {
      const row = findOwn_(sh, b);
      if (!row) return { ok: false, error: 'not-found' };
      if (!validPin_(b.pin)) return { ok: false, error: 'bad-pin' };
      setCells_(sh, row._row, { pinHash: hashPin_(row.id, b.pin) });
      return { ok: true };
    }

    /* ---- admin */
    case 'adminLogin': {
      if (ADMIN_PASSWORD === 'CHANGE_ME') return { ok: false, error: 'password-not-set' };
      if (String(b.user || '').trim().toLowerCase() !== ADMIN_USER || String(b.pass || '') !== ADMIN_PASSWORD) {
        Utilities.sleep(800);
        return { ok: false, error: 'wrong-password' };
      }
      const token = Utilities.getUuid();
      CacheService.getScriptCache().put('adm_' + token, '1', ADMIN_SESSION_SECONDS);
      return { ok: true, token: token };
    }
    case 'list': {
      if (!isAdmin_(b)) return { ok: false, error: 'not-admin' };
      const all = rows_(sh);
      const pending = all.filter((r) => r.status === 'pending').map((r) => {
        const o = Object.assign({}, r); delete o.token; delete o.pinHash; delete o._row; return o;
      });
      const count = (s) => all.filter((r) => r.status === s).length;
      return { ok: true, pending: pending, counts: { pending: pending.length, approved: count('approved'), rejected: count('rejected') } };
    }
    case 'adminMembers': {
      if (!isAdmin_(b)) return { ok: false, error: 'not-admin' };
      const members = rows_(sh).filter((r) => r.status === 'approved').map((r) => ({
        id: r.id, name: r.name, phone: r.phone, city: r.city, hasPin: !!r.pinHash, decidedAt: r.decidedAt
      }));
      return { ok: true, members: members };
    }
    case 'decide': {
      if (!isAdmin_(b)) return { ok: false, error: 'not-admin' };
      const row = rows_(sh).filter((r) => r.id === String(b.id || ''))[0];
      if (!row) return { ok: false, error: 'not-found' };
      const approved = b.decision === 'approved';
      setCells_(sh, row._row, {
        status: approved ? 'approved' : 'rejected',
        decidedAt: new Date().toISOString(),
        rejectReason: approved ? '' : clean_(b.reason, 200)
      });
      return { ok: true };
    }
    /* ---- shared module data (posts, RSVPs, bookings, listings …) */
    case 'pull': return pull_(b);
    case 'put': return put_(b);
    case 'del': return del_(b);
    case 'pendingRecords': {
      if (!isAdmin_(b)) return { ok: false, error: 'not-admin' };
      const rs = rrows_().filter((r) => SPEC[r.coll] && SPEC[r.coll].verify && r.verified !== '1' && r.deleted !== '1');
      return { ok: true, records: rs.map((r) => recOut_(r, false)) };
    }
    case 'verifyRecord': {
      if (!isAdmin_(b)) return { ok: false, error: 'not-admin' };
      const r = rrows_().filter((x) => x.key === String(b.key || ''))[0];
      if (!r) return { ok: false, error: 'not-found' };
      const now = new Date().toISOString();
      if (b.approve) setR_(r._row, { verified: '1', updatedAt: now });
      else setR_(r._row, { deleted: '1', updatedAt: now, data: '{}', hasImage: '', image: '' });
      return { ok: true };
    }
    case 'resetPin': {
      if (!isAdmin_(b)) return { ok: false, error: 'not-admin' };
      const row = rows_(sh).filter((r) => r.id === String(b.id || ''))[0];
      if (!row) return { ok: false, error: 'not-found' };
      const temp = String(Math.floor(1000 + Math.random() * 9000)); // 4-digit temporary PIN
      setCells_(sh, row._row, { pinHash: hashPin_(row.id, temp) });
      CacheService.getScriptCache().remove('fail_' + normPhone_(row.phone));
      return { ok: true, pin: temp };
    }
  }
  return { ok: false, error: 'unknown-action' };
}

/* ------------------------------------------------------------- actions */
function submit_(sh, r) {
  if (!r.id || !r.token || !r.name || !r.phone) return { ok: false, error: 'missing-fields' };
  const id = clean_(r.id, 40), token = clean_(r.token, 64);
  const all = rows_(sh);
  const existing = all.filter((x) => x.id === id)[0];
  if (existing && existing.token !== token) return { ok: false, error: 'forbidden' };
  if (existing && existing.status === 'approved') return { ok: false, error: 'already-approved' };

  // One live account per mobile number.
  const phone = normPhone_(r.phone);
  if (phone.length < 8) return { ok: false, error: 'bad-phone' };
  const clash = all.filter((x) => x.id !== id && normPhone_(x.phone) === phone && (x.status === 'pending' || x.status === 'approved'))[0];
  if (clash) return { ok: false, error: 'phone-exists' };

  // A PIN is required for new requests; when editing, an empty PIN keeps the old one.
  let pinHash = existing ? existing.pinHash : '';
  if (r.pin) { if (!validPin_(r.pin)) return { ok: false, error: 'bad-pin' }; pinHash = hashPin_(id, r.pin); }
  if (!pinHash) return { ok: false, error: 'pin-required' };

  const rec = { id: id, token: token, status: 'pending', submittedAt: new Date().toISOString(), decidedAt: '', rejectReason: '', pinHash: pinHash };
  ['name', 'phone', 'fatherName', 'native', 'city', 'country', 'profession', 'category', 'company',
    'education', 'blood', 'reference', 'memberNo'].forEach((k) => { rec[k] = clean_(r[k], 200); });
  rec.family = Number(r.family) || '';
  rec.skills = clean_(Array.isArray(r.skills) ? r.skills.join(', ') : r.skills, 300);
  rec.donor = r.donor ? 'yes' : 'no';

  const line = COLS.map((c) => (rec[c] == null ? '' : rec[c]));
  if (existing) sh.getRange(existing._row, 1, 1, COLS.length).setValues([line]);
  else sh.appendRow(line);
  return { ok: true, status: 'pending' };
}

function login_(sh, b) {
  const phone = normPhone_(b.phone);
  if (phone.length < 8 || !validPin_(b.pin)) return { ok: false, error: 'wrong-pin' };
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('fail_' + phone) || 0);
  if (fails >= MAX_PIN_TRIES) return { ok: false, error: 'locked' };

  // Prefer the approved account, then a pending one, then the latest rejected one.
  const rank = { approved: 0, pending: 1, rejected: 2 };
  const rows = rows_(sh).filter((r) => normPhone_(r.phone) === phone && r.status in rank)
    .sort((a, c) => rank[a.status] - rank[c.status]);
  const row = rows[0];
  if (row && !row.pinHash) return { ok: false, error: 'no-pin' };
  if (!row || row.pinHash !== hashPin_(row.id, b.pin)) {
    cache.put('fail_' + phone, String(fails + 1), LOCK_SECONDS);
    Utilities.sleep(800);
    return { ok: false, error: 'wrong-pin', triesLeft: Math.max(0, MAX_PIN_TRIES - fails - 1) };
  }
  cache.remove('fail_' + phone);
  return { ok: true, token: row.token, member: pick_(row, OWN_FIELDS) };
}

/* ------------------------------------------------- shared module records
   One row per item: a post, a like, an RSVP, a booking, a listing …
   vis 'owner' = only the author, the recipient (toId) and the admin can read it.
   verify = hidden from others until the admin approves it. admin = only the admin may write. */
const RECORDS_SHEET = 'Records';
const RCOLS = ['key', 'coll', 'id', 'owner', 'ownerName', 'toId', 'vis', 'verified', 'deleted',
  'createdAt', 'updatedAt', 'hasImage', 'data', 'image'];
const META_COLS = RCOLS.length - 1; // everything except the (large) image column
const SPEC = {
  post: {}, like: {}, quote: {}, requirement: {}, job: {}, achievement: {}, congrats: {},
  rsvp: {}, camprsvp: {}, idea: {}, ideaint: {}, mentor: {},
  bazaar: { verify: true }, vendor: { verify: true }, doctor: { verify: true }, helpreq: { verify: true }, matrimony: { verify: true },
  application: { vis: 'owner' }, schapp: { vis: 'owner' }, booking: { vis: 'owner' }, pledge: { vis: 'owner' },
  matint: { vis: 'owner' }, matacc: { vis: 'owner' }, msg: { vis: 'owner' },
  news: { admin: true }, event: { admin: true }
};

function rsheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(RECORDS_SHEET);
  if (!sh) sh = ss.insertSheet(RECORDS_SHEET);
  if (sh.getLastRow() === 0) {
    sh.appendRow(RCOLS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, RCOLS.length).setFontWeight('bold');
    sh.getRange(1, 1, 2000, RCOLS.length).setNumberFormat('@');
  }
  return sh;
}

function rrows_() {
  const sh = rsheet_();
  const n = sh.getLastRow() - 1;
  if (n <= 0) return [];
  const values = sh.getRange(2, 1, n, META_COLS).getValues();
  return values.map((r, i) => {
    const o = { _row: i + 2 };
    for (let j = 0; j < META_COLS; j++) o[RCOLS[j]] = r[j] instanceof Date ? r[j].toISOString() : String(r[j] == null ? '' : r[j]);
    return o;
  });
}

function setR_(rowNum, values) {
  const sh = rsheet_();
  Object.keys(values).forEach((k) => { sh.getRange(rowNum, RCOLS.indexOf(k) + 1).setValue(values[k]); });
}

function recOut_(r, withImage) {
  let data = {};
  try { data = JSON.parse(r.data || '{}'); } catch (e) { }
  const out = { key: r.key, coll: r.coll, id: r.id, owner: r.owner, ownerName: r.ownerName, toId: r.toId, vis: r.vis,
    verified: r.verified, deleted: r.deleted, createdAt: r.createdAt, updatedAt: r.updatedAt, data: data, image: '' };
  if (withImage && r.hasImage === '1') out.image = String(rsheet_().getRange(r._row, RCOLS.length).getValue() || '');
  return out;
}

// Who is calling: an approved member (id + token) or the admin (adminToken).
function who_(b) {
  if (isAdmin_(b)) return { id: 'admin', name: 'Samaj Admin', admin: true };
  const row = findOwn_(sheet_(), b);
  if (row && row.status === 'approved') return { id: row.id, name: row.name, admin: false };
  return null;
}

function visible_(r, who) {
  if (who.admin || r.owner === who.id || (r.toId && r.toId === who.id)) return true;
  const spec = SPEC[r.coll] || {};
  if (spec.vis === 'owner') return false;
  if (spec.verify && r.verified !== '1') return false;
  return true;
}

function pull_(b) {
  const who = who_(b);
  if (!who) return { ok: false, error: 'forbidden' };
  const now = new Date().toISOString();
  const since = String(b.since || '');
  const out = rrows_().filter((r) => r.updatedAt > since && visible_(r, who)).map((r) => recOut_(r, r.deleted !== '1'));
  return { ok: true, now: now, records: out };
}

function put_(b) {
  const who = who_(b);
  if (!who) return { ok: false, error: 'forbidden' };
  const rec = b.rec || {};
  const coll = String(rec.coll || ''), spec = SPEC[coll];
  if (!spec) return { ok: false, error: 'bad-collection' };
  if (spec.admin && !who.admin) return { ok: false, error: 'admin-only' };
  const id = String(rec.id || '');
  if (!/^[A-Za-z0-9_|:.\-]{1,90}$/.test(id)) return { ok: false, error: 'bad-id' };
  const data = JSON.stringify(rec.data || {});
  if (data.length > 20000) return { ok: false, error: 'too-big' };
  const image = String(rec.image || '');
  if (image && (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(image) || image.length > 49000)) return { ok: false, error: 'bad-image' };

  const key = coll + ':' + id;
  const sh = rsheet_();
  const existing = rrows_().filter((r) => r.key === key)[0];
  if (existing && existing.owner !== who.id && !who.admin) return { ok: false, error: 'forbidden' };
  const now = new Date().toISOString();
  const row = {
    key: key, coll: coll, id: id,
    owner: existing ? existing.owner : who.id, ownerName: existing ? existing.ownerName : who.name,
    toId: clean_(rec.toId, 60), vis: spec.vis || 'all',
    verified: spec.verify ? (who.admin ? '1' : '') : '1', deleted: '',
    createdAt: existing ? existing.createdAt : now, updatedAt: now,
    hasImage: image ? '1' : '', data: data, image: image
  };
  const line = RCOLS.map((c) => row[c]);
  if (existing) sh.getRange(existing._row, 1, 1, RCOLS.length).setValues([line]);
  else sh.appendRow(line);
  row._row = existing ? existing._row : sh.getLastRow();
  return { ok: true, rec: recOut_(row, false) };
}

function del_(b) {
  const who = who_(b);
  if (!who) return { ok: false, error: 'forbidden' };
  const key = String(b.coll || '') + ':' + String(b.recId || '');
  const r = rrows_().filter((x) => x.key === key)[0];
  if (!r) return { ok: true };
  if (r.owner !== who.id && !who.admin) return { ok: false, error: 'forbidden' };
  setR_(r._row, { deleted: '1', updatedAt: new Date().toISOString(), data: '{}', hasImage: '', image: '' });
  return { ok: true };
}

/* ------------------------------------------------------------- helpers */
function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLS.length).setFontWeight('bold');
    sh.getRange(1, 1, 1000, COLS.length).setNumberFormat('@'); // keep everything as plain text
  } else {
    // Upgrade older sheets: add any missing header columns at the end.
    const width = Math.max(sh.getLastColumn(), 1);
    const head = sh.getRange(1, 1, 1, width).getValues()[0];
    COLS.forEach((c, i) => {
      if (head[i] !== c) {
        sh.getRange(1, i + 1).setValue(c).setFontWeight('bold');
        sh.getRange(2, i + 1, 999, 1).setNumberFormat('@');
      }
    });
  }
  return sh;
}

function rows_(sh) {
  const values = sh.getDataRange().getValues();
  const head = values.shift() || [];
  return values.map((r, i) => {
    const o = { _row: i + 2 };
    COLS.forEach((h) => { o[h] = ''; });
    head.forEach((h, j) => { o[h] = r[j] instanceof Date ? r[j].toISOString() : String(r[j] == null ? '' : r[j]); });
    return o;
  });
}

function findOwn_(sh, b) {
  const id = String(b.id || ''), token = String(b.token || '');
  if (!id || !token) return null;
  return rows_(sh).filter((r) => r.id === id && r.token === token)[0] || null;
}

function setCells_(sh, rowNum, values) {
  Object.keys(values).forEach((k) => { sh.getRange(rowNum, COLS.indexOf(k) + 1).setValue(values[k]); });
}

function isAdmin_(b) { return !!(b.adminToken && CacheService.getScriptCache().get('adm_' + b.adminToken)); }

function normPhone_(p) { return String(p || '').replace(/\D/g, '').slice(-10); }
function validPin_(pin) { return /^\d{4,6}$/.test(String(pin || '')); }
function hashPin_(id, pin) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'rana-connect:' + id + ':' + pin, Utilities.Charset.UTF_8);
  return bytes.map((x) => ('0' + (x & 0xff).toString(16)).slice(-2)).join('');
}

// Trim, cap length, and stop spreadsheet formula injection (=, +, -, @ at the start).
function clean_(v, max) {
  let s = String(v == null ? '' : v).trim().slice(0, max || 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function pick_(o, keys) { const r = {}; keys.forEach((k) => { r[k] = o[k]; }); return r; }

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
