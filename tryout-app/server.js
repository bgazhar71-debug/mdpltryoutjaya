// Server tanpa dependensi: cukup Node.js (v16 ke atas). Jalankan: node server.js
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const PORT = process.env.PORT || 3000, IS_VERCEL = !!process.env.VERCEL, F = process.env.DB || (IS_VERCEL ? path.join('/tmp', 'data.json') : path.join(__dirname, 'data.json'));

// ===== PENGATURAN TES (ubah di sini bila perlu) =====
// Try out berjalan berurutan: Kecerdasan -> istirahat -> Kepribadian -> istirahat -> Kecermatan Gambar.
const TESTS = {
  kec: { name: 'Kecerdasan', min: 90, w: 0.2 },
  kep: { name: 'Kepribadian', min: 45, w: 0.5 },
  // Kecermatan Gambar: 10 kategori x 60 detik, jeda 5 detik antar kategori. target = jumlah (benar - salah) per kategori yang dianggap nilai 100.
  kc: { name: 'Kecermatan Gambar', cols: 10, sec: 60, gap: 5, perCol: 100, target: 30, w: 0.3 }
};
const REST = 60;          // detik istirahat antar aspek
const GRACE = 45;         // detik tanpa sinyal dari peserta sebelum dianggap keluar dari ujian
const SOAL_TARGET = { kec: 100, kep: 50 };

let db = Object.assign({ users: [], sessions: {}, attempts: [], soal: { kec: [], kep: [] } }, fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {});
db.soal = Object.assign({ kec: [], kep: [] }, db.soal);
db.latsol = db.latsol || []; db.materi = db.materi || [];
db.berita = db.berita || []; db.menu = db.menu || []; db.sosmed = db.sosmed || [];
db.kcpack = Array.from({ length: TESTS.kc.cols }, (_, i) => (db.kcpack || [])[i] || null);
db.runs = db.runs || [];
db.settings = Object.assign({ pass: 61, strict: true, siteName: 'Tryout Seleksi', email: 'Untonoaldy48@gmail.com', wa: '6281246165050', waText: 'Halo admin, saya ingin bertanya tentang tryout seleksi.' }, db.settings);
const save = () => { fs.writeFileSync(F + '.tmp', JSON.stringify(db)); fs.renameSync(F + '.tmp', F); };
const hash = (p, s = crypto.randomBytes(8).toString('hex')) => s + ':' + crypto.scryptSync(p, s, 32).toString('hex');
const check = (p, h) => { const a = Buffer.from(hash(p, h.split(':')[0])), b = Buffer.from(h); return a.length === b.length && crypto.timingSafeEqual(a, b); };

// ===== AKUN ADMIN UTAMA (ubah lewat ADMIN_USER / ADMIN_PASS atau lewat panel admin) =====
const ADMIN_USER = (process.env.ADMIN_USER || 'pajarpriandana100@gmail.com').trim().toLowerCase();
const ADMIN_PASS = process.env.ADMIN_PASS || 'Pajarpriandana@123##';
// akun bawaan lama (admin / admin123) dihapus supaya tidak jadi celah
db.users = db.users.filter(u => !(u.u === 'admin' && u.role === 'admin' && u.u !== ADMIN_USER && check('admin123', u.h)));
if (!db.users.some(u => u.u === ADMIN_USER)) {
  db.users.push({ u: ADMIN_USER, name: 'Admin', role: 'admin', h: hash(ADMIN_PASS) });
  console.log('Akun admin dibuat: ' + ADMIN_USER);
}
const UP = IS_VERCEL ? path.join('/tmp', 'uploads') : path.join(__dirname, 'uploads'), IMG = path.join(UP, 'img'); fs.mkdirSync(IMG, { recursive: true });
save();

// Gambar bawaan kecermatan (digambar di sisi klien lewat id). Admin bisa menggantinya per kategori dengan gambar unggahan.
const SHAPES = ['circle', 'square', 'triangle', 'star', 'hexagon', 'diamond', 'cross', 'heart'];
const BUILTIN = [
  SHAPES.map(n => 'a:' + n), SHAPES.map(n => 'b:' + n), SHAPES.map(n => 'c:' + n),
  ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'].map(n => 'd:' + n),
  ['ring', 'dot', 'ringdot', 'half', 'quarter', 'bars', 'grid', 'slash'].map(n => 'e:' + n)
];
const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const genKc = t => Array.from({ length: t.cols }, (_, c) => {
  const pk = db.kcpack[c], pool = pk && pk.imgs.length === 5 ? pk.imgs.map(f => 'u:' + f) : BUILTIN[c % BUILTIN.length];
  const key = shuf([...pool]).slice(0, 5);
  return { key, q: Array.from({ length: t.perCol }, () => { const m = Math.floor(Math.random() * 5); return { miss: key[m], shown: shuf(key.filter((_, j) => j !== m)) }; }) };
});
const csv = s => {
  const r = []; let row = [], f = '', q = false; s = s.replace(/^\uFEFF/, '');
  const end = () => { row.push(f); f = ''; if (row.some(x => x.trim())) r.push(row); row = []; };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',' || c === ';') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; end(); }
    else f += c;
  }
  end(); return r;
};
const tot = t => t.cols ? t.cols * t.sec + (t.cols - 1) * (t.gap || 0) : t.min * 60, r1 = n => Math.round(n * 10) / 10;
const rn = v => v == null ? null : Math.round(v);
const summ = u => {
  const g = id => { const a = db.attempts.find(x => x.u === u && x.test === id && x.done); return a ? a.pct : null; };
  const kec = g('kec'), kep = g('kep'), kc = g('kc'), all = [kec, kep, kc].every(v => v != null);
  const raw = all ? kec * TESTS.kec.w + kep * TESTS.kep.w + kc * TESTS.kc.w : null, skor = raw == null ? null : Math.round(raw), run = db.runs.find(x => x.u === u);
  return { kec: rn(kec), kep: rn(kep), kc: rn(kc), final: skor, raw, ms: skor == null ? null : skor >= db.settings.pass, stop: run && run.done && run.reason && run.reason !== 'selesai' ? run.reason : null };
};

