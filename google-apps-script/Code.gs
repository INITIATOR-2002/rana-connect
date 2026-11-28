/**
 * Rana Connect — Google Sheet backend for join requests and admin approval.
 *
 * Setup (about 5 minutes):
 *   1. Create a new Google Sheet.  Extensions → Apps Script.
 *   2. Replace everything in Code.gs with this file and SET ADMIN_PASSWORD below.
 *   3. Run the "setup" function once (approve the permissions it asks for).
 *   4. Deploy → New deployment → type "Web app"
 *        Execute as: Me      Who has access: Anyone
 *      Copy the Web app URL (it ends with /exec) and put it in js/config.js.
 *   After editing this script later: Deploy → Manage deployments → Edit → Version: New version.
 *
 * The sheet "Join requests" holds one row per request. The admin password lives only
 * here (inside your Google account), never in the public app code.
 */

const ADMIN_USER = 'admin';
const ADMIN_PASSWORD = 'CHANGE_ME';          // ← set your own admin password before deploying
const SHEET_NAME = 'Join requests';
const ADMIN_SESSION_SECONDS = 6 * 60 * 60;   // admin stays logged in for 6 hours

const COLS = ['id', 'token', 'status', 'submittedAt', 'decidedAt', 'rejectReason',
  'name', 'phone', 'fatherName', 'native', 'city', 'country', 'profession', 'category',
  'company', 'education', 'blood', 'family', 'skills', 'reference', 'donor', 'memberNo'];
// Fields other approved members may see in the directory (no phone, no token).
const PUBLIC_FIELDS = ['id', 'name', 'city', 'country', 'profession', 'category', 'company',
  'education', 'blood', 'skills', 'memberNo'];

/* ---------------------------------------------------------------- setup */
function setup() {
  sheet_();
  if (ADMIN_PASSWORD === 'CHANGE_ME') {
    throw new Error('Set ADMIN_PASSWORD at the top of the script, save, then run setup again.');
  }
}

/* --------------------------------------------------------------- web app */
function doGet() {
  return out_({ ok: true, service: 'Rana Connect', time: new Date().toISOString() });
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
      return { ok: true, status: row.status, rejectReason: row.rejectReason || '' };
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
      const members = rows_(sh).filter((r) => r.status === 'approved').map((r) => pick_(r, PUBLIC_FIELDS));
      return { ok: true, members: members };
    }
    case 'adminLogin': {
      if (ADMIN_PASSWORD === 'CHANGE_ME') return { ok: false, error: 'password-not-set' };
      if (String(b.user || '').trim().toLowerCase() !== ADMIN_USER || String(b.pass || '') !== ADMIN_PASSWORD) {
        Utilities.sleep(800); // slow down guessing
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
        const o = Object.assign({}, r); delete o.token; delete o._row; return o;
      });
      const count = (s) => all.filter((r) => r.status === s).length;
      return { ok: true, pending: pending, counts: { pending: pending.length, approved: count('approved'), rejected: count('rejected') } };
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
  }
  return { ok: false, error: 'unknown-action' };
}

/* ------------------------------------------------------------- actions */
function submit_(sh, r) {
  if (!r.id || !r.token || !r.name || !r.phone) return { ok: false, error: 'missing-fields' };
  const id = clean_(r.id, 40), token = clean_(r.token, 64);
  const existing = rows_(sh).filter((x) => x.id === id)[0];
  if (existing && existing.token !== token) return { ok: false, error: 'forbidden' };
  if (existing && existing.status === 'approved') return { ok: false, error: 'already-approved' };

  const rec = { id: id, token: token, status: 'pending', submittedAt: new Date().toISOString(), decidedAt: '', rejectReason: '' };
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
  }
  return sh;
}

function rows_(sh) {
  const values = sh.getDataRange().getValues();
  const head = values.shift() || [];
  return values.map((r, i) => {
    const o = { _row: i + 2 };
    head.forEach((h, j) => { o[h] = r[j] instanceof Date ? r[j].toISOString() : String(r[j]); });
    return o;
  });
}

function findOwn_(sh, b) {
  const id = String(b.id || ''), token = String(b.token || '');
  if (!id || !token) return null;
  return rows_(sh).filter((r) => r.id === id && r.token === token)[0] || null;
}

function setCells_(sh, rowNum, values) {
  Object.keys(values).forEach((k) => {
    sh.getRange(rowNum, COLS.indexOf(k) + 1).setValue(values[k]);
  });
}

function isAdmin_(b) {
  return !!(b.adminToken && CacheService.getScriptCache().get('adm_' + b.adminToken));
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
