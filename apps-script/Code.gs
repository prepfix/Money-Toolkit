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
  var q;
  try { q = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, code: 'error', msg: 'Invalid request.' }); }
  var pr = handlePayment_(q, e); if (pr) return pr;                    // M-Pesa payments (see the PAYMENTS part below)
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    return out_(handle_(q));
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
  if (row[3] instanceof Date) {                                         // tell the app how many days are left
    var e2 = new Date(row[3]); e2.setHours(0, 0, 0, 0); var t0 = new Date(); t0.setHours(0, 0, 0, 0);
    return { ok: true, days: Math.max(0, Math.round((e2 - t0) / 864e5)) };
  }
  return { ok: true };
}


/* =====================================================================
   PAYMENTS: M-Pesa STK push through Paystack
   Setup: Project Settings > Script properties > PAYSTACK_SECRET = sk_test_... (later sk_live_...)
   Optional: PRICE_USD (12), DAYS_PER_PAYMENT (365).
   Paystack webhook URL = this web app's /exec URL.
   ===================================================================== */
var PAY_SHEET = 'Payments';            // created automatically: one row per payment attempt

function payCfg_() {
  var sp = PropertiesService.getScriptProperties();
  return {
    secret: String(sp.getProperty('PAYSTACK_SECRET') || '').replace(/[\s"'`]/g, ''),
    usd: Number(sp.getProperty('PRICE_USD') || 12),
    days: Number(sp.getProperty('DAYS_PER_PAYMENT') || 365)
  };
}

/** Returns a ContentService response if the request was a payment request, otherwise null. */
function handlePayment_(o, e) {
  try {
    if (o && o.event && o.data && o.data.reference) return payJson_(payWebhook_(o));   // Paystack webhook
    if (!o || (o.a !== 'pay' && o.a !== 'paycheck' && o.a !== 'payprice')) return null;
    if (o.a === 'payprice') return payJson_(payPrice_());
    if (o.a === 'pay') return payJson_(payStart_(o));
    return payJson_(payCheck_(o));
  } catch (err) {
    return payJson_({ ok: false, code: 'error', msg: 'Payment service error. Please try again, or call 0720 872 582 for help.' });
  }
}

function payJson_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- price: $12 at today's rate, rounded up to the next KSh 10 ---------- */
function payPrice_() {
  var c = payCfg_(), cache = CacheService.getScriptCache(), hit = cache.get('kes_rate');
  var rate = hit ? Number(hit) : 0, src = 'cache';
  if (!rate) {
    rate = payFetchRate_();
    src = 'live';
    if (rate) cache.put('kes_rate', String(rate), 6 * 3600);
  }
  if (!rate) rate = Number(PropertiesService.getScriptProperties().getProperty('LAST_KES_RATE') || 0), src = 'last';
  if (!rate) return { ok: false, code: 'rate', msg: 'Could not get today’s exchange rate. Please try again shortly, or call 0720 872 582.' };
  PropertiesService.getScriptProperties().setProperty('LAST_KES_RATE', String(rate));
  var kes = Math.ceil((c.usd * rate) / 10 - 1e-9) * 10;
  return { ok: true, usd: c.usd, rate: rate, kes: kes, days: c.days, src: src };
}

function payFetchRate_() {
  var urls = [
    ['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json', function (j) { return j && j.usd && j.usd.kes; }],
    ['https://open.er-api.com/v6/latest/USD', function (j) { return j && j.rates && j.rates.KES; }]
  ];
  for (var i = 0; i < urls.length; i++) {
    try {
      var r = UrlFetchApp.fetch(urls[i][0], { muteHttpExceptions: true });
      if (r.getResponseCode() === 200) { var v = Number(urls[i][1](JSON.parse(r.getContentText()))); if (v > 0) return v; }
    } catch (err) {}
  }
  return 0;
}

/* ---------- helpers ---------- */
function payPhone9_(p) { var d = String(p || '').replace(/\D/g, ''); return d.length >= 9 ? d.slice(-9) : ''; }

function paySheet_() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(PAY_SHEET);
  if (!sh) {
    sh = ss.insertSheet(PAY_SHEET);
    sh.appendRow(['Date', 'Phone', 'Reference', 'Amount (KSh)', 'Status', 'Activated until', 'Note']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function payFind_(ref) {
  var sh = paySheet_(), v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (String(v[i][2]) === String(ref)) return { row: i + 1, vals: v[i] };
  return null;
}

function paystack_(method, path, body) {
  var c = payCfg_();
  if (!c.secret) throw new Error('PAYSTACK_SECRET missing');
  var opt = { method: method, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + c.secret } };
  if (body) { opt.contentType = 'application/json'; opt.payload = JSON.stringify(body); }
  var r = UrlFetchApp.fetch('https://api.paystack.co' + path, opt);
  var j = {}; try { j = JSON.parse(r.getContentText()); } catch (err) {}
  j._code = r.getResponseCode();
  return j;
}

/* ---------- 1. start the STK push ---------- */
function payStart_(o) {
  var p = payPhone9_(o.p);
  if (!/^[17]\d{8}$/.test(p)) return { ok: false, code: 'phone', msg: 'Enter a valid Safaricom number, e.g. 0712345678.' };
  var payer = payPhone9_(o.m) || p;                                   // M-Pesa number that pays (may be someone else's)
  if (!/^[17]\d{8}$/.test(payer)) return { ok: false, code: 'phone', msg: 'Enter a valid M-Pesa number, e.g. 0712345678.' };
  if (payBlocked_(p)) return { ok: false, code: 'blocked', msg: 'This number has been blocked. Please contact 0720 872 582.' };
  var pr = payPrice_(); if (!pr.ok) return pr;
  var email = String(o.e || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) email = '254' + p + '@mymoney.prepfix.app';
  var res = paystack_('post', '/charge', {
    email: email,
    amount: pr.kes * 100,                 // Paystack takes the amount in cents
    currency: 'KES',
    mobile_money: { phone: '+254' + payer, provider: 'mpesa' },
    metadata: { phone: p, payer: payer, product: 'my-money-toolkit-1-year', usd: pr.usd, rate: pr.rate }
  });
  var d = res.data || {};
  if (!res.status || !d.reference) return { ok: false, code: 'start', msg: (res.message || 'Could not send the M-Pesa prompt.') + ' Please try again, or call 0720 872 582 for help.' };
  paySheet_().appendRow([new Date(), "'" + p, d.reference, pr.kes, d.status || 'sent', '', '']);
  return { ok: true, ref: d.reference, kes: pr.kes, status: d.status, msg: d.display_text || 'Check your phone and enter your M-Pesa PIN.' };
}

/* ---------- 2. check the result (the app asks every few seconds) ---------- */
function payCheck_(o) {
  var ref = String(o.ref || ''), p = payPhone9_(o.p);
  if (!ref) return { ok: false, code: 'ref', msg: 'Missing payment reference.' };
  var res = paystack_('get', '/transaction/verify/' + encodeURIComponent(ref));
  var d = res.data || {}, st = d.status || 'pending';
  if (st === 'success') {
    var a = payActivate_(d, p);
    return a.ok ? { ok: true, paid: true, until: a.until, days: a.days } : a;
  }
  if (st === 'failed' || st === 'abandoned' || st === 'reversed') {
    payMark_(ref, st, '', d.gateway_response || '');
    return { ok: true, paid: false, done: true, status: st, msg: payFailText_(d.gateway_response) };
  }
  return { ok: true, paid: false, done: false, status: st };
}

function payFailText_(g) {
  g = String(g || '').toLowerCase();
  if (g.indexOf('insufficient') > -1) return 'Not enough money in M-Pesa. Top up and try again.';
  if (g.indexOf('cancel') > -1) return 'The payment was cancelled on the phone.';
  if (g.indexOf('timeout') > -1 || g.indexOf('expired') > -1) return 'The M-Pesa prompt timed out. Try again and enter your PIN within 3 minutes.';
  return 'The payment did not go through. Try again, or call 0720 872 582 for help.';
}

/* ---------- 3. Paystack webhook: activates even if the buyer closed the app ---------- */
function payWebhook_(o) {
  if (o.event !== 'charge.success') return { ok: true };
  var res = paystack_('get', '/transaction/verify/' + encodeURIComponent(o.data.reference));   // never trust the webhook body alone
  var d = res.data || {};
  if (d.status === 'success') payActivate_(d, '');
  return { ok: true };
}

/* ---------- activation (runs once per payment) ---------- */
function payActivate_(d, pHint) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var c = payCfg_(), ref = d.reference, meta = d.metadata || {};
    if (typeof meta === 'string') { try { meta = JSON.parse(meta); } catch (err) { meta = {}; } }
    var p = payPhone9_(meta.phone || pHint);
    if (!p) return { ok: false, code: 'phone', msg: 'Payment received but the phone number is missing. Contact 0720 872 582.' };
    if (pHint && payPhone9_(pHint) !== p) return { ok: false, code: 'mismatch', msg: 'This payment belongs to another number.' };
    if (d.currency !== 'KES' || Number(d.amount) < 100) return { ok: false, code: 'amount', msg: 'Payment amount not recognised. Contact 0720 872 582.' };
    var f = payFind_(ref);
    if (f && String(f.vals[4]) === 'success' && f.vals[5]) {          // already activated: do nothing twice
      var fu = f.vals[5] instanceof Date ? Utilities.formatDate(f.vals[5], 'Africa/Nairobi', 'yyyy-MM-dd') : String(f.vals[5]);
      return { ok: true, until: fu, days: c.days, again: true };
    }
    var until = activateNumber_(p, c.days);                             // Users tab: add or extend Expiry
    var u = until ? Utilities.formatDate(until, 'Africa/Nairobi', 'yyyy-MM-dd') : 'no expiry';
    if (f) payMark_(ref, 'success', until || 'no expiry', 'M-Pesa ' + (d.receipt_number || ''));
    else paySheet_().appendRow([new Date(), "'" + p, ref, Number(d.amount) / 100, 'success', until || 'no expiry', 'M-Pesa ' + (d.receipt_number || '')]);
    return { ok: true, until: u, days: c.days };
  } finally { lock.releaseLock(); }
}

function payMark_(ref, status, until, note) {
  var f = payFind_(ref); if (!f) return;
  var sh = paySheet_();
  sh.getRange(f.row, 5).setValue(status);
  if (until) sh.getRange(f.row, 6).setValue(until);
  if (note) sh.getRange(f.row, 7).setValue(note);
}

/* Users tab: add a paid number, or extend its Expiry.
   Status is left alone (empty = allowed). A number with no Expiry never expires, so it is not shortened. */
function payUserRow_(p9) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET), v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (last9_(v[i][0]) === p9) return { sh: sh, r: i + 1, row: v[i] };
  return { sh: sh, r: -1, row: null };
}
function payBlocked_(p9) { var u = payUserRow_(p9); return u.r > 0 && String(u.row[2] || '').trim().toLowerCase() === 'blocked'; }
function activateNumber_(p9, days) {
  var u = payUserRow_(p9), today = new Date(); today.setHours(0, 0, 0, 0);
  if (u.r > 0) {
    var cur = u.row[3];
    if (!(cur instanceof Date) && String(cur || '').trim() === '') return null;     // never expires: keep it that way
    var c = cur instanceof Date ? new Date(cur) : new Date(String(cur));
    var from = (!isNaN(c) && c > today) ? c : today;                                 // renewing early keeps the days left
    var until = new Date(from.getTime()); until.setDate(until.getDate() + days);
    u.sh.getRange(u.r, 4).setValue(until);
    return until;
  }
  var until2 = new Date(today.getTime()); until2.setDate(until2.getDate() + days);
  u.sh.appendRow(['0' + p9, 'Paid via M-Pesa', '', until2, '', '']);
  return until2;
}

