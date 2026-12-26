'use strict';
(() => { // own scope: open, close and status are also names of browser functions
const $ = s => document.querySelector(s), app = { tab: 'sell', cat: '', q: '' };
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem('aq.' + k)); return v == null ? d : v; } catch { return d; } };
const keep = (k, v) => localStorage.setItem('aq.' + k, JSON.stringify(v));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const money = Receipt.money, two = n => String(n).padStart(2, '0');
const now = () => { const d = new Date(); return { date: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, time: `${two(d.getHours())}:${two(d.getMinutes())}` }; };
const digits = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const int = s => { const n = parseInt(digits(s).replace(/[^\d]/g, ''), 10); return isFinite(n) ? n : null; };
const phoneOnly = () => navigator.userAgentData ? navigator.userAgentData.mobile : /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------- words ---------- */
const AR = {
  Sell: 'بيع', Stock: 'المخزون', Sales: 'المبيعات', Settings: 'الإعدادات', 'Search items': 'دوّر على قطعة', All: 'الكل', 'Not connected': 'مش متوصل', Saved: 'اتحفظ', Offline: 'مفيش نت', 'to send': 'لسه هيتبعت',
  'Sales are saved on this device only, until you connect the Google Sheet.': 'المبيعات محفوظة على الجهاز ده بس، لحد ما توصّل جوجل شيت.', Connect: 'وصّل',
  Size: 'المقاس', Quantity: 'الكمية', 'Price for one': 'سعر القطعة', 'Add to sale': 'أضف للبيع', left: 'فاضل', 'not tracked': 'من غير عدد', 'none left': 'خلص', 'The stock says this size is finished. You can still sell it if you have it.': 'المخزون بيقول إن المقاس ده خلص. لو القطعة معاك تقدر تبيعها.',
  'New sale': 'بيع جديد', 'Tap an item to start': 'دوس على قطعة عشان تبدأ', 'Discount (EGP)': 'خصم (جنيه)', Payment: 'طريقة الدفع', Customer: 'العميل', 'WhatsApp number': 'رقم الواتساب', Name: 'الاسم', 'Note (optional)': 'ملاحظة (اختياري)', Subtotal: 'المجموع', Total: 'الإجمالي', Discount: 'الخصم', 'Finish sale': 'تم البيع', 'Choose how they paid': 'اختار طريقة الدفع', 'Check the number. Example: 01012345678': 'راجع الرقم. مثال: 01012345678', 'The discount is more than the total': 'الخصم أكبر من الإجمالي', Clear: 'امسح الكل', View: 'عرض', pieces: 'قطعة',
  'Sale saved': 'البيع اتسجل', 'Send receipt on WhatsApp': 'ابعت الإيصال على واتساب', 'Preparing the receipt...': 'بنجهّز الإيصال...', 'Send the PDF file': 'ابعت ملف الـ PDF', 'Download the PDF file': 'نزّل ملف الـ PDF', 'Opens the customer\'s chat with the receipt link written. Press send there.': 'بيفتح شات العميل والرابط مكتوب. دوس إرسال هناك.', 'No WhatsApp number was written for this sale.': 'مفيش رقم واتساب مكتوب للبيع ده.', Close: 'قفل',
  Today: 'النهارده', Receipts: 'إيصالات', 'Pieces sold': 'قطع مباعة', 'No sales yet': 'لسه مفيش مبيعات', 'Download a backup': 'نزّل نسخة احتياطية', 'Cancel this sale': 'الغي البيع', 'Press again to cancel the sale': 'دوس تاني عشان تلغي البيع', Cancelled: 'ملغي', 'The sale is cancelled and the pieces are back in stock': 'البيع اتلغى والقطع رجعت المخزون', waiting: 'مستني', 'Older sales are in the Google Sheet.': 'المبيعات الأقدم في جوجل شيت.',
  'New item': 'قطعة جديدة', 'Count now': 'العدد دلوقتي', 'More arrived': 'وصل جديد', 'Write how many you have now, and the app starts counting that size. An empty size stays as it is.': 'اكتب معاك كام دلوقتي والعدد هيتابع من هنا. المقاس الفاضي بيفضل زي ما هو.', 'Write how many new pieces came in.': 'اكتب وصل كام قطعة جديدة.', 'Add a size': 'أضف مقاس', Save: 'احفظ', 'Price (EGP)': 'السعر (جنيه)', Category: 'النوع', 'Write a name, a price and at least one size': 'اكتب الاسم والسعر ومقاس واحد على الأقل', 'This item is already in stock': 'القطعة دي موجودة في المخزون', 'One size': 'مقاس واحد',
  'Google Sheet': 'جوجل شيت', 'Web app link from Google': 'رابط الـ Web app من جوجل', Password: 'كلمة السر', 'Connected. Every sale goes to the sheet.': 'متوصل. كل بيع بيروح للشيت.', 'Copy the cashier link': 'انسخ رابط الكاشير', 'Copied. Send it only to people who work the cashier.': 'اتنسخ. ابعته بس للي شغالين على الكاشير.', Disconnect: 'افصل', 'Connect this device to the Anaqa sheet?': 'توصّل الجهاز ده بشيت أناقة؟', 'WhatsApp on this computer': 'واتساب على الكمبيوتر ده', 'In the browser': 'في المتصفح', 'WhatsApp app': 'برنامج واتساب', 'Get the sheet script': 'افتح كود الشيت',
  'The cashier is closed. New sales wait on this device until it opens.': 'الكاشير مقفول. المبيعات الجديدة هتستنى على الجهاز لحد ما يفتح.', 'Checking...': 'بنجرب...', 'This does not look like the link. It starts with https://script.google.com/macros/s/ and ends with /exec': 'الرابط مش مظبوط. لازم يبدأ بـ https://script.google.com/macros/s/ وينتهي بـ /exec', 'This is not the password chosen the first time.': 'دي مش كلمة السر اللي اتختارت أول مرة.', 'Google did not answer as expected. In Deploy, check that "Who has access" is Anyone.': 'جوجل مردّش صح. في Deploy اتأكد إن Who has access مكتوب Anyone.', 'No connection. Check the internet and try again.': 'مفيش اتصال. راجع النت وجرّب تاني.', 'could not be saved in the sheet': 'متسجلش في الشيت', Hide: 'إخفاء', 'The password needs at least 6 letters or numbers.': 'كلمة السر لازم ٦ حروف أو أرقام على الأقل.', 'First time: choose a password. Other devices use the same one.': 'أول مرة: اختار كلمة سر. باقي الأجهزة تستخدم نفس الكلمة.', 'Stop tracking this item': 'بطّل متابعة مخزون القطعة دي', 'Stop tracking all items': 'بطّل متابعة كل المخزون', 'Press again to stop tracking': 'دوس تاني للتأكيد', 'some sizes tracked': 'بعض المقاسات متابعة', 'Added': 'اتضاف'
};
let lang = load('lang', 'en');
const t = s => lang === 'ar' && AR[s] || s;

