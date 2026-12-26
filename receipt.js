// Draws the receipt, turns it into a PDF, and packs it into a link. No library and no server.
const Receipt = (() => {
  const INK = '#3A0E1A', SOFT = '#7A666B', THANKS = 'شكراً لاختيارك أناقة', INSTA = '@anaqaformalwear';
  const money = n => Number(n).toLocaleString('en-US') + ' EGP';
  const base = document.currentScript.src.replace(/receipt\.js.*$/, '');
  const logo = new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = base + 'logo.png'; });

  const totals = s => {
    const sub = s.lines.reduce((a, l) => a + l.qty * l.price, 0), off = s.lines.reduce((a, l) => a + (l.discount || 0), 0);
    return { sub, off, total: sub - off, pieces: s.lines.reduce((a, l) => a + l.qty, 0) };
  };

  // The link holds the receipt itself, after the #, which browsers do not send to the server. No phone number in it.
  function pack(s, set) {
    const t = totals(s);
    const a = [1, s.receipt, s.date, s.time, s.name || '', s.pay, t.off, s.lines.map(l => [l.product, l.size, l.qty, l.price]), s.status === 'Cancelled' ? 1 : 0];
    if (set && (set.thanks !== THANKS || set.instagram !== INSTA)) a.push(set.thanks, set.instagram);
    const bytes = new TextEncoder().encode(JSON.stringify(a));
    let b = ''; bytes.forEach(x => b += String.fromCharCode(x));
    return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unpack(h) {
    const b = atob(h.replace(/-/g, '+').replace(/_/g, '/'));
    const a = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0))));
    if (a[0] !== 1) throw new Error('version');
    return {
      sale: { receipt: String(a[1]), date: String(a[2]), time: String(a[3]), name: String(a[4]), pay: String(a[5]), status: a[8] ? 'Cancelled' : 'Done',
        lines: a[7].map((l, i) => ({ product: String(l[0]), size: String(l[1]), qty: +l[2], price: +l[3], discount: i ? 0 : +a[6] })) },
      set: { thanks: a.length > 9 ? String(a[9]) : THANKS, instagram: a.length > 10 ? String(a[10]) : INSTA }
    };
  }

  async function canvas(s, set) {
    const img = await logo;
    if (document.fonts) await Promise.all(['400 15px Hanken', '700 15px Hanken', '400 15px Alexandria'].map(f => document.fonts.load(f, 'aأ').catch(() => {})));
    const W = 420, P = 30, K = 3, c = document.createElement('canvas'), x = c.getContext('2d');
    const font = (w, z) => `${w} ${z}px Hanken, Alexandria, Arial, sans-serif`;
    const wrap = (str, w) => {
      const out = ['']; for (const word of String(str).split(/\s+/)) {
        const n = out[out.length - 1], tryIt = n ? n + ' ' + word : word;
        if (x.measureText(tryIt).width <= w || !n) out[out.length - 1] = tryIt; else out.push(word);
      } return out;
    };
    const t = totals(s);
    const paint = draw => {
      let y = 28;
      const put = (str, px, py, align, w, z, col) => { if (!draw && !z) return; x.font = font(w, z); x.fillStyle = col || INK; x.textAlign = align; x.direction = 'ltr'; if (draw) x.fillText(str, px, py); };
      const rule = () => { if (draw) { x.strokeStyle = '#D9CDD0'; x.lineWidth = 1; x.beginPath(); x.moveTo(P, y); x.lineTo(W - P, y); x.stroke(); } };
      const pair = (a, b, w, z, col) => { x.font = font(w, z); const ls = wrap(b, W - 2 * P - x.measureText(a).width - 16); put(a, P, y, 'left', w, z, col); ls.forEach((l, i) => { put(l, W - P, y, 'right', w, z, col); if (i < ls.length - 1) y += z * 1.45; }); y += z * 1.6; };
      if (img) { const w = 128, h = w * img.height / img.width; if (draw) x.drawImage(img, (W - w) / 2, y, w, h); y += h + 30; } else { y += 20; put('ANAQA', W / 2, y, 'center', 700, 26); y += 30; }
      put('Receipt', W / 2, y, 'center', 700, 19); y += 22; put(s.receipt, W / 2, y, 'center', 400, 13, SOFT); y += 30;
      if (s.status === 'Cancelled') { put('CANCELLED', W / 2, y, 'center', 700, 17, '#B3261E'); y += 28; }
      pair('Date', s.date + '  ' + s.time, 400, 14, SOFT);
      if (s.name) pair('Customer', s.name, 400, 14, SOFT);
      pair('Payment', s.pay, 400, 14, SOFT);
      rule(); y += 26;
      for (const l of s.lines) {
        x.font = font(700, 15); const ls = wrap(l.product, W - 2 * P - 110), top = y;
        ls.forEach(q => { put(q, P, y, 'left', 700, 15); y += 20; });
        put(money(l.qty * l.price), W - P, top, 'right', 700, 15);
        put(`${l.size ? 'Size ' + l.size + '   ' : ''}${l.qty} × ${money(l.price)}`, P, y, 'left', 400, 13, SOFT); y += 27;
      }
      rule(); y += 26;
      if (t.off) { pair('Subtotal', money(t.sub), 400, 14, SOFT); pair('Discount', '- ' + money(t.off), 400, 14, SOFT); y += 4; }
      pair('Total', money(t.total), 700, 21); y += 6; rule(); y += 32;
      x.font = font(400, 15);
      if (set.thanks) wrap(set.thanks, W - 2 * P).forEach(q => { put(q, W / 2, y, 'center', 400, 15); y += 22; });
      if (set.instagram) { put(set.instagram, W / 2, y + 2, 'center', 400, 13, SOFT); y += 20; }
      return y + 14;
    };
    const H = Math.ceil(paint(false));
    c.width = W * K; c.height = H * K; x.scale(K, K); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); paint(true);
    return c;
  }

  // One page, exactly the size of the receipt, holding the picture. This keeps Arabic names correct on every phone.
  async function pdf(s, set) {
    const c = await canvas(s, set);
    const jpg = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .93))).arrayBuffer());
    const w = 315, h = +(w * c.height / c.width).toFixed(2), enc = new TextEncoder(), parts = [], at = []; let n = 0;
    const add = d => { d = typeof d === 'string' ? enc.encode(d) : d; parts.push(d); n += d.length; };
    const obj = (i, ...d) => { at[i] = n; add(`${i} 0 obj\n`); d.forEach(add); add('\nendobj\n'); };
    const draw = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
    add('%PDF-1.4\n');
    obj(1, '<</Type/Catalog/Pages 2 0 R>>');
    obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
    obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
    obj(4, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`, jpg, '\nendstream');
    obj(5, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);
    const x = n;
    add('xref\n0 6\n0000000000 65535 f \n' + at.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new File(parts, `Anaqa-${s.receipt.replace(/[^\w-]/g, '')}.pdf`, { type: 'application/pdf' });
  }
  function save(file) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  return { totals, pack, unpack, canvas, pdf, save, money, THANKS, INSTA };
})();