class E extends Error { constructor(c, m) { super(m); this.c = c; } }
const slug = n => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x' + Date.now();
const ABC = 'ABCDE';
const keyIdx = v => { const m = /^(?:kunci|jawaban|key|answer)?\s*[:=]?\s*([A-Ea-e1-5])\s*[.)]?$/i.exec(String(v || '').trim()); if (!m) return -1; const c = m[1].toUpperCase(); return /\d/.test(c) ? +c - 1 : ABC.indexOf(c); };
// Format CSV: soal, A, B, C, D, (E), kunci. Baris judul dikenali dari isinya, baris pertama data tidak pernah dibuang diam-diam.
const parseCsvSoal = text => {
  const rows = csv(String(text || '')).map(r => { r = r.map(x => x.trim()); while (r.length && !r[r.length - 1]) r.pop(); return r; }).filter(r => r.length);
  const err = [], items = [];
  if (!rows.length) return { items, err: ['File kosong.'] };
  const head = keyIdx(rows[0][rows[0].length - 1]) < 0 && (/^(no\.?|nomor|soal|pertanyaan|question)$/i.test(rows[0][0]) || /^(kunci|jawaban|key|answer)$/i.test(rows[0][rows[0].length - 1]));
  const body = head ? rows.slice(1) : rows, off = head ? 2 : 1, num = /^\d+\s*[.)]?$/;
  const hasNo = body.length > 0 && body.filter(r => num.test(r[0]) && r.length >= 5).length >= Math.ceil(body.length * 0.8);
  body.forEach((r0, i) => {
    const r = hasNo ? r0.slice(1) : r0, w = 'Baris ' + (i + off) + ': ', q = r[0] || '', kr = r.length > 1 ? r[r.length - 1] : '', o = r.slice(1, -1), k = keyIdx(kr);
    while (o.length && !o[o.length - 1]) o.pop();
    if (!q) err.push(w + 'teks soal kosong');
    else if (o.length < 2) err.push(w + 'minimal 2 pilihan jawaban');
    else if (o.length > 5) err.push(w + 'maksimal 5 pilihan (A sampai E)');
    else if (o.some(x => !x)) err.push(w + 'ada pilihan yang kosong di tengah');
    else if (k < 0) err.push(w + 'kunci "' + kr.slice(0, 20) + '" tidak dikenali, tulis huruf A sampai E di kolom terakhir');
    else if (k >= o.length) err.push(w + 'kunci ' + ABC[k] + ' padahal pilihan hanya sampai ' + ABC[o.length - 1]);
    else items.push({ q, o, k });
  });
  return { items, err };
};
// Format teks bertanda: "1. Soal", "A. pilihan", kunci diberi * di depan pilihan benar atau baris "Kunci: C".
const OPT = /^\s*([*✓✔]\s*)?([A-Ea-e])\s*[.)]\s*(.*?)\s*(\*|\(benar\)|\[benar\])?\s*$/;
const parseTeks = lines => {
  const items = [], err = []; let cur = null, last = null;
  const flush = () => {
    if (!cur) return; const w = 'Soal nomor ' + cur.n + ': ';
    if (!cur.q) err.push(w + 'teks soal kosong');
    else if (cur.o.length < 2) err.push(w + 'minimal 2 pilihan jawaban');
    else if (cur.o.length > 5) err.push(w + 'maksimal 5 pilihan');
    else if (cur.o.some(x => !x)) err.push(w + 'ada pilihan yang kosong');
    else if (cur.k < 0) err.push(w + 'kunci belum ditandai (beri * di depan pilihan benar atau tulis "Kunci: C")');
    else items.push({ q: cur.q, o: cur.o, k: cur.k });
    cur = null;
  };
  for (const raw of lines) {
    const line = raw.trim(); if (!line) continue; let m;
    if (cur && (m = /^(?:kunci|jawaban|answer|key)(?:\s+jawaban)?\s*[:=]\s*([A-Ea-e])\b/i.exec(line))) { cur.k = ABC.indexOf(m[1].toUpperCase()); last = null; continue; }
    if (cur && (m = OPT.exec(line))) { cur.o.push(m[3].trim()); if (m[1] || m[4]) cur.k = cur.o.length - 1; last = cur.o.length - 1; continue; }
    if ((m = /^(\d{1,4})\s*[.)]\s*(.*)$/.exec(line))) { flush(); cur = { n: m[1], q: m[2].trim(), o: [], k: -1 }; last = 'q'; continue; }
    if (cur) { if (last === 'q') cur.q += ' ' + line; else if (last !== null) cur.o[last] += ' ' + line; }
  }
  flush(); return { items, err };
};
const OPTL = /^\s*[*✓✔]?\s*[A-Ea-e]\s*[.)]\s*\S/;
const parseSoalRaw = text => {
  text = String(text || '').replace(/^﻿/, '');
  const lines = text.split(/\r?\n/), teks = lines.filter(l => OPTL.test(l)).length >= 2, r = teks ? parseTeks(lines) : parseCsvSoal(text);
  if (!r.items.length && !r.err.length) r.err.push(teks ? 'Tidak ada soal terbaca. Mulai tiap soal dengan nomor, contoh "1. Pertanyaan".' : 'Tidak ada soal terbaca.');
  return { format: teks ? 'teks' : 'csv', err: r.err, items: r.items.map(x => ({ q: x.q, qi: null, o: x.o, oi: x.o.map(() => null), k: x.k })) };
};
const parseSoal = text => {
  const r = parseSoalRaw(text);
  if (r.err.length) throw new E(400, 'Ada baris yang tidak valid: ' + r.err.slice(0, 6).join('; ') + (r.err.length > 6 ? ' (dan ' + (r.err.length - 6) + ' lainnya)' : ''));
  return r.items;
};
const UOK = /^[\w.@+-]{3,60}$/, UMSG = 'Nama pengguna atau email 3-60 karakter (huruf, angka, titik, @, strip, garis bawah) dan kata sandi minimal 4 karakter.';
const uname = v => String(v || '').trim().toLowerCase();
const SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update(ADMIN_USER + ':' + ADMIN_PASS).digest('hex');
const signTok = p => {
  const b = Buffer.from(JSON.stringify(p)).toString('base64url');
  return b + '.' + crypto.createHmac('sha256', SECRET).update(b).digest('base64url');
};
const verifyTok = t => {
  const [b, s] = String(t || '').split('.');
  if (!b || !s) return null;
  const e = crypto.createHmac('sha256', SECRET).update(b).digest('base64url');
  if (s.length !== e.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(e))) return null;
  try { return JSON.parse(Buffer.from(b, 'base64url').toString('utf8')); } catch { return null; }
};
const who = (req, role) => {
  const raw = (req.headers.authorization || '').slice(7);
  const s = db.sessions[raw] || verifyTok(raw);
  if (!s || s.exp < Date.now()) throw new E(401, 'Sesi habis. Masuk lagi.');
  const u = db.users.find(x => x.u === s.u) || (s.role ? { u: s.u, name: s.name || s.u, role: s.role } : null);
  if (!u || (role && u.role !== role)) throw new E(403, 'Tidak diizinkan.');
  return u;
};
const session = u => {
  for (const k in db.sessions) if (db.sessions[k].exp < Date.now()) delete db.sessions[k];
  const p = { u: u.u, name: u.name, role: u.role, exp: Date.now() + 12 * 36e5 };
  const t = signTok(p);
  db.sessions[t] = p; save();
  return { token: t, role: u.role, name: u.name };
};