/* ---------- data: what the sheet last said, plus what is still waiting to be sent ---------- */
const OPEN = !/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.ANAQA || null;
let conn = load('conn', null) || OPEN, remote = load('remote', null), busy = false, online = true, problem = '';
const DEFAULTS = { shop: 'Anaqa', instagram: Receipt.INSTA, thanks: Receipt.THANKS, message: 'أهلاً {name}\nشكراً لاختيارك أناقة. ده إيصالك:\n{link}', low: 2, pays: ['Cash', 'InstaPay', 'Card', 'Vodafone Cash'] };
let cart = load('cart', { lines: [] });
const queue = () => load('queue', []);

let memo = null;
function data() {
  if (memo) return memo;
  const d = structuredClone(remote), by = {}; d.stock.forEach(s => by[s.sku] = s);
  const move = (l, n) => { const s = by[l.sku]; if (s && s.left !== null) s.left += n * l.qty; };
  for (const o of queue()) {
    if (o.type === 'sale') { d.sales.push({ ...structuredClone(o), status: 'Done', waiting: true }); o.lines.forEach(l => move(l, -1)); }
    if (o.type === 'cancel') { const s = d.sales.find(x => x.id === o.saleId); if (s && s.status !== 'Cancelled') { s.status = 'Cancelled'; s.waiting = true; s.lines.forEach(l => move(l, 1)); } }
    if (o.type === 'stock' && by[o.sku]) by[o.sku].left = o.mode === 'add' ? (by[o.sku].left || 0) + o.qty : o.qty;
    if (o.type === 'untrack') o.skus.forEach(k => { if (by[k]) by[k].left = null; });
    if (o.type === 'product') o.rows.forEach(p => { if (by[p.sku]) by[p.sku].price = p.price; else d.stock.push(by[p.sku] = { ...p, left: null }); });
  }
  return memo = d;
}
function products() {
  const m = new Map(); data().stock.forEach(s => { if (!m.has(s.product)) m.set(s.product, { name: s.product, category: s.category, photo: s.photo, sizes: [] }); m.get(s.product).sizes.push(s); });
  return [...m.values()];
}
function send(...ops) { keep('queue', [...queue(), ...ops]); memo = null; draw(); sync(); }

async function call(c, ops, receipt) {
  const r = await fetch(c.u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: c.k, ops, receipt }), signal: AbortSignal.timeout(45000) });
  const txt = await r.text(); let j;
  try { j = JSON.parse(txt); } catch { throw Object.assign(new Error('answer'), { known: 'Google did not answer as expected. In Deploy, check that "Who has access" is Anyone.' }); }
  if (!j.ok) throw Object.assign(new Error(j.error), { known: j.error === 'wrong-password' ? 'This is not the password chosen the first time.' : j.error === 'closed' ? 'The cashier is closed. New sales wait on this device until it opens.' : j.error === 'short-password' ? 'The password needs at least 6 letters or numbers.' : j.error });
  return j;
}
let again = false;
async function sync() {
  if (!conn) return; if (busy) { again = true; return; }
  busy = true; status(); const c = conn;
  try {
    const ops = queue().slice(0, 15), j = await call(c, ops);
    if (c === conn) {
      const res = {}; j.results.forEach(r => res[r.id] = r);
      const bad = ops.filter(o => res[o.id] && !res[o.id].ok).map(o => ({ op: o, error: res[o.id].error }));
      if (bad.length) keep('failed', [...load('failed', []), ...bad]);
      remote = j.state; keep('remote', remote); keep('queue', queue().filter(o => !res[o.id])); memo = null; online = true; problem = '';
      if (queue().length) again = true; refresh();
    }
  } catch (e) { online = false; problem = e.known || ''; again = false; }
  busy = false; status(); if (again) { again = false; sync(); }
}
function status() {
  const b = $('#sync'), n = queue().length;
  b.className = 'sync ' + (!conn ? 'off' : n || !online ? 'wait' : '');
  b.textContent = !conn ? t('Not connected') : n ? `${n} ${t('to send')}` : online ? t('Saved') : t('Offline');
}

