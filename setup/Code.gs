/**
 * Anaqa cashier: connects the cashier app to this Google Sheet.
 * Paste it in Extensions > Apps Script, and appsscript.json over the manifest (Project Settings > Show manifest), then Deploy > New deployment > Web app
 * (Execute as: Me. Who has access: Anyone).
 * The first device that connects chooses the password. It is kept in this project's script properties,
 * not in the sheet or in this code. To change it: Project Settings > Script properties > delete PASSWORD.
 * @OnlyCurrentDoc
 */
var ZONE = 'Africa/Cairo';

function doGet() {
  return ContentService.createTextOutput('Anaqa cashier is ready. Copy this page\'s address into the app.');
}

function doPost(e) {
  var out;
  try { out = handle_(JSON.parse(e.postData.contents)); }
  catch (err) { out = { ok: false, error: String(err && err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function handle_(req) {
  var key = String(req.key || ''), lock = LockService.getScriptLock();
  if (key.length < 6) return { ok: false, error: 'short-password' };
  if (closed_()) return { ok: false, error: 'closed' };
  if (req.receipt) return receipt_(req.receipt, key);
  var props = PropertiesService.getScriptProperties(), real = props.getProperty('PASSWORD'), writes = !real || (req.ops && req.ops.length);
  if (writes) lock.waitLock(25000); // one device writes at a time; reading does not wait
  try {
    real = props.getProperty('PASSWORD');
    if (!real) props.setProperty('PASSWORD', real = key);
    if (key !== real) return { ok: false, error: 'wrong-password' };
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss.getSpreadsheetTimeZone() !== ZONE) ss.setSpreadsheetTimeZone(ZONE);
    var results = (req.ops || []).map(function (op) {
      try { OPS[op.type](ss, op); return { id: op.id, ok: true }; }
      catch (err) { return { id: op.id, ok: false, error: String(err && err.message || err) }; }
    });
    if (writes) SpreadsheetApp.flush();
    return { ok: true, results: results, state: state_(ss) };
  } finally { if (writes) lock.releaseLock(); }
}

/** "Cashier open" = No in the Settings tab stops every device from reading and writing. */
function closed_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Settings').getDataRange().getValues().some(function (r) {
    return String(r[0]).trim() === 'Cashier open' && String(r[1]).trim().toLowerCase() === 'no';
  });
}

/**
 * Saves one receipt PDF in a private Drive folder and opens that one file to anyone who has its link.
 * The permission used (drive.file) reaches only files this script made, not the rest of the Drive.
 */
function receipt_(r, key) {
  var props = PropertiesService.getScriptProperties();
  if (key !== props.getProperty('PASSWORD')) return { ok: false, error: 'wrong-password' };
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var mine = function (t) { return t.rows.filter(function (x) { return x['Sale ID'] === r.id; }); };
  var rows = mine(table_(ss, 'Sales', 'Receipt'));
  if (!rows.length) return { ok: false, error: 'Sale not found in the sheet' };
  if (rows[0]['Receipt link']) return { ok: true, link: String(rows[0]['Receipt link']) };
  if (String(r.pdf).length > 3000000) return { ok: false, error: 'The PDF is too large' };
  var bytes = Utilities.base64Decode(r.pdf);
  if (bytes[0] !== 37 || bytes[1] !== 80 || bytes[2] !== 68 || bytes[3] !== 70) return { ok: false, error: 'Not a PDF' };
  var name = 'Anaqa-' + String(rows[0]['Receipt']).replace(/[^\w-]/g, '') + '.pdf', blob = Utilities.newBlob(bytes, 'application/pdf', name);
  var folder = props.getProperty('RECEIPTS_FOLDER'), file;
  var makeFolder = function () {
    folder = Drive.Files.create({ name: 'Anaqa receipts', mimeType: 'application/vnd.google-apps.folder' }).id;
    props.setProperty('RECEIPTS_FOLDER', folder);
  };
  if (!folder) makeFolder();
  try { file = Drive.Files.create({ name: name, parents: [folder] }, blob); }
  catch (err) { makeFolder(); file = Drive.Files.create({ name: name, parents: [folder] }, blob); } // the folder was deleted
  Drive.Permissions.create({ role: 'reader', type: 'anyone' }, file.id);
  var link = 'https://drive.google.com/file/d/' + file.id + '/view', lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var t = table_(ss, 'Sales', 'Receipt');
    if ('Receipt link' in t.col) mine(t).forEach(function (x) { t.sh.getRange(x._row, t.col['Receipt link'] + 1).setValue(link); });
  } finally { lock.releaseLock(); }
  return { ok: true, link: link };
}

