// PREPFIX My Money Toolkit - registration server (Google Apps Script)
// Sheet tab name must be: Users
// Columns: A Phone | B Name | C Status | D Expiry | E Phone-device | F Last seen
var SHEET = 'Users';

function setup() {                       // run once: creates the Users tab
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  sh.getRange(1, 1, 1, 6).setValues([['Phone', 'Name', 'Status', 'Expiry', 'Device (do not edit)', 'Last seen']]).setFontWeight('bold');
  sh.getRange('A:A').setNumberFormat('@');
  sh.setFrozenRows(1);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('PREPFIX')
    .addItem('Move number to a new phone (clear device)', 'resetDevice')
    .addToUi();
}
function resetDevice() {
  var sh = SpreadsheetApp.getActiveSheet(), r = sh.getActiveRange().getRow();
  if (sh.getName() !== SHEET || r < 2) { SpreadsheetApp.getUi().alert('Click a user row on the Users tab first.'); return; }
  sh.getRange(r, 5).clearContent();
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return out_({ ok: true, msg: 'PREPFIX server running' }); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    return out_(handle_(JSON.parse(e.postData.contents)));
  } catch (err) {
    return out_({ ok: false, code: 'error', msg: 'Server busy. Try again.' });
  } finally { try { lock.releaseLock(); } catch (x) {} }
}

function last9_(v) { var d = String(v || '').replace(/\D/g, ''); return d.length >= 9 ? d.slice(-9) : d; }

function handle_(q) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  var rows = sh.getDataRange().getValues(), idx = -1, p = last9_(q.p);
  if (q.a !== 'login' || !/^\d{9}$/.test(p) || !q.d) return { ok: false, code: 'error', msg: 'Invalid request.' };
  for (var i = 1; i < rows.length; i++) { if (last9_(rows[i][0]) === p) { idx = i; break; } }
  if (idx < 0) return { ok: false, code: 'unregistered' };           // not in your sheet = no entry
  var row = rows[idx], R = idx + 1, now = new Date();
  if (String(row[2] || '').trim().toLowerCase() === 'blocked') return { ok: false, code: 'blocked' };
  if (row[3] instanceof Date) {
    var end = new Date(row[3]); end.setHours(23, 59, 59);
    if (end < now) return { ok: false, code: 'expired' };
  }
  var dev = String(row[4] || '');
  if (dev && dev !== q.d) return { ok: false, code: 'device' };      // number already belongs to another phone
  if (!dev) sh.getRange(R, 5).setValue(q.d);                          // first phone to sign in gets the number
  sh.getRange(R, 6).setValue(now);
  return { ok: true };
}