/* Run this once from the toolbar to give the script permission to reach Paystack and the exchange-rate sites. */
function testPayments() {
  var p = payPrice_();
  Logger.log('Price today: ' + JSON.stringify(p));
  Logger.log('Paystack key set: ' + (payCfg_().secret ? 'yes' : 'NO - add PAYSTACK_SECRET in Project Settings > Script properties'));
  var raw = String(PropertiesService.getScriptProperties().getProperty('PAYSTACK_SECRET') || ''), k = payCfg_().secret;
  var kind = /^sk_test_/.test(k) ? 'secret TEST key' : /^sk_live_/.test(k) ? 'secret LIVE key' : /^pk_/.test(k) ? 'PUBLIC key (wrong one - use the Secret key)' : 'not a Paystack key';
  Logger.log('Key type: ' + kind + ' | length ' + k.length + ' (should be 48) | had spaces or quotes: ' + (raw !== k ? 'yes' : 'no'));
  try {
    var r = UrlFetchApp.fetch('https://api.paystack.co/balance', { headers: { Authorization: 'Bearer ' + k }, muteHttpExceptions: true });
    Logger.log('Paystack answer: ' + r.getResponseCode() + ' ' + (JSON.parse(r.getContentText()).message || ''));
  } catch (err) { Logger.log('Paystack call error: ' + err); }
}

function testRates() {
  ['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json','https://latest.currency-api.pages.dev/v1/currencies/usd.min.json','https://open.er-api.com/v6/latest/USD'].forEach(function (u) {
    try { var r = UrlFetchApp.fetch(u, { muteHttpExceptions: true }); Logger.log(u + ' -> ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 120)); }
    catch (err) { Logger.log(u + ' -> ERROR ' + err); }
  });
}