/** Reads a tab by its column titles. Only rows with something in keyCol count. */
function table_(ss, name, keyCol) {
  var sh = ss.getSheetByName(name);
  if (!sh) throw new Error('Tab "' + name + '" is missing');
  var v = sh.getDataRange().getValues(), col = {};
  v[0].forEach(function (h, i) { col[String(h).trim()] = i; });
  if (!(keyCol in col)) throw new Error('Column "' + keyCol + '" is missing in ' + name);
  var rows = [], last = 1;
  for (var i = 1; i < v.length; i++) {
    if (v[i][col[keyCol]] === '') continue;
    last = i + 1;
    var o = { _row: i + 1 };
    for (var h in col) o[h] = v[i][col[h]];
    rows.push(o);
  }
  return { sh: sh, col: col, width: v[0].length, rows: rows, next: last + 1 };
}

function append_(t, objs, textCols) {
  if (!objs.length) return;
  var need = t.next + objs.length - 1 - t.sh.getMaxRows();
  if (need > 0) t.sh.insertRowsAfter(t.sh.getMaxRows(), need + 50);
  (textCols || []).forEach(function (h) {
    if (h in t.col) t.sh.getRange(t.next, t.col[h] + 1, objs.length, 1).setNumberFormat('@');
  });
  var grid = objs.map(function (o) {
    var r = []; for (var i = 0; i < t.width; i++) r.push('');
    for (var h in o) if (h in t.col) r[t.col[h]] = o[h];
    return r;
  });
  t.sh.getRange(t.next, 1, objs.length, t.width).setValues(grid);
}

/** Plain text only: a value that starts like a formula loses that sign. */
function text_(s, max) { return String(s == null ? '' : s).replace(/^[\s=+\-@]+/, '').slice(0, max || 200); }
function phone_(s) { return String(s == null ? '' : s).replace(/[^\d+]/g, '').slice(0, 20); }
function num_(n, what) { n = Number(n); if (!isFinite(n)) throw new Error('Bad number: ' + what); return n; }
function day_(s) { if (!/^\d{4}-\d\d-\d\d$/.test(s)) throw new Error('Bad date'); return Utilities.parseDate(s, ZONE, 'yyyy-MM-dd'); }
function fmt_(v, f) { return v instanceof Date ? Utilities.formatDate(v, ZONE, f) : String(v); }
function live_(r) { return String(r['Status']) !== 'Cancelled'; }

function left_(ss) {
  var st = table_(ss, 'Stock', 'Code'), sa = table_(ss, 'Sales', 'Receipt'), lg = table_(ss, 'Stock log', 'Code');
  var sold = {}, moved = {}, left = {}, raw = {};
  sa.rows.forEach(function (r) { if (live_(r)) sold[r['Code']] = (sold[r['Code']] || 0) + (Number(r['Quantity']) || 0); });
  lg.rows.forEach(function (r) { moved[r['Code']] = (moved[r['Code']] || 0) + (Number(r['Change']) || 0); });
  st.rows.forEach(function (r) {
    var c = r['Code'];
    raw[c] = (Number(r['Opening stock']) || 0) + (moved[c] || 0) - (sold[c] || 0);
    left[c] = String(r['Track stock']).trim().toLowerCase() === 'yes' ? raw[c] : null; // null: not tracked, always sells
  });
  return { st: st, sa: sa, lg: lg, raw: raw, left: left };
}