const routes = [], R = (m, p, h) => routes.push([m, new RegExp('^' + p.replace(/:\w+/g, '([^/]+)') + '$'), h]);
const fails = {};
R('GET', '/api/info', () => ({ needKode: !!process.env.KODE }));
R('POST', '/api/login', (req, p, b) => {
  const portal = b.as === 'admin' ? 'admin' : 'peserta', ip = req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || 'ip', k = ip + '|' + uname(b.u), f = fails[k] || { n: 0, t: 0 };
  if (f.n >= 5 && Date.now() - f.t < 6e5) throw new E(429, 'Terlalu banyak percobaan. Coba lagi 10 menit lagi.');
  const x = db.users.find(y => y.u === uname(b.u));
  if (!x || x.role !== portal || !check(String(b.p || ''), x.h)) { fails[k] = { n: f.n + 1, t: Date.now() }; throw new E(401, 'Nama pengguna atau kata sandi salah.'); }
  delete fails[k]; return session(x);
});
R('POST', '/api/register', (req, p, b) => {
  if (process.env.KODE && b.kode !== process.env.KODE) throw new E(400, 'Kode pendaftaran salah.');
  const u = uname(b.u), pw = String(b.p || ''), name = String(b.name || '').trim().slice(0, 60);
  if (!name) throw new E(400, 'Isi nama lengkap.');
  if (!UOK.test(u) || pw.length < 4) throw new E(400, UMSG);
  if (db.users.some(x => x.u === u)) throw new E(400, 'Nama pengguna sudah dipakai. Pilih yang lain.');
  const x = { u, name, role: 'peserta', h: hash(pw) }; db.users.push(x); return session(x);
});
R('GET', '/api/me', req => { const u = who(req); return { role: u.role, name: u.name }; });