/* ---------- drawing ---------- */
const photo = p => p.photo ? `<img class="ph" loading="lazy" alt="" src="${h(/^https:\/\//.test(p.photo) ? p.photo : 'photos/' + encodeURIComponent(p.photo))}">` : `<div class="ph">${h(p.name[0] || '')}</div>`;
const leftText = n => n === null ? t('not tracked') : n <= 0 ? t('none left') : `${n} ${t('left')}`;
const leftClass = n => n === null ? '' : n <= 0 ? 'out' : n <= data().settings.low ? 'low' : '';
const tracked = p => p.sizes.filter(s => s.left !== null).map(s => s.sku);
const sumLeft = p => p.sizes.some(s => s.left === null) ? null : p.sizes.reduce((a, s) => a + Math.max(0, s.left), 0);
let shown = false;
// A refresh from the sheet must not wipe what someone is typing.
function refresh() { const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName) && (a.closest('#view') || a.closest('#cart'))) { shown = false; return; } draw(); }
function draw() {
  shown = true; document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('#nav').innerHTML = [['sell', 'Sell'], ['stock', 'Stock'], ['sales', 'Sales']].map(([k, n]) => `<button data-tab="${k}" class="${app.tab === k ? 'on' : ''}">${t(n)}</button>`).join('');
  $('#lang').textContent = lang === 'ar' ? 'EN' : 'ع';
  const failed = load('failed', []);
  const top = (!conn ? `<div class="note"><span>${t('Sales are saved on this device only, until you connect the Google Sheet.')}</span><button data-act="settings">${t('Connect')}</button></div>` : '')
    + (problem ? `<div class="note red"><span>${h(t(problem))}</span></div>` : '')
    + failed.map((f, i) => `<div class="note red"><span>${h(f.op.receipt || f.op.sku || f.op.type)} ${t('could not be saved in the sheet')}: ${h(f.error)}</span><button data-unfail="${i}">${t('Hide')}</button></div>`).join('');
  $('#view').innerHTML = top + (app.tab === 'sales' ? sales() : grid());
  if (app.tab !== 'sales') list();
  drawCart(); status();
}
function grid() {
  const cats = [...new Set(products().map(p => p.category).filter(Boolean))];
  return `<input id="q" type="search" placeholder="${t('Search items')}" aria-label="${t('Search items')}" value="${h(app.q)}"><div class="chips"><button class="chip ${app.cat ? '' : 'on'}" data-cat="">${t('All')}</button>${cats.map(c => `<button class="chip ${app.cat === c ? 'on' : ''}" data-cat="${h(c)}">${h(c)}</button>`).join('')}${app.tab === 'stock' ? `<button class="chip" data-act="new">+ ${t('New item')}</button>` : ''}</div><div class="grid" id="list"></div>${app.tab === 'stock' && products().some(p => tracked(p).length) ? `<button class="plain" data-act="untrack">${t('Stop tracking all items')}</button>` : ''}`;
}
function list() {
  const q = app.q.trim().toLowerCase();
  $('#list').innerHTML = products().filter(p => (!app.cat || p.category === app.cat) && (!q || q.split(/\s+/).every(w => (p.name + ' ' + p.category + ' ' + p.sizes.map(s => s.sku).join(' ')).toLowerCase().includes(w))))
    .map(p => { const n = sumLeft(p); return `<button class="item" data-item="${h(p.name)}">${photo(p)}<div class="t"><b>${h(p.name)}</b><span>${money(p.sizes[0].price)}</span>${app.tab === 'stock' || n !== null ? `<br><span class="${leftClass(n)}">${n === null && tracked(p).length ? t('some sizes tracked') : leftText(n)}</span>` : ''}</div></button>`; }).join('');
}
function cartHtml() {
  if (!cart.lines.length) return `<h2>${t('New sale')}</h2><p class="muted">${t('Tap an item to start')}</p>`;
  const sub = cart.lines.reduce((a, l) => a + l.qty * l.price, 0), off = cart.off || 0;
  return `<h2>${t('New sale')}</h2>${cart.lines.map((l, i) => `<div class="line"><div><b>${h(l.product)}</b><small>${h(l.size)} · ${money(l.price)}</small></div><span class="step"><button data-minus="${i}" aria-label="-">−</button><b>${l.qty}</b><button data-plus="${i}" aria-label="+">+</button></span></div>`).join('')}
  <h3>${t('Payment')}</h3><div class="chips wrap" style="padding:0">${data().settings.pays.map(p => `<button class="chip ${cart.pay === p ? 'on' : ''}" data-pay="${h(p)}">${h(p)}</button>`).join('')}</div>
  <h3>${t('Customer')}</h3><input data-f="phone" type="tel" inputmode="tel" autocomplete="off" placeholder="${t('WhatsApp number')}" aria-label="${t('WhatsApp number')}" value="${h(cart.phone)}"><p class="err" data-perr hidden></p>
  <input data-f="name" autocomplete="off" placeholder="${t('Name')}" aria-label="${t('Name')}" value="${h(cart.name)}" style="margin-top:8px"><input data-f="note" autocomplete="off" placeholder="${t('Note (optional)')}" aria-label="${t('Note (optional)')}" value="${h(cart.note)}" style="margin-top:8px">
  <h3>${t('Discount (EGP)')}</h3><input data-f="off" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="${t('Discount (EGP)')}" value="${off || ''}">
  <div class="sum big"><span>${t('Total')}</span><span data-total>${money(Math.max(0, sub - off))}</span></div><p class="err" data-cerr hidden></p>
  <button class="main" data-act="finish">${t('Finish sale')}</button><button class="plain" data-act="clear">${t('Clear')}</button>`;
}
let cartOpen = false;
function drawCart() {
  keep('cart', cart); const html = cartHtml(); $('#cart').innerHTML = html;
  const n = cart.lines.reduce((a, l) => a + l.qty, 0), sum = cart.lines.reduce((a, l) => a + l.qty * l.price, 0) - (cart.off || 0);
  $('#bar').hidden = !n || app.tab !== 'sell'; $('#bar').innerHTML = `<span>${n} ${t('pieces')} · ${money(Math.max(0, sum))}</span><span>${t('Finish sale')}</span>`;
  if (cartOpen) { if (n) { const y = $('#sheet').scrollTop; open(html); cartOpen = true; $('#sheet').scrollTop = y; } else close(); }
}
function sales() {
  const day = now().date, all = [...data().sales].reverse(), mine = all.filter(s => s.date === day && s.status !== 'Cancelled'), by = {};
  let sum = 0, n = 0; mine.forEach(s => { const x = Receipt.totals(s); sum += x.total; n += x.pieces; by[s.pay] = (by[s.pay] || 0) + x.total; });
  return `<h2>${t('Today')}</h2><div class="stats"><div class="stat"><b>${money(sum)}</b><span>${t('Total')}</span></div><div class="stat"><b>${mine.length}</b><span>${t('Receipts')}</span></div><div class="stat"><b>${n}</b><span>${t('Pieces sold')}</span></div>${Object.entries(by).map(([k, v]) => `<div class="stat"><b>${money(v)}</b><span>${h(k)}</span></div>`).join('')}</div>
  <h3>${t('Receipts')}</h3>${all.slice(0, 150).map(s => { const x = Receipt.totals(s); return `<button class="card ${s.status === 'Cancelled' ? 'gone' : ''}" data-sale="${h(s.id)}"><span><b><bdi>${h(s.name || s.phone || s.receipt)}</bdi></b><small>${h(s.date === day ? s.time : s.date + ' ' + s.time)} · ${x.pieces} ${t('pieces')} · ${h(s.pay)}</small></span><span style="text-align:end"><b>${money(x.total)}</b>${s.status === 'Cancelled' ? `<small>${t('Cancelled')}</small>` : s.waiting ? `<small>${t('waiting')}</small>` : ''}</span></button>`; }).join('') || `<p class="muted">${t('No sales yet')}</p>`}
  ${conn && all.length ? `<p class="muted">${t('Older sales are in the Google Sheet.')}</p>` : ''}${all.length ? `<button class="second" data-act="backup">${t('Download a backup')}</button>` : ''}`;
}