var OPS = {
  sale: function (ss, op) {
    var t = table_(ss, 'Sales', 'Receipt');
    if (t.rows.some(function (r) { return r['Sale ID'] === op.id; })) return; // already written
    if (!op.lines || !op.lines.length) throw new Error('Empty sale');
    var phone = phone_(op.phone), name = text_(op.name, 80), day = day_(op.date);
    append_(t, op.lines.map(function (l, i) {
      var q = num_(l.qty, 'quantity'), p = num_(l.price, 'price'), d = num_(l.discount || 0, 'discount');
      return { 'Receipt': text_(op.receipt, 30), 'Line': i + 1, 'Date': day, 'Time': text_(op.time, 5), 'Code': text_(l.sku, 40),
        'Product': text_(l.product, 80), 'Size': text_(l.size, 20), 'Quantity': q, 'Unit price (EGP)': p, 'Discount (EGP)': d,
        'Total (EGP)': q * p - d, 'Payment': text_(op.pay, 40), 'Customer': name, 'WhatsApp': phone, 'Note': text_(op.note, 200),
        'Status': 'Done', 'Sale ID': op.id };
    }), ['Time', 'WhatsApp']);
    if (phone) customer_(ss, phone, name, day);
  },

  cancel: function (ss, op) {
    var t = table_(ss, 'Sales', 'Receipt'), phone = '', found = false;
    t.rows.forEach(function (r) {
      if (r['Sale ID'] !== op.saleId) return;
      found = true; phone = String(r['WhatsApp']);
      if (live_(r)) t.sh.getRange(r._row, t.col['Status'] + 1).setValue('Cancelled');
    });
    if (!found) throw new Error('Sale not found in the sheet');
    if (phone) { SpreadsheetApp.flush(); customer_(ss, phone, '', null); }
  },

  // Writing a count also starts tracking. mode "set": this many pieces are here now. mode "add": this many more arrived.
  stock: function (ss, op) {
    var s = left_(ss), sku = String(op.sku), q = num_(op.qty, 'quantity');
    if (s.lg.rows.some(function (r) { return r['ID'] === op.id; })) return;
    if (!(sku in s.left)) throw new Error('Unknown item ' + sku);
    var row = s.st.rows.filter(function (r) { return r['Code'] === sku; })[0];
    var before = s.left[sku], real = s.raw[sku];
    var after = op.mode === 'add' && before !== null ? before + q : q;
    append_(s.lg, [{ 'Date': day_(op.date), 'Time': text_(op.time, 5), 'Code': sku, 'Product': row['Product'] + ' ' + row['Size'],
      'Action': op.mode === 'add' ? 'Added' : 'Counted', 'Change': after - real, 'Left after': after, 'ID': op.id }], ['Time']);
    s.st.sh.getRange(row._row, s.st.col['Track stock'] + 1).setValue('Yes');
  },

  // These items sell without a count from now on.
  untrack: function (ss, op) {
    var t = table_(ss, 'Stock', 'Code');
    t.rows.forEach(function (r) { if (op.skus.indexOf(r['Code']) >= 0 && r['Track stock'] !== 'No') t.sh.getRange(r._row, t.col['Track stock'] + 1).setValue('No'); });
  },

  // Adds new sizes, or updates the price and name of ones that exist.
  product: function (ss, op) {
    var t = table_(ss, 'Stock', 'Code'), fresh = [];
    op.rows.forEach(function (p) {
      var sku = text_(p.sku, 40), price = num_(p.price, 'price');
      if (!sku || !text_(p.product)) throw new Error('Item needs a name');
      var old = t.rows.filter(function (r) { return r['Code'] === sku; })[0];
      if (old) t.sh.getRange(old._row, t.col['Price (EGP)'] + 1).setValue(price);
      else fresh.push({ sku: sku, product: text_(p.product, 80), category: text_(p.category, 40), size: text_(p.size, 20), price: price, photo: text_(p.photo, 300) });
    });
    fresh.forEach(function (p, i) {
      var row = t.next + i;
      if (row > t.sh.getMaxRows()) t.sh.insertRowsAfter(t.sh.getMaxRows(), 50);
      var put = { 'Code': p.sku, 'Product': p.product, 'Category': p.category, 'Size': p.size, 'Price (EGP)': p.price, 'Track stock': 'No', 'Photo': p.photo };
      for (var h in put) t.sh.getRange(row, t.col[h] + 1).setValue(put[h]);
      ['Added or corrected', 'Sold', 'Left now', 'Alert'].forEach(function (h) {
        if (row > 2 && h in t.col) t.sh.getRange(2, t.col[h] + 1).copyTo(t.sh.getRange(row, t.col[h] + 1));
      });
    });
  }
};