// ===== MESIN UJIAN: 3 aspek berurutan dalam satu sesi =====
const PH = ['kec', 'r1', 'kep', 'r2', 'kc'], isRest = id => id === 'r1' || id === 'r2';
const phDur = id => isRest(id) ? REST : tot(TESTS[id]);
const newPhases = t0 => { let t = t0; return PH.map(id => { const p = { id, start: t, end: t + phDur(id) * 1000 }; t = p.end; return p; }); };
const getRun = u => db.runs.find(x => x.u === u);
const att = (u, id) => db.attempts.find(x => x.u === u && x.test === id);
const ensureAtt = (run, p) => {
  let a = att(run.u, p.id);
  if (!a) { a = { u: run.u, test: p.id, start: p.start, done: false }; if (p.id === 'kc') a.qs = genKc(TESTS.kc); db.attempts.push(a); }
  return a;
};
const grade = (a, ans) => {
  ans = Array.isArray(ans) ? ans : []; const t = TESTS[a.test];
  if (a.test === 'kc') {
    a.res = (a.qs || []).map((c, i) => { let bn = 0, s = 0; c.q.forEach((x, j) => { const v = (ans[i] || [])[j]; if (v == null) return; v === x.miss ? bn++ : s++; }); return { b: bn, s }; });
    const B = a.res.reduce((n, r) => n + r.b, 0), S = a.res.reduce((n, r) => n + r.s, 0);
    a.score = B; a.answered = B + S; a.pct = r1(Math.max(0, Math.min(100, (B - S) / (t.target * t.cols) * 100))); delete a.qs;
  } else {
    const Q = db.soal[a.test]; a.score = Q.filter((x, i) => ans[i] === x.k).length; a.answered = ans.filter(x => x != null).length; a.count = Q.length; a.pct = Q.length ? r1(a.score / Q.length * 100) : 0;
  }
  a.done = true; a.end = Date.now();
};
// Hentikan sesi: aspek yang sedang jalan dinilai dari nomor yang sudah dikerjakan, aspek berikutnya bernilai 0.
const closeRun = (run, reason, at = Date.now()) => {
  if (run.done) return;
  run.phases.forEach(p => {
    if (isRest(p.id)) return;
    let a = att(run.u, p.id); if (a && a.done) return;
    if (p.start <= at) { a = ensureAtt(run, p); grade(a, a.ans); a.end = Math.min(at, p.end); }
    else if (!a) db.attempts.push({ u: run.u, test: p.id, start: p.start, done: true, pct: 0, score: 0, answered: 0, skipped: true, end: at });
    else { a.done = true; a.pct = 0; a.score = 0; a.answered = 0; a.skipped = true; a.end = at; delete a.qs; }
  });
  run.done = true; run.reason = reason; run.end = at;
};
const settle = (run, now = Date.now()) => {
  if (run.done) return false;
  if (db.settings.strict && now - run.ping > GRACE * 1000) { closeRun(run, 'keluar dari ujian (halaman ditutup atau tidak aktif)', run.ping); return true; }
  let ch = false;
  run.phases.forEach(p => { if (!isRest(p.id) && p.end <= now) { const a = ensureAtt(run, p); if (!a.done) { grade(a, a.ans); ch = true; } } });
  if (run.phases[run.phases.length - 1].end <= now) { run.done = true; run.reason = 'selesai'; run.end = run.phases[run.phases.length - 1].end; ch = true; }
  return ch;
};
const settleAll = () => { let ch = false; db.runs.forEach(r => { if (settle(r)) ch = true; }); if (ch) save(); };
const curPhase = (run, now) => run.phases.find(p => p.start <= now && now < p.end);
const planInfo = () => PH.map(id => ({ id, name: isRest(id) ? 'Istirahat' : TESTS[id].name, sec: phDur(id) }));
const resultOf = u => {
  const x = summ(u), det = {};
  Object.keys(TESTS).forEach(id => { const a = att(u, id); if (a && a.done) det[id] = { pct: rn(a.pct), score: a.score, answered: a.answered, count: a.count, skipped: !!a.skipped, res: a.res }; });
  return { kec: x.kec, kep: x.kep, kc: x.kc, final: x.final, ms: x.ms, pass: db.settings.pass, stop: x.stop, detail: det };
};
const soalOut = x => ({ q: x.q, qi: x.qi || null, o: x.o, oi: x.oi || x.o.map(() => null) });
const runState = u => {
  const base = { pass: db.settings.pass, strict: !!db.settings.strict, plan: planInfo(), ready: db.soal.kec.length > 0 && db.soal.kep.length > 0 }, run = getRun(u);
  if (!run) return { state: 'none', ...base };
  if (run.done) return { state: 'done', reason: run.reason, result: resultOf(u), ...base };
  const now = Date.now(), p = curPhase(run, now), i = run.phases.indexOf(p), leftMs = p.end - now;
  if (isRest(p.id)) return { state: 'running', type: 'rest', phase: p.id, idx: i, leftMs, next: TESTS[PH[i + 1]].name, ...base };
  const a = ensureAtt(run, p), t = TESTS[p.id];
  if (p.id === 'kc') return { state: 'running', type: 'kc', phase: p.id, idx: i, leftMs, name: t.name, sec: t.sec, gap: t.gap, elapsed: Math.floor((now - p.start) / 1000), cols: a.qs.map(c => ({ key: c.key, q: c.q.map(x => x.shown) })), saved: a.ans || null, ...base };
  return { state: 'running', type: 'mc', phase: p.id, idx: i, leftMs, name: t.name, q: db.soal[p.id].map(soalOut), saved: a.ans || null, ...base };
};
const myRun = req => { const u = who(req, 'peserta'), run = getRun(u.u); return { u, run }; };
const keepAns = (run, test, answers) => {
  const a = att(run.u, test); if (!a || a.done || !Array.isArray(answers)) return;
  const p = curPhase(run, Date.now()); if (!p || p.id !== test) return;
  a.ans = answers;
};
R('GET', '/api/run', req => { const { u, run } = myRun(req); if (run && !run.done) run.ping = Date.now(); const r = runState(u.u); if (run) save(); return r; });
R('POST', '/api/run/start', req => {
  const u = who(req, 'peserta');
  if (!getRun(u.u)) {
    if (!db.soal.kec.length || !db.soal.kep.length) throw new E(400, 'Soal belum tersedia. Hubungi panitia.');
    const now = Date.now(); db.runs.push({ u: u.u, start: now, ping: now, done: false, phases: newPhases(now) }); save();
  }
  const run = getRun(u.u); if (!run.done) run.ping = Date.now(); save(); return runState(u.u);
});
R('POST', '/api/run/ping', (req, p, b) => {
  const { run } = myRun(req); if (!run) throw new E(400, 'Try out belum dimulai.');
  if (!run.done) { run.ping = Date.now(); if (b.test) keepAns(run, b.test, b.answers); save(); }
  const ph = run.done ? null : curPhase(run, Date.now());
  return { done: run.done, phase: ph ? ph.id : null, leftMs: ph ? ph.end - Date.now() : 0 };
});
R('POST', '/api/run/save', (req, p, b) => { const { run } = myRun(req); if (run && !run.done) { run.ping = Date.now(); keepAns(run, b.test, b.answers); save(); } });
// Selesaikan aspek pilihan ganda lebih awal; jadwal berikutnya dimajukan.
R('POST', '/api/run/submit', (req, p, b) => {
  const { u, run } = myRun(req); if (!run || run.done) throw new E(400, 'Tidak ada tes yang berjalan.');
  const now = Date.now(), ph = curPhase(run, now);
  if (!ph || ph.id !== b.test || ph.id === 'kc' || isRest(ph.id)) throw new E(400, 'Aspek ini tidak bisa diselesaikan sekarang.');
  const a = ensureAtt(run, ph); grade(a, Array.isArray(b.answers) ? b.answers : a.ans);
  const d = ph.end - now, i = run.phases.indexOf(ph); ph.end = now;
  run.phases.slice(i + 1).forEach(q => { q.start -= d; q.end -= d; });
  run.ping = now; save(); return runState(u.u);
});
const VIOL = { tab: 'pindah tab atau aplikasi', blur: 'berpindah jendela', fs: 'keluar dari layar penuh', back: 'menekan tombol kembali' };
R('POST', '/api/run/violation', (req, p, b) => {
  const { u, run } = myRun(req);
  if (run && !run.done && db.settings.strict) { closeRun(run, 'keluar dari ujian (' + (VIOL[b.reason] || 'meninggalkan halaman ujian') + ')'); save(); }
  return runState(u.u);
});
R('GET', '/api/tests', req => {
  const u = who(req), run = getRun(u.u), ph = run && !run.done ? curPhase(run, Date.now()) : null, x = summ(u.u);
  const tests = Object.entries(TESTS).map(([id, t]) => {
    const a = att(u.u, id), n = id === 'kc' ? t.cols : db.soal[id].length, dn = db.attempts.filter(y => y.test === id && y.done);
    return { id, name: t.name, count: id === 'kc' ? t.cols + ' kategori' : n + ' soal', minutes: Math.round(tot(t) / 60), avail: n > 0,
      status: a && a.done ? 'selesai' : ph && ph.id === id ? 'berjalan' : 'belum', pct: a && a.done ? rn(a.pct) : null, w: Math.round(t.w * 100), avg: dn.length ? rn(dn.reduce((s, y) => s + y.pct, 0) / dn.length) : null };
  });
  return { tests, final: x.final, ms: x.ms, pass: db.settings.pass, stop: x.stop, run: { state: !run ? 'none' : run.done ? 'done' : 'running', phase: ph ? ph.id : null }, plan: planInfo(), ready: db.soal.kec.length > 0 && db.soal.kep.length > 0 };
});
R('GET', '/api/leaderboard', req => {
  const u = who(req);
  const all = db.users.filter(x => x.role === 'peserta').map(x => ({ u: x.u, name: x.name, ...summ(x.u) })).filter(x => x.final != null).sort((a, b) => b.raw - a.raw);
  const i = all.findIndex(x => x.u === u.u);
  return { top: all.slice(0, 10).map(x => ({ name: x.name, final: x.final, ms: x.ms })), me: i >= 0 ? i + 1 : null, n: all.length };
});