/* ---------- panels ---------- */
let onClose = null, back = null;
function open(html) { if ($('#sheet').hidden) back = document.activeElement; cartOpen = false; $('#sheet').innerHTML = `<button class="x" data-act="close" aria-label="${t('Close')}">✕</button>` + html; $('#sheet').hidden = $('#shade').hidden = false; $('#sheet').scrollTop = 0; document.body.style.overflow = 'hidden'; }
function close() { $('#sheet').hidden = $('#shade').hidden = true; $('#sheet').innerHTML = ''; cartOpen = false; document.body.style.overflow = ''; if (back && back.isConnected) back.focus({ preventScroll: true }); if (!shown) draw(); }
function toast(s) { const e = $('#toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); }

function pick(name) {
  const p = products().find(x => x.name === name); let size = p.sizes.length === 1 ? p.sizes[0] : null, qty = 1, price = p.sizes[0].price;
  const show = () => {
    open(`<h2>${h(name)}</h2><h3>${t('Size')}</h3><div class="sizes">${p.sizes.map((s, i) => `<button class="size ${size === s ? 'on' : ''}" data-s="${i}"><b>${h(s.size || '-')}</b><small class="${leftClass(s.left)}">${leftText(s.left)}</small></button>`).join('')}</div>
    ${size && size.left !== null && size.left < qty ? `<p class="err">${t('The stock says this size is finished. You can still sell it if you have it.')}</p>` : ''}
    <div class="two"><div><h3>${t('Quantity')}</h3><span class="step"><button data-q="-1" aria-label="-">−</button><b>${qty}</b><button data-q="1" aria-label="+">+</button></span></div><div><h3>${t('Price for one')}</h3><input id="price" inputmode="numeric" aria-label="${t('Price for one')}" value="${price}"></div></div>
    <button class="main" id="add" ${size ? '' : 'disabled'}>${t('Add to sale')}</button>`);
    const read = () => { const v = int($('#price').value); if (v !== null) price = v; };
    $('#sheet').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { read(); const s = p.sizes[b.dataset.s]; if (!size || price === size.price) price = !size && price !== p.sizes[0].price ? price : s.price; size = s; show(); });
    $('#sheet').querySelectorAll('[data-q]').forEach(b => b.onclick = () => { read(); qty = Math.max(1, qty + +b.dataset.q); show(); });
    $('#add').onclick = () => { read(); const same = cart.lines.find(l => l.sku === size.sku && l.price === price); if (same) same.qty += qty; else cart.lines.push({ sku: size.sku, product: name, size: size.size, qty, price }); close(); drawCart(); toast(`${name} ${size.size} · ${t('Added')}`); };
  }; show();
}

// "" when empty, null when wrong. Egyptian numbers stay as 01..., others keep the country code.
function cleanPhone(s) {
  let p = digits(s || '').replace(/[^\d+]/g, ''); if (!p) return '';
  p = p.replace(/^00/, '+'); if (/^(\+?20)1[0125]\d{8}$/.test(p)) p = '0' + p.replace(/^\+?20/, ''); if (/^1[0125]\d{8}$/.test(p)) p = '0' + p;
  return /^01[0125]\d{8}$/.test(p) || /^\+[1-9]\d{7,14}$/.test(p) && !p.startsWith('+20') ? p : null;
}
const waNumber = p => p.startsWith('+') ? p.slice(1) : '2' + p;

function finish(box) {
  const err = (sel, m) => { const e = box.querySelector(sel); e.textContent = t(m); e.hidden = false; e.scrollIntoView({ block: 'center' }); };
  box.querySelectorAll('.err').forEach(e => e.hidden = true);
  const phone = cleanPhone(cart.phone), sub = cart.lines.reduce((a, l) => a + l.qty * l.price, 0), off = cart.off || 0;
  if (phone === null) return err('[data-perr]', 'Check the number. Example: 01012345678');
  if (off > sub) return err('[data-cerr]', 'The discount is more than the total');
  if (!data().settings.pays.includes(cart.pay)) return err('[data-cerr]', 'Choose how they paid');
  const n = now(); let rest = off;
  const lines = cart.lines.map((l, i) => { const v = l.qty * l.price; let d = i === cart.lines.length - 1 ? rest : Math.min(rest, Math.floor(off * v / (sub || 1))); rest -= d; return { ...l, discount: d }; });
  // Rounding can leave the last line with a little too much. Move it back.
  for (let i = lines.length - 1, x = 0; i >= 0; i--) { lines[i].discount += x; x = Math.max(0, lines[i].discount - lines[i].qty * lines[i].price); lines[i].discount -= x; }
  const op = { id: uid(), type: 'sale', receipt: `AQ-${n.date.slice(2).replace(/-/g, '')}-${n.time.replace(':', '')}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`, ...n, lines, pay: cart.pay, name: (cart.name || '').trim(), phone, note: (cart.note || '').trim() };
  cart = { lines: [] }; close(); send(op); receipt(op.id, true);
}

// Asks the sheet's script to keep the PDF on Google Drive. Gives '' when that is not possible in time, and the link that needs no Drive is used.
async function driveLink(id, file) {
  const end = Date.now() + 15000, saved = () => data().sales.find(x => x.id === id) || {};
  while (conn && online && saved().waiting && Date.now() < end) await new Promise(r => setTimeout(r, 300));
  if (!conn || !online || saved().waiting) return '';
  if (saved().link) return saved().link;
  try {
    const b = new Uint8Array(await file.arrayBuffer()); let str = ''; for (let i = 0; i < b.length; i += 8192) str += String.fromCharCode(...b.subarray(i, i + 8192));
    const j = await Promise.race([call(conn, [], { id, pdf: btoa(str) }), new Promise((_, no) => setTimeout(no, Math.max(3000, end - Date.now())))]);
    const s = remote.sales.find(x => x.id === id); if (s) { s.link = j.link; keep('remote', remote); memo = null; }
    return /^https:\/\/drive\.google\.com\//.test(j.link) ? j.link : '';
  } catch { return ''; }
}

async function receipt(id, fresh) {
  const s = data().sales.find(x => x.id === id), set = data().settings; if (!s) return;
  const mobile = phoneOnly();
  open(`<div class="done"><h2>${fresh ? '✓ ' + t('Sale saved') : h(s.receipt)}</h2><b style="font-size:24px">${money(Receipt.totals(s).total)}</b>
  ${s.phone ? `<button class="main wa" id="wa" disabled>${t('Preparing the receipt...')}</button><p class="muted" style="margin-top:6px">${t("Opens the customer's chat with the receipt link written. Press send there.")}</p>` : `<p class="muted" style="margin-top:8px">${t('No WhatsApp number was written for this sale.')}</p>`}
  <button class="second" id="pdf" disabled>${t('Download the PDF file')}</button>
  ${fresh ? `<button class="second" data-act="close">${t('New sale')}</button>` : ''}<div id="pic"></div>
  ${!fresh && s.status !== 'Cancelled' ? `<button class="second danger" id="void">${t('Cancel this sale')}</button>` : ''}</div>`);
  let drive = '';
  if (s.phone) $('#wa').onclick = () => {
    const link = drive || new URL('r/', location.href.split(/[?#]/)[0]).href + '#' + Receipt.pack(s, set);
    let m = set.message.replace(/\{name\}/g, s.name || '').replace(/\{total\}/g, money(Receipt.totals(s).total)).replace(/\{receipt\}/g, s.receipt).replace(/[ \t]+$/gm, '');
    m = m.includes('{link}') ? m.replace(/\{link\}/g, () => link) : m + '\n' + link;
    const n = waNumber(s.phone), q = encodeURIComponent(m);
    if (mobile) window.open(`https://wa.me/${n}?text=${q}`, '_blank', 'noopener');
    else if (load('desk', 'web') === 'app') location.href = `whatsapp://send?phone=${n}&text=${q}`;
    else window.open(`https://web.whatsapp.com/send?phone=${n}&text=${q}`, '_blank', 'noopener');
  };
  if ($('#void')) $('#void').onclick = e => { const b = e.target; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = t('Press again to cancel the sale'); return; } close(); send({ id: uid(), type: 'cancel', saleId: s.id }); toast(t('The sale is cancelled and the pieces are back in stock')); };
  const here = $('#pic'), c = await Receipt.canvas(s, set), file = await Receipt.pdf(s, set); if (!here.isConnected) return;
  here.append(c); if (s.phone) { const w = $('#wa'); (s.status === 'Cancelled' ? Promise.resolve('') : driveLink(id, file)).then(l => { drive = l; w.disabled = false; w.textContent = t('Send receipt on WhatsApp'); }); }
  const b = $('#pdf'), share = mobile && navigator.canShare && navigator.canShare({ files: [file] });
  b.disabled = false; if (share) b.textContent = t('Send the PDF file');
  b.onclick = () => share ? navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') Receipt.save(file); }) : Receipt.save(file);
}

const SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL', 'One size'];
function edit(name) {
  const p = name ? products().find(x => x.name === name) : { name: '', category: app.cat, sizes: [] }, extra = [], vals = {}; let mode = 'set', price = p.sizes[0] ? p.sizes[0].price : '', nm = '', cat = p.category;
  const show = () => {
    const have = p.sizes.map(s => s.size), rows = [...p.sizes, ...extra.map(s => ({ size: s, left: null }))];
    open(`<h2>${name ? h(name) : t('New item')}</h2>${name ? '' : `<input id="nm" placeholder="${t('Name')}" aria-label="${t('Name')}" value="${h(nm)}"><input id="ct" list="cats" placeholder="${t('Category')}" aria-label="${t('Category')}" value="${h(cat)}" style="margin-top:8px"><datalist id="cats">${[...new Set(products().map(x => x.category))].map(c => `<option value="${h(c)}">`).join('')}</datalist>`}
    <h3>${t('Price (EGP)')}</h3><input id="pr" inputmode="numeric" aria-label="${t('Price (EGP)')}" value="${price}">
    ${name ? `<div class="chips"><button class="chip ${mode === 'set' ? 'on' : ''}" data-m="set">${t('Count now')}</button><button class="chip ${mode === 'add' ? 'on' : ''}" data-m="add">${t('More arrived')}</button></div>` : '<br>'}
    <p class="muted">${t(mode === 'set' ? 'Write how many you have now, and the app starts counting that size. An empty size stays as it is.' : 'Write how many new pieces came in.')}</p>
    ${rows.map(s => `<div class="srow"><b>${h(s.size)}</b><span class="muted ${leftClass(s.left)}">${leftText(s.left)}</span><input inputmode="numeric" data-v="${h(s.size)}" aria-label="${h(s.size)}" placeholder="${mode === 'add' ? '+0' : '-'}" value="${vals[s.size] ?? ''}"></div>`).join('')}
    <h3>${t('Add a size')}</h3><div class="chips wrap" style="padding:0">${SIZES.filter(s => !have.includes(s) && !extra.includes(s)).map(s => `<button class="chip" data-z="${s}">${t(s)}</button>`).join('')}</div>
    <p class="err" id="ee" hidden></p><button class="main" id="ok">${t('Save')}</button>${tracked(p).length ? `<button class="plain" id="un">${t('Stop tracking this item')}</button>` : ''}`);
    if ($('#un')) $('#un').onclick = () => { close(); send({ id: uid(), type: 'untrack', skus: tracked(p) }); toast(t('Saved')); };
    const read = () => { const v = int($('#pr').value); price = v === null ? '' : v; if (!name) { nm = $('#nm').value; cat = $('#ct').value; } $('#sheet').querySelectorAll('[data-v]').forEach(i => { const n = int(i.value); if (n === null) delete vals[i.dataset.v]; else vals[i.dataset.v] = n; }); };
    $('#sheet').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { read(); mode = b.dataset.m; show(); });
    $('#sheet').querySelectorAll('[data-z]').forEach(b => b.onclick = () => { read(); extra.push(b.dataset.z); show(); });
    $('#ok').onclick = () => {
      read(); const e = $('#ee'), full = name || nm.trim();
      if (!full || price === '' || !rows.length) { e.textContent = t('Write a name, a price and at least one size'); e.hidden = false; return; }
      if (!name && products().some(x => x.name.toLowerCase() === full.toLowerCase())) { e.textContent = t('This item is already in stock'); e.hidden = false; return; }
      const taken = new Set(data().stock.map(s => s.sku)), root = p.sizes[0] ? p.sizes[0].sku.replace(/-[^-]*$/, '') : (full.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'ITEM') + Math.random().toString(36).slice(2, 5).toUpperCase();
      const codes = {}; p.sizes.forEach(s => codes[s.size] = s.sku); const add = extra.map(s => { let c = `${root}-${s.replace(/\s/g, '').toUpperCase()}`; while (taken.has(c)) c += 'X'; codes[s] = c; return { sku: c, product: full, category: (cat || '').trim(), size: s, price, photo: p.photo || '' }; });
      const ops = [], changed = p.sizes.filter(s => s.price !== price).map(({ left, ...s }) => ({ ...s, price }));
      if (add.length || changed.length) ops.push({ id: uid(), type: 'product', rows: [...changed, ...add] });
      for (const s in vals) if (codes[s] && (mode === 'set' || vals[s])) ops.push({ id: uid(), type: 'stock', sku: codes[s], mode, qty: vals[s], ...now() });
      close(); if (ops.length) { send(...ops); toast(t('Saved')); }
    };
  }; show();
}

const okUrl = u => /^https:\/\/script\.google\.com\/(a\/[^/]+\/)?macros\/s\/[\w-]+\/exec$/.test(u) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(u);
// One link opens the cashier already connected: #s=<script id>~<key>. The key lives only in that link, never in this code.
const cashierLink = c => OPEN && c.u === OPEN.u && c.k === OPEN.k ? location.href.split(/[?#]/)[0] : location.href.split(/[?#]/)[0] + '#s=' + (/^https:\/\/script\.google\.com\/macros\/s\/([\w-]+)\/exec$/.exec(c.u) || [0, encodeURIComponent(c.u)])[1] + '~' + encodeURIComponent(c.k);
function fromLink() {
  const m = location.hash.match(/^#s=([^~]+)~(.+)$/); if (!m) return null;
  try { const u = decodeURIComponent(m[1]), c = { u: /^[\w-]+$/.test(u) ? `https://script.google.com/macros/s/${u}/exec` : u, k: decodeURIComponent(m[2]) }; return okUrl(c.u) ? c : null; } catch { return null; }
}
async function connect(u, k, say) {
  u = u.trim(); k = k.trim(); if (!okUrl(u)) return say('This does not look like the link. It starts with https://script.google.com/macros/s/ and ends with /exec');
  say('Checking...');
  try { const j = await call({ u, k }, []); conn = { u, k }; keep('conn', conn); remote = j.state; keep('remote', remote); memo = null; online = true; problem = ''; close(); draw(); toast(t('Connected. Every sale goes to the sheet.')); sync(); }
  catch (e) { say(e.known || 'No connection. Check the internet and try again.'); }
}
function settings() {
  const desk = load('desk', 'web');
  open(`<h2>${t('Settings')}</h2><h3>${t('Google Sheet')}</h3>${conn ? `<p>${t('Connected. Every sale goes to the sheet.')}</p><button class="second" id="cp">${t('Copy the cashier link')}</button><button class="plain" id="dc">${t('Disconnect')}</button>` : `<input id="cu" placeholder="${t('Web app link from Google')}" aria-label="${t('Web app link from Google')}" dir="ltr"><input id="ck" placeholder="${t('Password')}" aria-label="${t('Password')}" autocomplete="off" dir="ltr" style="margin-top:8px"><p class="muted" style="margin-top:6px">${t('First time: choose a password. Other devices use the same one.')}</p><p class="err" id="ce" hidden></p><button class="main" id="cc">${t('Connect')}</button><p class="muted" style="margin-top:10px"><a href="setup/Code.gs" target="_blank" style="color:inherit">${t('Get the sheet script')}</a></p>`}
  ${phoneOnly() ? '' : `<h3>${t('WhatsApp on this computer')}</h3><div class="chips" style="padding:0"><button class="chip ${desk === 'web' ? 'on' : ''}" data-desk="web">${t('In the browser')}</button><button class="chip ${desk === 'app' ? 'on' : ''}" data-desk="app">${t('WhatsApp app')}</button></div>`}`);
  if ($('#cc')) $('#cc').onclick = () => connect($('#cu').value, $('#ck').value, m => { $('#ce').textContent = t(m); $('#ce').hidden = false; });
  if ($('#cp')) $('#cp').onclick = async () => { const l = cashierLink(conn); try { await navigator.clipboard.writeText(l); toast(t('Copied. Send it only to people who work the cashier.')); } catch { prompt('', l); } };
  if ($('#dc')) $('#dc').onclick = () => { history.replaceState(null, '', location.pathname); conn = null; keep('conn', null); problem = ''; close(); draw(); };
  $('#sheet').querySelectorAll('[data-desk]').forEach(b => b.onclick = () => { keep('desk', b.dataset.desk); settings(); });
}
function backup() {
  const q = v => { v = String(v ?? ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
  const rows = [['Receipt', 'Date', 'Time', 'Code', 'Product', 'Size', 'Quantity', 'Unit price', 'Discount', 'Total', 'Payment', 'Customer', 'WhatsApp', 'Note', 'Status']];
  data().sales.forEach(s => s.lines.forEach(l => rows.push([s.receipt, s.date, s.time, l.sku, l.product, l.size, l.qty, l.price, l.discount || 0, l.qty * l.price - (l.discount || 0), s.pay, s.name, s.phone, s.note, s.status])));
  Receipt.save(new File(['\ufeff' + rows.map(r => r.map(q).join(',')).join('\r\n')], `Anaqa-sales-${now().date}.csv`, { type: 'text/csv' }));
}

/* ---------- taps ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (e.target.id === 'shade') return close(); if (!b) return; const d = b.dataset;
  if (d.tab) { app.tab = d.tab; draw(); scrollTo(0, 0); }
  else if (d.cat !== undefined) { app.cat = d.cat; draw(); }
  else if (d.item) app.tab === 'stock' ? edit(d.item) : pick(d.item);
  else if (d.sale) receipt(d.sale);
  else if (d.plus) { cart.lines[d.plus].qty++; drawCart(); }
  else if (d.minus) { if (!--cart.lines[d.minus].qty) cart.lines.splice(d.minus, 1); drawCart(); }
  else if (d.pay) { cart.pay = d.pay; drawCart(); }
  else if (d.unfail) { const f = load('failed', []); f.splice(d.unfail, 1); keep('failed', f); draw(); }
  else if (b.id === 'bar') { open(cartHtml()); cartOpen = true; }
  else if (b.id === 'lang') { lang = lang === 'ar' ? 'en' : 'ar'; keep('lang', lang); draw(); }
  else if (b.id === 'gear' || d.act === 'settings') settings();
  else if (b.id === 'sync') conn ? sync() : settings();
  else if (d.act === 'new') edit('');
  else if (d.act === 'close') close();
  else if (d.act === 'clear') { cart = { lines: [] }; drawCart(); }
  else if (d.act === 'finish') finish(b.closest('#cart,#sheet'));
  else if (d.act === 'backup') backup();
  else if (d.act === 'untrack') { if (!d.sure) { d.sure = 1; b.textContent = t('Press again to stop tracking'); } else { send({ id: uid(), type: 'untrack', skus: products().flatMap(tracked) }); toast(t('Saved')); } }
});
document.addEventListener('input', e => {
  const i = e.target, f = i.dataset.f; if (i.id === 'q') { app.q = i.value; list(); return; } if (!f) return;
  const box = i.closest('#cart,#sheet');
  cart[f] = f === 'off' ? int(i.value) || 0 : i.value; keep('cart', cart);
  if (f === 'off') { const sub = cart.lines.reduce((a, l) => a + l.qty * l.price, 0); box.querySelector('[data-total]').textContent = money(Math.max(0, sub - cart.off)); }
  if (f === 'phone') { box.querySelector('[data-perr]').hidden = true; const p = cleanPhone(i.value); if (p && !cart.name) { const old = data().sales.findLast(s => s.phone === p && s.name); if (old) { cart.name = old.name; box.querySelector('[data-f=name]').value = old.name; keep('cart', cart); } } }
});
document.addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (!shown && !(a && /INPUT|TEXTAREA/.test(a.tagName))) draw(); }, 150));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) close(); });
addEventListener('online', sync); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
addEventListener('storage', e => { if (e.key === 'aq.queue' || e.key === 'aq.remote') { remote = load('remote', remote); memo = null; refresh(); } });
setInterval(() => { if (!document.hidden) sync(); }, 45000);

(async () => {
  if (!remote) { remote = { stock: (await (await fetch('catalog.json')).json()).map(s => ({ ...s, left: null })), sales: [], settings: DEFAULTS }; }
  draw();
  // The address keeps the key, so a bookmark, a shared page or a home screen icon also opens connected.
  const c = fromLink();
  if (c && !(conn && conn.u === c.u && conn.k === c.k) && (!conn || confirm(t('Connect this device to the Anaqa sheet?')))) { conn = c; keep('conn', conn); draw(); }
  sync(); if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
})();