function customer_(ss, phone, name, day) {
  var pieces = 0, spent = 0;
  table_(ss, 'Sales', 'Receipt').rows.forEach(function (r) {
    if (String(r['WhatsApp']) === phone && live_(r)) { pieces += Number(r['Quantity']) || 0; spent += Number(r['Total (EGP)']) || 0; }
  });
  var t = table_(ss, 'Customers', 'WhatsApp');
  var old = t.rows.filter(function (r) { return String(r['WhatsApp']) === phone; })[0];
  if (!old) {
    append_(t, [{ 'WhatsApp': phone, 'Name': name, 'First purchase': day || '', 'Last purchase': day || '', 'Pieces bought': pieces, 'Total spent (EGP)': spent }], ['WhatsApp']);
    return;
  }
  var set = { 'Pieces bought': pieces, 'Total spent (EGP)': spent };
  if (name) set['Name'] = name;
  if (day) set['Last purchase'] = day;
  for (var h in set) t.sh.getRange(old._row, t.col[h] + 1).setValue(set[h]);
}

function state_(ss) {
  var s = left_(ss), sales = [], byId = {};
  s.sa.rows.slice(-600).forEach(function (r) {
    var id = String(r['Sale ID'] || r['Receipt']);
    var x = byId[id];
    if (!x) {
      x = byId[id] = { id: id, receipt: String(r['Receipt']), date: fmt_(r['Date'], 'yyyy-MM-dd'), time: fmt_(r['Time'], 'HH:mm'), pay: String(r['Payment']),
        name: String(r['Customer']), phone: String(r['WhatsApp']), note: String(r['Note']), status: String(r['Status']), link: String(r['Receipt link'] || ''), lines: [] };
      sales.push(x);
    }
    x.lines.push({ sku: String(r['Code']), product: String(r['Product']), size: String(r['Size']), qty: Number(r['Quantity']) || 0,
      price: Number(r['Unit price (EGP)']) || 0, discount: Number(r['Discount (EGP)']) || 0 });
  });
  var set = {}, pays = [];
  ss.getSheetByName('Settings').getDataRange().getValues().slice(1).forEach(function (r) {
    if (r[0] !== '' && r[1] !== '') set[String(r[0]).trim()] = r[1];
    if (r[2] !== '' && r[2] != null) pays.push(String(r[2]));
  });
  return {
    stock: s.st.rows.map(function (r) {
      return { sku: String(r['Code']), product: String(r['Product']), category: String(r['Category']), size: String(r['Size']),
        price: Number(r['Price (EGP)']) || 0, left: s.left[r['Code']], photo: String(r['Photo'] || '') };
    }),
    sales: sales,
    settings: { shop: String(set['Shop name'] || 'Anaqa'), instagram: String(set['Instagram'] || ''), thanks: String(set['Receipt thank-you line'] || ''),
      message: String(set['WhatsApp message'] || '{link}'), low: Number(set['Low stock alert at']) || 0, pays: pays }
  };
}