const plain = t => String(t || '').replace(/^# /gm, '').replace(/\s+/g, ' ').trim();
const ymd = b => ({ id: b.id, title: b.title, ts: b.ts, img: b.img, excerpt: plain(b.body).slice(0, 150) });
R('GET', '/api/public', () => {
  const short = n => { const w = String(n).trim().split(/\s+/); return w.length > 1 ? w[0] + ' ' + w[1][0].toUpperCase() + '.' : w[0]; };
  const ps = db.users.filter(x => x.role === 'peserta');
  const top = ps.map(x => ({ name: x.name, ...summ(x.u) })).filter(x => x.final != null).sort((a, b) => b.raw - a.raw).slice(0, 5).map(x => ({ name: short(x.name), final: x.final }));
  const tests = Object.entries(TESTS).map(([id, t]) => ({ id, name: t.name, count: id === 'kc' ? t.cols + ' kategori' : db.soal[id].length + ' soal', minutes: Math.round(tot(t) / 60), w: Math.round(t.w * 100) }));
  return { tests, top, peserta: ps.length, settings: db.settings, sosmed: db.sosmed,
    menu: db.menu.slice().sort((a, b) => a.order - b.order).map(({ id, label, kind, url }) => ({ id, label, kind, url })),
    berita: db.berita.slice().sort((a, b) => b.ts - a.ts).map(ymd),
    latsol: db.latsol.map(t => ({ id: t.id, name: t.name, count: t.q.length, minutes: t.minutes })), materi: db.materi.map(m => ({ id: m.id, title: m.title, type: m.type })) };
});
R('GET', '/api/berita/:id', (req, [id]) => { const b = db.berita.find(x => x.id === id); if (!b) throw new E(404, 'Berita tidak ditemukan.'); return b; });
R('GET', '/api/halaman/:id', (req, [id]) => { const m = db.menu.find(x => x.id === id && x.kind === 'halaman'); if (!m) throw new E(404, 'Halaman tidak ditemukan.'); return { id, title: m.label, body: m.body }; });

// ===== Admin =====
R('GET', '/api/admin/users', req => { who(req, 'admin'); const f = r => db.users.filter(u => u.role === r).map(({ u, name }) => ({ u, name })); return { peserta: f('peserta'), admins: f('admin') }; });
R('POST', '/api/admin/users', (req, p, b) => {
  who(req, 'admin'); let ok = 0; const err = [];
  (b.list || []).forEach((it, i) => {
    const u = uname(it.u), pw = String(it.p || '');
    if (!UOK.test(u) || pw.length < 4) return err.push('Baris ' + (i + 1) + ': ' + UMSG);
    const x = db.users.find(y => y.u === u);
    if (x && x.role === 'admin') return err.push('Baris ' + (i + 1) + ': "' + u + '" dipakai admin.');
    if (x) { x.h = hash(pw); x.name = it.name || x.name; } else db.users.push({ u, name: it.name || u, role: 'peserta', h: hash(pw) });
    ok++;
  });
  save(); return { ok, err };
});
R('POST', '/api/admin/admins', (req, p, b) => {
  who(req, 'admin'); const u = uname(b.u), pw = String(b.p || '');
  if (!UOK.test(u) || pw.length < 6) throw new E(400, 'Nama pengguna atau email 3-60 karakter dan kata sandi admin minimal 6 karakter.');
  const x = db.users.find(y => y.u === u);
  if (x && x.role !== 'admin') throw new E(400, 'Nama itu dipakai peserta.');
  if (x) { x.h = hash(pw); x.name = b.name || x.name; } else db.users.push({ u, name: String(b.name || u).trim(), role: 'admin', h: hash(pw) });
  save();
});
R('DELETE', '/api/admin/users/:u', (req, [u]) => {
  const me = who(req, 'admin');
  if (u === me.u) throw new E(400, 'Tidak bisa menghapus akun yang sedang dipakai.');
  db.users = db.users.filter(x => x.u !== u); db.attempts = db.attempts.filter(x => x.u !== u); db.runs = db.runs.filter(x => x.u !== u);
  for (const k in db.sessions) if (db.sessions[k].u === u) delete db.sessions[k];
  save();
});
R('DELETE', '/api/admin/attempts/:u', (req, [u]) => { who(req, 'admin'); db.attempts = db.attempts.filter(x => x.u !== u); db.runs = db.runs.filter(x => x.u !== u); save(); });
// ===== Soal: periksa file, impor, ubah satu per satu (dengan foto), kosongkan =====
const tkey = t => { if (!SOAL_TARGET[t]) throw new E(400, 'Pilih tes: Kecerdasan atau Kepribadian.'); return t; };
const needForce = (test, force) => { if (db.attempts.some(a => a.test === test) && !force) throw new E(409, 'Sudah ada peserta yang mengerjakan tes ini. Mengubah soal akan menghapus hasil tes tersebut dan tidak bisa dibatalkan.'); if (force) db.attempts = db.attempts.filter(a => a.test !== test); };
const rmItemImgs = x => { rmImg(x.qi); (x.oi || []).forEach(rmImg); };
const forced = req => /[?&]force=1/.test(req.url);
R('GET', '/api/admin/soal', req => { who(req, 'admin'); return { kec: db.soal.kec.length, kep: db.soal.kep.length, target: SOAL_TARGET, used: { kec: db.attempts.some(a => a.test === 'kec'), kep: db.attempts.some(a => a.test === 'kep') } }; });
R('GET', '/api/admin/soal/:test', (req, [t]) => { who(req, 'admin'); tkey(t); return { items: db.soal[t].map((x, i) => ({ n: i + 1, ...soalOut(x), k: x.k })) }; });
R('POST', '/api/admin/soal/preview', (req, p, b) => { who(req, 'admin'); const r = parseSoalRaw(b.text); return { format: r.format, total: r.items.length, err: r.err.slice(0, 30), nerr: r.err.length, items: r.items.slice(0, 300) }; });
R('POST', '/api/admin/soal', (req, p, b) => {
  who(req, 'admin'); const t = tkey(b.test), r = parseSoalRaw(b.text);
  if (r.err.length) throw new E(400, 'Ada baris yang tidak valid: ' + r.err.slice(0, 6).join('; ') + (r.err.length > 6 ? ' (dan ' + (r.err.length - 6) + ' lainnya)' : ''));
  needForce(t, b.force);
  if (b.mode === 'tambah') db.soal[t] = db.soal[t].concat(r.items); else { db.soal[t].forEach(rmItemImgs); db.soal[t] = r.items; }
  save(); return { ok: r.items.length, total: db.soal[t].length };
});
R('POST', '/api/admin/soal/:test/item', (req, [t], b) => {
  who(req, 'admin'); tkey(t);
  const list = db.soal[t], idx = b.idx == null ? -1 : parseInt(b.idx, 10), old = idx >= 0 ? list[idx] : null;
  if (idx >= 0 && !old) throw new E(404, 'Soal tidak ditemukan.');
  const q = String(b.q || '').trim().slice(0, 3000), opts = Array.isArray(b.o) ? b.o : [];
  if (opts.length < 2 || opts.length > 5) throw new E(400, 'Isi 2 sampai 5 pilihan jawaban.');
  const res = (v, oldF) => typeof v === 'string' && v.startsWith('data:') ? { nw: decodeImg(v, 1.5 * 1024 * 1024) } : v === 'keep' ? { f: oldF || null } : { f: null };
  const rq = res(b.qi, old && old.qi), ro = opts.map((x, i) => res(x.i, old && old.oi && old.oi[i]));
  const texts = opts.map(x => String(x.t || '').trim().slice(0, 600));
  if (!q && !rq.nw && !rq.f) throw new E(400, 'Isi teks soal atau pilih gambar soal.');
  texts.forEach((x, i) => { if (!x && !ro[i].nw && !ro[i].f) throw new E(400, 'Pilihan ' + ABC[i] + ' kosong. Isi teks atau pilih gambar.'); });
  const k = parseInt(b.k, 10); if (!(k >= 0 && k < opts.length)) throw new E(400, 'Pilih kunci jawaban yang benar.');
  needForce(t, b.force);
  const fin = r => r.nw ? putImg(r.nw) : r.f;
  const item = { q, qi: fin(rq), o: texts, oi: ro.map(fin), k };
  const now = new Set([item.qi].concat(item.oi).filter(Boolean));
  if (old) [old.qi].concat(old.oi || []).filter(f => f && !now.has(f)).forEach(rmImg);
  if (idx >= 0) list[idx] = item; else list.push(item);
  save(); return { ok: 1, n: idx >= 0 ? idx + 1 : list.length };
});
R('DELETE', '/api/admin/soal/:test/item/:idx', (req, [t, i]) => {
  who(req, 'admin'); tkey(t); const x = db.soal[t][parseInt(i, 10)]; if (!x) throw new E(404, 'Soal tidak ditemukan.');
  needForce(t, forced(req)); rmItemImgs(x); db.soal[t].splice(parseInt(i, 10), 1); save();
});
R('DELETE', '/api/admin/soal/:test', (req, [t]) => { who(req, 'admin'); tkey(t); needForce(t, forced(req)); db.soal[t].forEach(rmItemImgs); db.soal[t] = []; save(); });
R('GET', '/api/admin/settings-ujian', req => { who(req, 'admin'); return { pass: db.settings.pass, strict: !!db.settings.strict }; });
R('POST', '/api/admin/settings-ujian', (req, p, b) => {
  who(req, 'admin'); const pass = parseInt(b.pass, 10);
  if (!(pass >= 1 && pass <= 100)) throw new E(400, 'Batas nilai MS harus 1 sampai 100.');
  db.settings.pass = pass; db.settings.strict = !!b.strict; save();
});
R('GET', '/api/admin/results', req => { who(req, 'admin'); return db.users.filter(u => u.role === 'peserta').map(u => ({ u: u.u, name: u.name, ...summ(u.u) })); });

// ===== Gambar (berita & kecermatan) =====
const imgExt = b => {
  if (b.length > 12 && b[0] === 0x89 && b.slice(1, 4).toString() === 'PNG') return 'png';
  if (b.length > 3 && b[0] === 0xFF && b[1] === 0xD8) return 'jpg';
  if (b.slice(0, 3).toString() === 'GIF') return 'gif';
  if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return 'webp';
  return null;
};
const decodeImg = (d, max) => {
  const m = /^data:image\/[\w+.-]+;base64,([A-Za-z0-9+/=]+)$/.exec(String(d || ''));
  if (!m) throw new E(400, 'Gambar tidak valid.');
  const buf = Buffer.from(m[1], 'base64'), ext = imgExt(buf);
  if (!ext) throw new E(400, 'Format gambar harus PNG, JPG, GIF, atau WEBP.');
  if (buf.length > max) throw new E(400, 'Ukuran gambar terlalu besar (maksimal ' + Math.round(max / 1024) + ' KB setelah diperkecil).');
  return { buf, ext };
};
const putImg = x => { const f = crypto.randomBytes(8).toString('hex') + '.' + x.ext; fs.writeFileSync(path.join(IMG, f), x.buf); return f; };
const rmImg = f => { if (/^[a-f0-9]{16}\.(png|jpg|gif|webp)$/.test(f || '')) try { fs.unlinkSync(path.join(IMG, f)); } catch {} };
const cleanUrl = (v, allowAnchor) => {
  v = String(v || '').trim();
  if (allowAnchor && /^#[\w-]{1,40}$/.test(v)) return v;
  if (/^(javascript|data|vbscript):/i.test(v)) throw new E(400, 'Tautan tidak valid.');
  if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
  try { const u = new URL(v); if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) throw 0; return u.href; } catch { throw new E(400, 'Tautan tidak valid. Contoh: https://instagram.com/akunanda'); }
};

R('GET', '/api/admin/stats', req => {
  who(req, 'admin');
  const ps = db.users.filter(u => u.role === 'peserta'), done = db.attempts.filter(a => a.done), nm = Object.fromEntries(db.users.map(u => [u.u, u.name]));
  const per = Object.entries(TESTS).map(([id, t]) => { const d = done.filter(a => a.test === id); return { id, name: t.name, n: d.length, running: db.attempts.filter(a => a.test === id && !a.done).length, avg: d.length ? rn(d.reduce((s, a) => s + a.pct, 0) / d.length) : null }; });
  const sm = ps.map(u => summ(u.u)), fin = sm.map(x => x.final).filter(v => v != null);
  return { ms: sm.filter(x => x.ms === true).length, tms: sm.filter(x => x.ms === false).length, aktif: db.runs.filter(r => !r.done).length, peserta: ps.length, admins: db.users.filter(u => u.role === 'admin').length, selesai: fin.length, avgFinal: fin.length ? r1(fin.reduce((s, v) => s + v, 0) / fin.length) : null, per,
    recent: done.slice().sort((a, b) => b.end - a.end).slice(0, 6).map(a => ({ name: nm[a.u] || a.u, test: TESTS[a.test].name, pct: rn(a.pct), t: a.end })),
    soal: { kec: db.soal.kec.length, kep: db.soal.kep.length }, berita: db.berita.length, menu: db.menu.length, sosmed: db.sosmed.length, latsol: db.latsol.length, materi: db.materi.length, kcCustom: db.kcpack.filter(Boolean).length };
});

// Berita
R('GET', '/api/admin/berita', req => { who(req, 'admin'); return db.berita.slice().sort((a, b) => b.ts - a.ts).map(b => ({ ...ymd(b), body: b.body })); });
R('POST', '/api/admin/berita', (req, p, b) => {
  who(req, 'admin');
  const title = String(b.title || '').trim().slice(0, 140), body = String(b.body || '').trim().slice(0, 20000);
  if (!title) throw new E(400, 'Isi judul berita.');
  if (!body) throw new E(400, 'Isi teks berita.');
  const old = b.id ? db.berita.find(x => x.id === b.id) : null;
  if (b.id && !old) throw new E(404, 'Berita tidak ditemukan.');
  let img = old ? old.img : null;
  if (b.image) { const f = putImg(decodeImg(b.image, 1.5 * 1024 * 1024)); if (img) rmImg(img); img = f; }
  else if (b.removeImage && img) { rmImg(img); img = null; }
  if (old) Object.assign(old, { title, body, img });
  else db.berita.push({ id: crypto.randomBytes(5).toString('hex'), title, body, img, ts: Date.now() });
  save();
});
R('DELETE', '/api/admin/berita/:id', (req, [id]) => { who(req, 'admin'); const b = db.berita.find(x => x.id === id); if (b) rmImg(b.img); db.berita = db.berita.filter(x => x.id !== id); save(); });

// Menu tampilan awal
R('GET', '/api/admin/menu', req => { who(req, 'admin'); return db.menu.slice().sort((a, b) => a.order - b.order); });
R('POST', '/api/admin/menu', (req, p, b) => {
  who(req, 'admin');
  const label = String(b.label || '').trim().slice(0, 24); if (!label) throw new E(400, 'Isi nama menu.');
  if (db.menu.length >= 8) throw new E(400, 'Maksimal 8 menu tambahan.');
  const m = { id: crypto.randomBytes(4).toString('hex'), label, kind: b.kind === 'tautan' ? 'tautan' : 'halaman', order: parseInt(b.order, 10) || db.menu.length + 1 };
  if (m.kind === 'tautan') m.url = cleanUrl(b.url, true);
  else { m.body = String(b.body || '').trim().slice(0, 20000); if (!m.body) throw new E(400, 'Isi konten halaman.'); }
  db.menu.push(m); save();
});
R('DELETE', '/api/admin/menu/:id', (req, [id]) => { who(req, 'admin'); db.menu = db.menu.filter(x => x.id !== id); save(); });

// Sosial media
const PLAT = ['instagram', 'tiktok', 'youtube', 'facebook', 'telegram', 'x', 'whatsapp', 'website'];
R('GET', '/api/admin/sosmed', req => { who(req, 'admin'); return db.sosmed; });
R('POST', '/api/admin/sosmed', (req, p, b) => {
  who(req, 'admin');
  if (!PLAT.includes(b.platform)) throw new E(400, 'Pilih platform.');
  if (db.sosmed.length >= 12) throw new E(400, 'Maksimal 12 tautan sosial media.');
  db.sosmed.push({ id: crypto.randomBytes(4).toString('hex'), platform: b.platform, name: String(b.name || '').trim().slice(0, 40) || b.platform, url: cleanUrl(b.url) }); save();
});
R('DELETE', '/api/admin/sosmed/:id', (req, [id]) => { who(req, 'admin'); db.sosmed = db.sosmed.filter(x => x.id !== id); save(); });

// Kontak & identitas situs
R('GET', '/api/admin/settings', req => { who(req, 'admin'); return db.settings; });
R('POST', '/api/admin/settings', (req, p, b) => {
  who(req, 'admin');
  const email = String(b.email || '').trim().slice(0, 80), siteName = String(b.siteName || '').trim().slice(0, 40) || 'Tryout Seleksi';
  let wa = String(b.wa || '').replace(/\D/g, ''); if (wa.startsWith('0')) wa = '62' + wa.slice(1);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new E(400, 'Format email tidak valid.');
  if (wa && (wa.length < 9 || wa.length > 15)) throw new E(400, 'Nomor WhatsApp tidak valid. Contoh: 6281234567890');
  db.settings = Object.assign({}, db.settings, { siteName, email, wa, waText: String(b.waText || '').trim().slice(0, 200) }); save();
});

// Kecermatan gambar: 5 gambar per kategori
R('GET', '/api/admin/kc', req => { who(req, 'admin'); return { cats: db.kcpack.map(p => p ? { custom: true, imgs: p.imgs } : { custom: false, imgs: [] }), perCat: 5 }; });
R('POST', '/api/admin/kc', (req, p, b) => {
  who(req, 'admin'); const c = parseInt(b.cat, 10);
  if (!(c >= 0 && c < db.kcpack.length)) throw new E(400, 'Kategori tidak valid.');
  if (!Array.isArray(b.images) || b.images.length !== 5) throw new E(400, 'Unggah tepat 5 gambar untuk satu kategori.');
  const dec = b.images.map(d => decodeImg(d, 400 * 1024)), saved = dec.map(putImg);
  const old = db.kcpack[c]; db.kcpack[c] = { imgs: saved };
  if (old && !db.attempts.some(a => a.test === 'kc' && !a.done)) old.imgs.forEach(rmImg);
  save();
});
R('DELETE', '/api/admin/kc/:cat', (req, [c]) => {
  who(req, 'admin'); const i = parseInt(c, 10), old = db.kcpack[i];
  if (old) { db.kcpack[i] = null; if (!db.attempts.some(a => a.test === 'kc' && !a.done)) old.imgs.forEach(rmImg); save(); }
});

// ===== Latsol gratis (tanpa login) & Materi =====
R('POST', '/api/latsol/:id/start', (req, [id]) => {
  const t = db.latsol.find(x => x.id === id); if (!t) throw new E(404, 'Latihan tidak ditemukan.');
  return { name: t.name, minutes: t.minutes, q: t.q.map(({ q, o }) => ({ q, o })) };
});
R('POST', '/api/latsol/:id/check', (req, [id], b) => {
  const t = db.latsol.find(x => x.id === id); if (!t) throw new E(404, 'Latihan tidak ditemukan.');
  const a = Array.isArray(b.answers) ? b.answers : [], review = t.q.map((x, i) => ({ k: x.k, p: a[i] == null ? null : a[i] }));
  return { score: review.filter(r => r.k === r.p).length, total: t.q.length, review };
});
R('GET', '/api/materi/:id', (req, [id]) => {
  const m = db.materi.find(x => x.id === id); if (!m) throw new E(404, 'Materi tidak ditemukan.');
  return { id, title: m.title, type: m.type, body: m.body };
});
R('GET', '/api/admin/latsol', req => { who(req, 'admin'); return db.latsol.map(t => ({ id: t.id, name: t.name, count: t.q.length, minutes: t.minutes })); });
R('POST', '/api/admin/latsol', (req, p, b) => {
  who(req, 'admin'); const name = String(b.name || '').trim().slice(0, 80);
  if (!name) throw new E(400, 'Isi nama latihan.');
  const q = parseSoal(b.text), id = slug(name);
  db.latsol = db.latsol.filter(x => x.id !== id); db.latsol.push({ id, name, minutes: parseInt(b.minutes, 10) || 10, q }); save();
  return { ok: q.length };
});
R('DELETE', '/api/admin/latsol/:id', (req, [id]) => { who(req, 'admin'); db.latsol = db.latsol.filter(x => x.id !== id); save(); });
R('GET', '/api/admin/materi', req => { who(req, 'admin'); return db.materi.map(m => ({ id: m.id, title: m.title, type: m.type })); });
R('POST', '/api/admin/materi', (req, p, b) => {
  who(req, 'admin'); const title = String(b.title || '').trim().slice(0, 120);
  if (!title) throw new E(400, 'Isi judul materi.');
  const m = { id: crypto.randomBytes(5).toString('hex'), title, type: b.type === 'pdf' ? 'pdf' : 'teks' };
  if (m.type === 'teks') { m.body = String(b.body || '').trim(); if (!m.body) throw new E(400, 'Isi teks materi.'); }
  else {
    const buf = Buffer.from(String(b.data || ''), 'base64');
    if (buf.length < 5 || buf.slice(0, 4).toString() !== '%PDF') throw new E(400, 'File harus berformat PDF.');
    if (buf.length > 10 * 1024 * 1024) throw new E(400, 'Ukuran PDF maksimal 10 MB.');
    m.file = m.id + '.pdf'; fs.writeFileSync(path.join(UP, m.file), buf);
  }
  db.materi.push(m); save();
});
R('DELETE', '/api/admin/materi/:id', (req, [id]) => {
  who(req, 'admin'); const m = db.materi.find(x => x.id === id);
  if (m && m.file) try { fs.unlinkSync(path.join(UP, m.file)); } catch {}
  db.materi = db.materi.filter(x => x.id !== id); save();
});

// Migrasi: peserta dari versi lama yang punya hasil tes tanpa sesi try out ditandai selesai. Sesi aktif diberi waktu menyambung lagi setelah server mulai.
db.users.filter(u => u.role === 'peserta').forEach(u => {
  if (!getRun(u.u) && db.attempts.some(a => a.u === u.u)) {
    const t = Math.min(...db.attempts.filter(a => a.u === u.u).map(a => a.start || Date.now()));
    db.runs.push({ u: u.u, start: t, ping: t, done: true, reason: 'selesai', end: t, phases: [] });
    db.attempts.filter(a => a.u === u.u && !a.done).forEach(a => grade(a, a.ans));
  }
});
db.runs.forEach(r => { if (!r.done) r.ping = Date.now(); });
save();

const handler = (req, res) => {
  const uObj = new URL(req.url, 'http://localhost');
  let url = uObj.searchParams.get('__path') || uObj.pathname;
  if (url === '/api/index') url = '/';
  const fm = url.match(/^\/api\/materi\/([a-f0-9]+)\/file$/);
  if (fm && req.method === 'GET') {
    const m = db.materi.find(x => x.id === fm[1] && x.file);
    if (!m) { res.writeHead(404); return res.end('Tidak ditemukan'); }
    return fs.readFile(path.join(UP, m.file), (e, d) => {
      if (e) { res.writeHead(404); return res.end('Tidak ditemukan'); }
      res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline; filename="materi.pdf"' }); res.end(d);
    });
  }
  const im = url.match(/^\/api\/img\/([a-f0-9]{16}\.(png|jpg|gif|webp))$/);
  if (im && req.method === 'GET') {
    const T = { png: 'image/png', jpg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' };
    return fs.readFile(path.join(IMG, im[1]), (e, d) => {
      if (e) { res.writeHead(404); return res.end('Tidak ditemukan'); }
      res.writeHead(200, { 'Content-Type': T[im[2]], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' }); res.end(d);
    });
  }
  const ST = { '/static/app.css': ['app.css', 'text/css; charset=utf-8'], '/static/app.js': ['app.js', 'application/javascript; charset=utf-8'], '/app.css': ['app.css', 'text/css; charset=utf-8'], '/app.js': ['app.js', 'application/javascript; charset=utf-8'] };
  const st = ST[url] || (url.endsWith('/app.css') ? ST['/app.css'] : url.endsWith('/app.js') ? ST['/app.js'] : null);
  if (st) {
    return fs.readFile(path.join(__dirname, 'public', st[0]), (e, d) => {
      if (e) { res.writeHead(404); return res.end('Tidak ditemukan'); }
      res.writeHead(200, { 'Content-Type': st[1], 'Cache-Control': 'no-store' }); res.end(d);
    });
  }
  if (!url.startsWith('/api/')) {
    return fs.readFile(path.join(__dirname, 'public', 'index.html'), (e, d) => {
      if (e) { res.writeHead(404); return res.end('public/index.html tidak ditemukan'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(d);
    });
  }
  const handleApi = (rawBody, parsedBody) => {
    const send = (c, o) => { res.writeHead(c, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(o)); };
    try {
      if (url.startsWith('/api/')) settleAll();
      const r = routes.find(x => x[0] === req.method && x[1].test(url));
      if (!r) throw new E(404, 'Tidak ditemukan.');
      let b = {};
      if (parsedBody !== undefined) b = parsedBody && typeof parsedBody === 'object' ? parsedBody : {};
      else { try { b = rawBody ? JSON.parse(rawBody) : {}; } catch { throw new E(400, 'Data tidak valid.'); } }
      send(200, r[2](req, url.match(r[1]).slice(1).map(decodeURIComponent), b) || { ok: 1 });
    } catch (e) { send(e.c || 500, { e: e.c ? e.message : 'Terjadi kesalahan server.' }); if (!e.c) console.error(e); }
  };
  if (req.body !== undefined) return handleApi(null, req.body);
  let body = ''; req.on('data', d => { body += d; if (body.length > 15e6) req.destroy(); });
  req.on('end', () => handleApi(body));
};

if (require.main === module) {
  http.createServer(handler).listen(PORT, () => console.log('Berjalan di http://localhost:' + PORT));
}
module.exports = handler;
