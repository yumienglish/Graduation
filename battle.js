/* =====================================================================
   BATTLE: Revenge mode (báo thù câu sai cũ) + Boss fight (mini mock test)
   Nạp sau fun.js. Dùng chung: $, $$, esc, plain, unv, nrm, TOK, toks, parseTok, chipsOf, nounCheck,
   lessonsOf, storeKey, lsGet/lsSet, ME_KEY, avHtml, AVATARS, confetti, sfx, soundOn, shuffle, today, post…
   ===================================================================== */
const BAT_KEY = 'grad-battle';
const batState = () => Object.assign({ stars: 0, days: {}, beaten: {}, fights: 0, wins: 0, flawless: 0, boss: {} }, lsGet(BAT_KEY) || {});
const batSave = s => lsSet(BAT_KEY, s);
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Âm thanh trận đấu (WebAudio, không cần file) ---------- */
let NOISE = null;
function actx(){
  if (!soundOn()) return null;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; }
}
function noiseBuf(a){
  if (NOISE) return NOISE;
  NOISE = a.createBuffer(1, a.sampleRate, a.sampleRate);
  const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return NOISE;
}
function tone(a, { type = 'sine', f0, f1, t0 = 0, dur, vol = .2 }){
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
}
function noise(a, { t0 = 0, dur, vol = .3, freq = 1200, q = .7 }){
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + t0;
  s.buffer = noiseBuf(a); f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + dur); f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(a.destination); s.start(t); s.stop(t + dur + .05);
}
function bsfx(kind){
  const a = actx(); if (!a) return;
  if (realSfx(kind)) return;
  if (kind === 'zap'){ tone(a, { type: 'square', f0: 1400, f1: 220, dur: .22, vol: .08 }); }
  else if (kind === 'hit'){ noise(a, { dur: .25, vol: .45, freq: 2500 }); tone(a, { f0: 160, f1: 50, dur: .25, vol: .35 }); }
  else if (kind === 'crit'){ noise(a, { dur: .35, vol: .5, freq: 4000 }); tone(a, { type: 'square', f0: 900, f1: 1800, dur: .12, vol: .07 }); tone(a, { f0: 120, f1: 40, dur: .35, vol: .4 }); }
  else if (kind === 'hurt'){ tone(a, { type: 'sawtooth', f0: 420, f1: 90, dur: .35, vol: .12 }); noise(a, { dur: .3, vol: .35, freq: 900 }); }
  else if (kind === 'charge'){ tone(a, { f0: 180, f1: 1400, dur: .85, vol: .14 }); tone(a, { type: 'triangle', f0: 90, f1: 700, dur: .85, vol: .1 }); }
  else if (kind === 'laser'){ tone(a, { type: 'sawtooth', f0: 2200, f1: 300, dur: .5, vol: .09 }); noise(a, { dur: .5, vol: .25, freq: 6000 }); }
  else if (kind === 'slash'){ noise(a, { dur: .12, vol: .4, freq: 7000, q: 2 }); }
  else if (kind === 'boom'){ noise(a, { dur: 1.1, vol: .7, freq: 1800 }); tone(a, { f0: 90, f1: 28, dur: 1, vol: .5 }); }
  else if (kind === 'win'){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(a, { type: 'triangle', f0: f, t0: i * .11, dur: .35, vol: .16 })); }
  else if (kind === 'lose'){ [392, 330, 262, 196].forEach((f, i) => tone(a, { type: 'sawtooth', f0: f, t0: i * .18, dur: .3, vol: .07 })); }
  else if (kind === 'punch'){ noise(a, { dur: .12, vol: .6, freq: 900 }); tone(a, { f0: 130, f1: 45, dur: .2, vol: .5 }); }
  else if (kind === 'kick'){ noise(a, { dur: .2, vol: .55, freq: 1700 }); tone(a, { f0: 95, f1: 38, dur: .24, vol: .45 }); }
  else if (kind === 'whoosh'){ noise(a, { dur: .22, vol: .28, freq: 3200, q: 1.6 }); }
  else if (kind === 'shield'){ tone(a, { type: 'triangle', f0: 1250, dur: .28, vol: .1 }); tone(a, { type: 'triangle', f0: 1870, t0: .03, dur: .32, vol: .08 }); noise(a, { dur: .15, vol: .2, freq: 5200 }); }
  else if (kind === 'ki'){ [660, 880, 1100, 1320].forEach((f, i) => tone(a, { type: 'square', f0: f, t0: i * .07, dur: .12, vol: .05 })); }
  else if (kind === 'super'){ tone(a, { f0: 120, f1: 1600, dur: 1.2, vol: .14 }); tone(a, { type: 'triangle', f0: 60, f1: 900, dur: 1.2, vol: .1 }); noise(a, { dur: 1.1, vol: .12, freq: 2400 }); }
  else if (kind === 'start'){ [262, 392, 523].forEach((f, i) => tone(a, { type: 'square', f0: f, t0: i * .09, dur: .14, vol: .06 })); }
}

/* ---------- Âm thanh thật (file CC0: Kenney + "Battle Theme A" cynicmusic, xem audio/*LICENSE*) ---------- */
// Mỗi đòn = nhiều lớp tiếng chồng nhau, cao độ lệch ngẫu nhiên ±6% để không lặp nhàm; có tiếng vang + bộ nén.
const SFX_FILES = ['punch1', 'punch2', 'punch3', 'heavy1', 'heavy2', 'heavy3', 'body', 'swish1', 'swish2', 'swish3', 'slash1', 'slash2',
  'laser1', 'laser2', 'beam', 'boom1', 'boom2', 'bigboom', 'field', 'clang', 'j-start', 'j-ready', 'j-ko', 'j-win', 'j-lose'];
const SND = { buf: {}, loading: null, bus: null, wet: null, music: null, mGain: null, mBase: .22 };
function sndBus(a){
  if (SND.bus && SND.bus.context === a) return SND.bus;
  const comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .2;
  comp.connect(a.destination);
  const bus = a.createGain(); bus.gain.value = .9; bus.connect(comp);
  // tiếng vang: xung nhiễu tắt dần 1.4 s
  const len = a.sampleRate * 1.4, ir = a.createBuffer(2, len, a.sampleRate);
  for (let c = 0; c < 2; c++){ const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  const conv = a.createConvolver(); conv.buffer = ir; const wet = a.createGain(); wet.gain.value = .35; conv.connect(wet); wet.connect(comp);
  SND.bus = bus; SND.wet = conv; return bus;
}
function loadSfx(){
  const a = actx(); if (!a || SND.loading) return SND.loading;
  sndBus(a);
  SND.loading = Promise.all(SFX_FILES.map(n => fetch('audio/sfx/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no))).then(buf => { SND.buf[n] = buf; }).catch(() => {})));
  return SND.loading;
}
// phát 1 lớp: tên (hoặc mảng tên để chọn ngẫu nhiên), âm lượng, trễ (giây), tốc độ, tiếng vang
function play(name, { vol = 1, delay = 0, rate = 1, rev = 0, jitter = .06 } = {}){
  const a = actx(); if (!a) return false;
  const n = Array.isArray(name) ? name[Math.floor(Math.random() * name.length)] : name, buf = SND.buf[n]; if (!buf) return false;
  const s = a.createBufferSource(), g = a.createGain(), bus = sndBus(a);
  s.buffer = buf; s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * jitter); g.gain.value = vol;
  s.connect(g); g.connect(bus); if (rev){ const r = a.createGain(); r.gain.value = rev; g.connect(r); r.connect(SND.wet); }
  s.start(a.currentTime + delay); return true;
}
const PUNCH = ['punch1', 'punch2', 'punch3'], HEAVY = ['heavy1', 'heavy2', 'heavy3'], SWISH = ['swish1', 'swish2', 'swish3'], SLASH = ['slash1', 'slash2'], LASER = ['laser1', 'laser2'], BOOM = ['boom1', 'boom2'];
function realSfx(kind){
  if (!SND.buf.punch1) return false; // chưa tải xong → dùng âm thanh tự tạo
  switch (kind){
    case 'punch': play(PUNCH, { vol: 1 }); play('body', { vol: .55, rate: 1.1 }); return true;
    case 'kick': play(HEAVY, { vol: 1 }); play('body', { vol: .6, rate: .9 }); return true;
    case 'whoosh': play(SWISH, { vol: .55, rate: 1.15 }); return true;
    case 'hit': play(HEAVY, { vol: .9 }); return true;
    case 'crit': play(HEAVY, { vol: 1 }); play(BOOM, { vol: .45, rate: 1.3, rev: .25 }); return true;
    case 'zap': play(LASER, { vol: .75 }); return true;
    case 'laser': play('beam', { vol: .9, rate: .9, rev: .3 }); play(LASER, { vol: .6, rate: .7, delay: .05 }); return true;
    case 'slash': play(SLASH, { vol: .9, rev: .2 }); play('clang', { vol: .35, rate: 1.3 }); return true;
    case 'boom': play(BOOM, { vol: .9, rev: .5 }); play('bigboom', { vol: .9, rev: .4 }); return true;
    case 'hurt': play(HEAVY, { vol: 1, rate: .85 }); play('body', { vol: .8, rate: .8 }); duck(.4, .5); return true;
    case 'shield': play('field', { vol: .8, rate: 1.2 }); play('clang', { vol: .7, rev: .35 }); return true;
    case 'charge': play('field', { vol: .55, rate: 1.4 }); return true;
    case 'ki': play('j-ready', { vol: .7, jitter: 0 }); return true;
    case 'super': play('field', { vol: .7, rate: .75, rev: .4 }); play('beam', { vol: .4, rate: .6, delay: .5 }); duck(.35, 2.4); return false; // + tiếng nạp tự tạo
    case 'start': play('j-start', { vol: .8, jitter: 0 }); return true;
    case 'win': fadeMusic(); play('j-ko', { vol: .8, jitter: 0 }); play('j-win', { vol: .85, jitter: 0, delay: .7 }); return true;
    case 'lose': fadeMusic(); play('j-lose', { vol: .8, jitter: 0 }); return true;
  }
  return false;
}
/* nhạc nền trận đấu: <audio> lặp + GainNode (iPhone không cho chỉnh volume của <audio> trực tiếp) */
function startMusic(){
  stopMusic(); if (!soundOn()) return;
  const a = actx(); if (!a) return;
  const el = new Audio('audio/battle-music.mp3'); el.loop = true; el.preload = 'auto';
  try { const src = a.createMediaElementSource(el), g = a.createGain(); g.gain.value = .0001; src.connect(g); g.connect(a.destination);
    g.gain.exponentialRampToValueAtTime(SND.mBase, a.currentTime + 1.5); SND.mGain = g; } catch (e) { el.volume = .25; }
  SND.music = el; el.play().catch(() => {});
}
function duck(to = .4, secs = 1){ const a = actx(), g = SND.mGain; if (!a || !g) return; const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(SND.mBase * to, t + .08); g.gain.linearRampToValueAtTime(SND.mBase, t + secs); }
function fadeMusic(){ const a = actx(), g = SND.mGain; if (a && g){ const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(.0001, t + .6); } setTimeout(stopMusic, 700); }
function stopMusic(){ if (SND.music){ try { SND.music.pause(); } catch (e) {} SND.music.src = ''; SND.music = null; } SND.mGain = null; }

/* ---------- Câu hỏi: lấy từ bài học (Revenge) hoặc từ BOSSES ---------- */
function questionsOf(L){
  const out = [];
  L.ex.forEach(e => { let c = 0; itemsOfEx(e).forEach(it => {
    const ts = toks(it.t);
    ts.forEach((tok, ti) => {
      const label = e.type === 'text' ? String(++c) : it.n + (ts.length > 1 ? 'abcdefgh'[ti] : '');
      out.push({ k: e.id + '-' + label, e, it, ti, tok, label, h: Array.isArray(it.h) ? it.h[ti] : it.h, L });
    });
  }); });
  return out;
}
// Câu sai lần 1 của các bài đã xong, chưa bị "hạ gục". ULTIMATE = vẫn sai ở lần 2.
function revengePool(){
  const st = batState(), pool = [];
  Object.keys(LESSONS).map(Number).filter(w => w <= OPEN_WEEK).forEach(w => lessonsOf(w).forEach((L, i) => {
    const s = lsGet(storeKey(w, i + 1)) || {};
    if (s.phase !== 'done' || !s.r1) return;
    questionsOf(L).forEach(q => {
      const r1 = s.r1.items[q.k]; if (!r1 || r1.ok) return;
      const id = `w${w}-${i + 1}:${q.k}`; if (st.beaten[id]) return;
      if (q.e.type === 'speak') return;
      pool.push(Object.assign(q, { id, w, ult: !!(s.r2 && s.r2.items[q.k] && !s.r2.items[q.k].ok) }));
    });
  }));
  return pool;
}
const PART_HOW = {
  1: 'Use of English Part 1 · Choose the word that best fits the gap.',
  2: 'Use of English Part 2 · Choose the word that best fits the gap.',
  3: 'Use of English Part 3 · Choose the right form of the word in CAPITALS.',
  4: 'Use of English Part 4 · Choose the phrase that means the same as the first sentence.',
};
function bossQuestions(B){
  return B.qs.map((x, i) => ({ k: B.id + '-' + (i + 1), id: B.id + '-' + (i + 1), label: String(i + 1), ti: 0, tok: toks(x.t)[0], h: x.h, ult: !!x.ult, d: x.d,
    part: x.p, base: x.base, first: x.first, key: x.key, it: { t: x.t }, e: { type: 'list', how: PART_HOW[x.p], trans: x.p === 4 } }));
}
const bossOpen = B => OPEN_WEEK >= B.after || (PREVIEW && QP.get('boss') === B.id);

/* ---------- Hiển thị 1 câu trong trận ---------- */
function battleSentence(q){
  if (q.it.vi) return `<div class="tvi">${esc(q.it.vi)}</div>${q.it.ph ? `<div class="tph">💬 ${q.it.ph}</div>` : ''}<span class="bblank">_______</span>`;
  let i = -1;
  let s = String(q.it.t).replace(TOK, m0 => {
    i++; const tk = parseTok([...m0.matchAll(TOK)][0]);
    if (i === q.ti) return '\u0001';
    return tk.kind === 'ch' ? unv(tk.opts[tk.correct[0]]) : tk.kind === 'gap' ? tk.alts[0] : tk.sg;
  });
  s = plain(s);
  if (q.e.type === 'text'){
    const ss = s.split(/(?<=[.!?:’])\s+/), j = ss.findIndex(x => x.includes('\u0001'));
    if (j >= 0) s = (j > 0 && ss[j].trim().startsWith('\u0001') ? ss[j - 1] + ' ' : '') + ss[j];
  }
  const only = s.replace('\u0001', '').trim() === '';
  let html = only ? '' : esc(s).replace('\u0001', '<span class="bblank">_______</span>');
  // đoạn văn chỉ có duy nhất chỗ trống (VD T4_RP2 Gap 3 '[[A]]'): lấy câu cuối đoạn trước + câu đầu đoạn sau làm ngữ cảnh
  if (only && q.e.paras){
    const pi = q.e.paras.findIndex(p => p.t === q.it.t);
    const cleanP = p => plain(unv(String(p.t || '').replace(TOK, '…'))).trim();
    const prevS = pi > 0 ? cleanP(q.e.paras[pi - 1]).split(/(?<=[.!?:’])\s+/).slice(-2).join(' ') : '';
    const nextS = pi >= 0 && pi + 1 < q.e.paras.length ? cleanP(q.e.paras[pi + 1]).split(/(?<=[.!?:’])\s+/)[0] : '';
    html = `${prevS ? esc(prevS) + ' ' : ''}<span class="bblank">_______</span>${nextS ? ' ' + esc(nextS) : ''}`;
  }
  if (q.it.v && !/[\u00C0-\u1EF9]/.test(q.it.v)) html += ` <em class="bv">(${esc(plain(q.it.v))})</em>`;
  if (q.base) html += ` <b class="bbase">${esc(q.base)}</b>`;
  if (q.first) html = `<div class="bfirst">${esc(q.first)}</div><div class="bkey">${esc(q.key)}</div>` + html;
  return html;
}
/* ---------- Tạo 4 đáp án nhấn chọn cho mọi câu trong trận (không mở bàn phím che hình) ---------- */
const BT_CONFUSE = [
  ['am', 'is', 'are', 'was', 'were'], ['do', 'does', 'did', 'done'], ['have', 'has', 'had', 'having'],
  ['some', 'any', 'much', 'many', 'a lot of', 'a few', 'a little'],
  ['in', 'on', 'at', 'to', 'by', 'with', 'for', 'from'], ['since', 'for', 'during', 'ago', 'until'],
  ['used', 'would', 'use', 'using'], ['who', 'which', 'that', 'whose', 'where'],
  ['a', 'an', 'the', 'some'], ['can', 'could', 'will', 'would', 'should', 'must'],
  ['too', 'enough', 'so', 'such', 'very'], ['more', 'most', 'less', 'least'],
  ['already', 'yet', 'just', 'still', 'ever', 'never'], ['both', 'either', 'neither', 'all', 'none']
];
function btCase(tpl, s){
  if (!tpl || !s) return s;
  return /^[A-Z]/.test(tpl) && !/^[A-Z]/.test(s) ? s[0].toUpperCase() + s.slice(1) : s;
}
function btVerbForms(raw){
  const s = plain(raw).trim(), lo = s.toLowerCase(), out = [];
  const add = x => { if (x && x.toLowerCase() !== lo) out.push(btCase(s, x)); };
  // 1. Nhóm từ dễ nhầm (trợ động từ, giới từ, lượng từ...)
  for (const grp of BT_CONFUSE){
    if (grp.includes(lo)) grp.forEach(w => add(w));
  }
  // 2. to + V ↔ V-ing ↔ V ↔ V-ed
  const mTo = /^to\s+([a-z]{2,})$/i.exec(lo);
  if (mTo){
    const v = mTo[1], ing = v.endsWith('e') && !v.endsWith('ee') ? v.slice(0, -1) + 'ing' : v + 'ing';
    add(ing); add(v); add(v.endsWith('e') ? v + 'd' : v + 'ed');
  }
  const mIng = /^([a-z]{3,})ing$/i.exec(lo);
  if (mIng){
    const stem = mIng[1];
    add('to ' + stem); add(stem); add(stem + 'ed'); add('to ' + stem + 'e');
  }
  // 3. Đổi trợ động từ trong cụm động từ / phủ định / câu hỏi (’re having, doesn’t know, does the bank open…)
  const swaps = [
    [/^(’s|'s|is)\s+/i, ['are ', 'was ', '’re ', 'were ']],
    [/^(’re|'re|are)\s+/i, ['is ', 'were ', '’s ', 'was ']],
    [/^(’m|'m|am)\s+/i, ['is ', 'was ', 'are ', 'were ']],
    [/^(was)\s+/i, ['were ', 'is ', 'are ', 'had ']],
    [/^(were)\s+/i, ['was ', 'are ', 'is ', 'had ']],
    [/^(doesn’t|doesn't|does not)\s+/i, ['don’t ', 'didn’t ', 'isn’t ', 'hasn’t ']],
    [/^(don’t|don't|do not)\s+/i, ['doesn’t ', 'didn’t ', 'aren’t ', 'haven’t ']],
    [/^(didn’t|didn't|did not)\s+/i, ['don’t ', 'doesn’t ', 'wasn’t ', 'haven’t ']],
    [/^(hasn’t|hasn't|has not)\s+/i, ['haven’t ', 'doesn’t ', 'isn’t ', 'hadn’t ']],
    [/^(haven’t|haven't|have not)\s+/i, ['hasn’t ', 'don’t ', 'aren’t ', 'hadn’t ']],
    [/^(isn’t|isn't|is not)\s+/i, ['aren’t ', 'doesn’t ', 'wasn’t ', 'hasn’t ']],
    [/^(aren’t|aren't|are not)\s+/i, ['isn’t ', 'don’t ', 'weren’t ', 'haven’t ']],
    [/^(does)\s+/i, ['do ', 'did ', 'is ', 'has ']],
    [/^(do)\s+/i, ['does ', 'did ', 'are ', 'have ']],
    [/^(did)\s+/i, ['do ', 'does ', 'were ', 'had ']],
    [/^(would)\s+/i, ['will ', 'used to ', 'was ', 'could ']],
    [/^(used to)\s+/i, ['would ', 'am used to ', 'use to ', 'was ']]
  ];
  for (const [re, reps] of swaps){
    if (re.test(s)){
      // nếu là be + V-ing → ưu tiên thêm bẫy hiện tại đơn trước (have / gets)
      const mProg = /^(?:’s|'s|is|’re|'re|are|’m|'m|am|was|were)\s+([a-z]{2,})ing\b(.*)/i.exec(s);
      if (mProg){ const st = mProg[1], base = /(?:hav|mak|tak|com|giv|liv|us|writ|driv|rid|lik|lov)$/.test(st) ? st + 'e' : st; const s3 = base === 'have' ? 'has' : /(?:ch|sh|s|x|z|o)$/.test(base) ? base + 'es' : base + 's'; add(base + mProg[2]); add(s3 + mProg[2]); }
      reps.forEach(r => add(s.replace(re, r)));
      break;
    }
  }
  // 4. Động từ đơn (likes, visit, watches, played…)
  if (/^[a-z]{2,}$/.test(lo) && out.length < 3){
    if (lo.endsWith('ies')){ const b = lo.slice(0, -3) + 'y'; add(b); add(b + 'ing'); add(lo.slice(0, -3) + 'ied'); }
    else if (/(?:ch|sh|ss|x|z|o)es$/.test(lo)){ const b = lo.slice(0, -2); add(b); add(b + 'ing'); add(b + 'ed'); }
    else if (lo.endsWith('s') && !lo.endsWith('ss') && lo.length > 3){ const b = lo.slice(0, -1); add(b); add(b.endsWith('e') ? b.slice(0, -1) + 'ing' : b + 'ing'); add(b.endsWith('e') ? b + 'd' : b + 'ed'); }
    else if (lo.endsWith('ed') && lo.length > 4){ const b = lo.slice(0, -2); add(b); add(b + 's'); add(b + 'ing'); }
    else { add(lo + 's'); add(lo.endsWith('e') ? lo.slice(0, -1) + 'ing' : lo + 'ing'); add(lo.endsWith('e') ? lo + 'd' : lo + 'ed'); add('to ' + lo); }
  }
  return out;
}
function btPeersOfEx(e){
  if (!e || typeof itemsOfEx !== 'function') return [];
  const res = [];
  try {
    itemsOfEx(e).forEach(it => toks(it.t).forEach(tk => {
      if (tk.kind === 'gap' && tk.alts[0]) res.push(plain(tk.alts[0]));
      else if (tk.kind === 'noun') res.push(tokText(tk));
    }));
  } catch (err) {}
  return res;
}
function battleAnswers(q, pool){
  const t = q.tok, e = q.e;
  if (t.kind === 'ch') return { type: 'opt', need: t.need || 1, opts: shuffle(t.opts.map((o, i) => ({ label: plain(unv(o)), ok: t.correct.includes(i) }))) };
  if (typeof chipsOf === 'function' && (e.drag && e.box || e.sents)){
    const chips = chipsOf(e), right = t.alts[0];
    const pick = shuffle(chips.filter(c => c.w === right).concat(shuffle(chips.filter(c => c.w !== right)).slice(0, 3)));
    return { type: 'opt', opts: pick.map(c => ({ label: e.sents ? c.w + '. ' + plain(c.s) : c.w, ok: c.w === right })) };
  }
  const right = t.kind === 'noun' ? tokText(t) : plain(t.alts[0]);
  const banned = new Set((t.kind === 'noun' ? [right, t.sg, t.cnt === 1 ? 'a ' + t.sg : '', t.cnt === 1 ? 'an ' + t.sg : '', t.cnt > 1 ? t.cnt + ' ' + t.pl : ''] : t.alts).filter(Boolean).map(x => nrm(plain(x))));
  const cands = [], seen = new Set([nrm(right)]);
  const push = v => {
    const s = plain(String(v || '')).trim();
    if (!s) return;
    const k = nrm(s);
    if (!k || banned.has(k) || seen.has(k)) return;
    seen.add(k); cands.push(s);
  };
  // 1. Đáp án nhiễu viết tay (nếu có q.d)
  if (Array.isArray(q.d)) q.d.forEach(push);
  // 2. Từ vựng (PET Vocab): lấy các từ cùng tuần / tuần lân cận
  if (q.vocab && typeof VOCAB_LESSONS !== 'undefined'){
    const same = VOCAB_LESSONS[q.w] ? VOCAB_LESSONS[q.w].cards.map(c => (toks(c.c)[0] || {}).alts && toks(c.c)[0].alts[0]).filter(Boolean) : [];
    shuffle(same).forEach(push);
    if (cands.length < 3){
      const allV = []; Object.values(VOCAB_LESSONS).forEach(V => V.cards.forEach(c => { const tk = toks(c.c)[0]; if (tk && tk.alts && tk.alts[0]) allV.push(tk.alts[0]); }));
      shuffle(allV).forEach(push);
    }
  }
  // 3. Danh từ đếm được / không đếm được (N:sg/pl=cnt)
  if (t.kind === 'noun'){
    const sg = t.sg, pl = t.pl || (sg + 's'), c = t.cnt;
    if (c > 1){ push(c + ' ' + sg); push((c + 1) + ' ' + pl); push(c === 2 ? 'a ' + sg : (c - 1) + ' ' + pl); push('some ' + sg); }
    else if (c === 1){ push('some ' + sg); push('2 ' + pl); push((/^[aeiou]/i.test(sg) ? 'a ' : 'an ') + sg); push(pl); }
    else { push(pl); push('a ' + sg); push('some ' + pl); push('2 ' + pl); }
  }
  // 4. Tạo từ loại (Part 3 có base)
  if (q.base && cands.length < 3){
    const b = q.base.toLowerCase(), st = b.endsWith('e') ? b.slice(0, -1) : b;
    [b + 'ed', st + 'ing', b + 'ly', b + 'ful', b + 'less', b + 'ness', b + 's'].forEach(push);
  }
  // 5. Các biến thể ngữ pháp / thì / trợ động từ
  if (cands.length < 3) btVerbForms(right).forEach(push);
  // 6. Các đáp án khác trong cùng bài tập (cực hợp cho điền từ / hộp từ / cụm từ)
  if (cands.length < 3) shuffle(btPeersOfEx(e)).forEach(push);
  // 7. Dự phòng từ các câu khác trong cùng trận đấu
  if (cands.length < 3 && Array.isArray(pool)){
    shuffle(pool.map(x => correctOf(x))).forEach(push);
  }
  const distractors = cands.slice(0, 3);
  return { type: 'opt', opts: shuffle([{ label: right, ok: true }].concat(distractors.map(label => ({ label, ok: false })))) };
}
// hướng dẫn ngắn trong trận (không lặp lại cả đoạn đề thi ở mỗi câu)
const battleHow = q => q.e.sents ? 'Choose the sentence that fits the gap.' : q.e.type === 'text' && q.tok.kind === 'ch' ? 'Choose the word that best fits the gap.' : plain(q.e.how || '');
const correctOf = q => q.tok.kind === 'ch' ? q.tok.correct.map(i => plain(unv(q.tok.opts[i]))).join(' + ') : q.tok.kind === 'noun' ? tokText(q.tok) : q.tok.alts[0];

/* ---------- Khung hình nhân vật (tools/chatgpt/frames.mjs): [rộng, cao] tính theo % chiều cao tư thế đứng thủ ---------- */
const FIGHTER_FRAMES = {"p-idle":[78.2,101.3],"p-punch":[109.8,97.6],"p-kick":[105.8,112.2],"p-cast":[110.2,99.1],"p-hurt":[90.2,100.7],"p-win":[64.6,111.8],"b1-idle":[111.8,101.1],"b1-atk":[115.8,94.5],"b1-hurt":[105.5,102.9],"b1-ko":[112,100],"e1-idle":[84.3,101.1],"e2-idle":[83.3,101],"e3-idle":[96.3,101.2],"e1-atk":[128,91.5],"e2-atk":[93.9,91.1],"e3-atk":[127.9,91.5],"e1-hurt":[126,118.6],"e2-hurt":[92.7,86.1],"e3-hurt":[126.2,117.3]};
const hasFrames = p => !!(p && FIGHTER_FRAMES[p + '-idle']);
const FXIMG = {};
function loadFx(){ ['orb', 'fire', 'hit', 'slash', 'ring', 'dust'].forEach(n => { if (!FXIMG[n]){ const im = new Image(); im.src = 'img/fx/fx-' + n + '.webp'; FXIMG[n] = im; } }); }

/* ---------- Lớp hiệu ứng canvas 3D (tối ưu 60fps: không dùng shadowBlur nặng GPU, cache hạt sáng sẵn) ---------- */
const FX = {
  cv: null, ctx: null, w: 0, h: 0, list: [], amb: [], raf: 0, last: 0, frozen: 0, low: false, alive: false, t: 0, glows: {},
  glow(col){
    if (this.glows[col]) return this.glows[col];
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, '#fff'); g.addColorStop(.35, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    return (this.glows[col] = c);
  },
  init(cv){
    this.stop();
    this.cv = cv; this.ctx = cv.getContext('2d', { alpha: true }); this.list = []; this.amb = []; this.alive = true; this.t = 0;
    this.low = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.resize();
    const n = this.low ? 8 : 16;
    for (let i = 0; i < n; i++){
      const z = .35 + Math.random() * 1.35; // z nhỏ = nền xa, z lớn = tiền cảnh gần ống kính (bokeh 3D)
      this.amb.push({ x: Math.random() * (this.w || 600), y: Math.random() * (this.h || 320), z,
        vx: (Math.random() - .5) * .45 * z, vy: -(.18 + Math.random() * .55) * z,
        r: (1.6 + Math.random() * 2.5) * z, ph: Math.random() * 6.28,
        c: ['#22e3ff', '#ff2e88', '#ffc83d', '#a855f7', '#e0f7ff'][i % 5] });
    }
    this.raf = requestAnimationFrame(t => this.tick(t));
  },
  stop(){ this.alive = false; if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; this.last = 0; this.list = []; this.amb = []; this.cv = null; },
  resize(){
    if (!this.cv) return;
    const r = this.cv.getBoundingClientRect(), d = Math.min(1.5, window.devicePixelRatio || 1);
    this.w = this.cv.offsetWidth || r.width || 600; this.h = this.cv.offsetHeight || r.height || 300;
    this.cv.width = Math.floor(this.w * d); this.cv.height = Math.floor(this.h * d);
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
  },
  add(o){
    if (!this.cv || this.list.length > (this.low ? 80 : 220)) return;
    o.t = 0; this.list.push(o);
    if (!this.raf && this.alive) this.raf = requestAnimationFrame(t => this.tick(t));
  },
  tick(ts){
    if (!this.alive || !this.cv || !document.body.contains(this.cv)){ this.raf = 0; return; }
    const dt = Math.min(48, this.last ? ts - this.last : 16), c = this.ctx; this.last = ts;
    c.clearRect(0, 0, this.w, this.h);
    const run = performance.now() > this.frozen, s = run ? dt / 16 : 0;
    if (run) this.t += dt * .001;
    // bụi sáng & đom đóm chiều sâu 3D (dùng ảnh phát sáng cache sẵn → cực nhẹ 60fps)
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.amb.length; i++){
      const p = this.amb[i];
      if (run){ p.x += (p.vx + Math.sin(this.t * 1.3 + p.ph) * .22 * p.z) * s; p.y += p.vy * s; }
      if (p.y < -20){ p.y = this.h + 14; p.x = Math.random() * this.w; }
      if (p.x < -20) p.x = this.w + 14; else if (p.x > this.w + 20) p.x = -14;
      const tw = .25 + .75 * Math.pow(.5 + .5 * Math.sin(this.t * (2.2 + p.z) + p.ph), 2);
      const rad = p.r * (p.z > 1.25 ? 2.5 : 1.7);
      c.globalAlpha = (p.z > 1.25 ? .42 : .55) * tw;
      c.drawImage(this.glow(p.c), p.x - rad, p.y - rad, rad * 2, rad * 2);
    }
    c.restore();
    this.list = this.list.filter(o => { if (run) o.t += dt; const k = o.t / o.life; if (k >= 1) return false; this.draw(c, o, k, s); return true; });
    this.raf = requestAnimationFrame(t => this.tick(t));
  },
  draw(c, o, k, s){
    c.save(); c.globalCompositeOperation = o.add === false ? 'source-over' : 'lighter';
    const floorY = this.h * .91;
    if (o.type === 'spark'){
      o.x += o.vx * s; o.y += o.vy * s; o.vy += (o.g || .28) * s; o.vx *= .975;
      if (o.bounce && o.y > floorY){ o.y = floorY; o.vy = -Math.abs(o.vy) * .45; o.vx *= .78; }
      const a = 1 - k, w = (o.w || 2.5) * (1 - k * .4), tx = o.x - o.vx * (o.len || 3.4), ty = o.y - o.vy * (o.len || 3.4);
      c.lineCap = 'round';
      c.strokeStyle = o.color; c.globalAlpha = a * .42; c.lineWidth = w * 2.6;
      c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(tx, ty); c.stroke();
      c.globalAlpha = a; c.lineWidth = w;
      c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(tx, ty); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, w * .45);
      c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x - o.vx * 1.1, o.y - o.vy * 1.1); c.stroke();
    } else if (o.type === 'ember'){
      o.x += o.vx * s; o.y += o.vy * s; o.vy += (o.g || -.05) * s;
      const r = o.r * (1 - k * .65);
      c.globalAlpha = 1 - k; c.drawImage(this.glow(o.color), o.x - r, o.y - r, r * 2, r * 2);
    } else if (o.type === 'smoke'){
      o.x += o.vx * s; o.y += o.vy * s; o.vx *= .96; const r = o.r0 + (o.r1 - o.r0) * Math.pow(k, .7);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = (o.a || .38) * (1 - k);
      c.fillStyle = o.color || 'rgba(130,140,175,.55)'; c.beginPath(); c.arc(o.x, o.y, r, 0, 6.28); c.fill();
    } else if (o.type === 'ring'){
      const e = 1 - Math.pow(1 - k, 3), r = o.r0 + (o.r1 - o.r0) * e, a = 1 - k, lw = (o.w || 11) * a + 1.5;
      c.translate(o.x, o.y); if (o.tilt) c.rotate(o.tilt);
      c.strokeStyle = o.color; c.globalAlpha = a * .32; c.lineWidth = lw * 2.4;
      c.beginPath(); c.ellipse(0, 0, r, r * (o.flat || 1), 0, 0, 7); c.stroke();
      c.globalAlpha = a; c.lineWidth = lw;
      c.beginPath(); c.ellipse(0, 0, r, r * (o.flat || 1), 0, 0, 7); c.stroke();
      c.strokeStyle = '#fff'; c.globalAlpha = a * .8; c.lineWidth = Math.max(1, lw * .3);
      c.beginPath(); c.ellipse(0, 0, r * .97, r * (o.flat || 1) * .97, 0, 0, 7); c.stroke();
    } else if (o.type === 'slash3d'){
      // vết chém / quỹ đạo lực 3D hình lưỡi liềm cong mượt có viền phát sáng + lõi trắng rực (0 shadowBlur)
      const e = 1 - Math.pow(1 - Math.min(1, k * 1.45), 3), a = k < .25 ? 1 : Math.max(0, 1 - (k - .25) / .75);
      const R = o.r || 95, span = (o.span || 2.1) * e, th = (o.w || 22) * (1 - k * .55);
      c.translate(o.x, o.y); c.rotate(o.rot || 0); c.scale(o.sx || 1, o.sy || .58);
      const a0 = -span / 2, a1 = span / 2;
      const drawArc = (col, width, al) => {
        c.globalAlpha = al; c.fillStyle = col; c.beginPath();
        const seg = 14;
        for (let i = 0; i <= seg; i++){ const t = i / seg, ang = a0 + (a1 - a0) * t, w = Math.sin(Math.PI * t) * width; c.lineTo(Math.cos(ang) * (R + w * .55), Math.sin(ang) * (R + w * .55)); }
        for (let i = seg; i >= 0; i--){ const t = i / seg, ang = a0 + (a1 - a0) * t, w = Math.sin(Math.PI * t) * width; c.lineTo(Math.cos(ang) * (R - w * .45), Math.sin(ang) * (R - w * .45)); }
        c.closePath(); c.fill();
      };
      drawArc(o.color, th * 1.85, a * .32); drawArc(o.color, th, a); drawArc('#ffffff', th * .44, a);
    } else if (o.type === 'bolt'){
      // tia sét gãy khúc phân nhánh chân thực (2 lớp sáng, 0 shadowBlur)
      if (!o.pts || (s && Math.random() < .35)){
        const seg = o.seg || 8, pts = [{ x: o.x1, y: o.y1 }];
        const dx = o.x2 - o.x1, dy = o.y2 - o.y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, jit = o.jit || Math.min(34, len * .16);
        for (let i = 1; i < seg; i++){
          const t = i / seg, off = (Math.random() - .5) * 2 * jit * Math.sin(Math.PI * t);
          pts.push({ x: o.x1 + dx * t + nx * off, y: o.y1 + dy * t + ny * off });
        }
        pts.push({ x: o.x2, y: o.y2 }); o.pts = pts;
      }
      const a = 1 - k;
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.globalAlpha = a * .32; c.strokeStyle = o.color; c.lineWidth = (o.w || 4) * 3.8;
      c.beginPath(); o.pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
      c.globalAlpha = a * .85; c.lineWidth = (o.w || 4) * 1.6;
      c.beginPath(); o.pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
      c.globalAlpha = a; c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1.2, (o.w || 4) * .6);
      c.beginPath(); o.pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
    } else if (o.type === 'debris'){
      // mảnh vỡ đá / tinh thể 3D xoay & nảy thật trên mặt sàn
      o.x += o.vx * s; o.y += o.vy * s; o.vy += .42 * s; o.rot += o.vr * s;
      if (o.y > floorY){ o.y = floorY; o.vy = -Math.abs(o.vy) * .48; o.vx *= .72; o.vr *= .8; }
      const sc = Math.max(.2, 1 - k * .35), sz = o.sz * sc;
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.min(1, (1 - k) * 2.2);
      c.translate(o.x, o.y); c.rotate(o.rot);
      c.fillStyle = '#1b2038'; c.beginPath(); c.moveTo(-sz, -sz * .5); c.lineTo(sz * .8, -sz * .7); c.lineTo(sz, sz * .6); c.lineTo(-sz * .6, sz * .8); c.closePath(); c.fill();
      c.fillStyle = o.color; c.globalAlpha *= .9; c.beginPath(); c.moveTo(-sz, -sz * .5); c.lineTo(sz * .8, -sz * .7); c.lineTo(0, 0); c.closePath(); c.fill();
    } else if (o.type === 'flare'){
      // lóe sáng chữ thập anamorphic tại điểm va chạm
      const p = k < .2 ? k / .2 : 1 - (k - .2) / .8, L = (o.L || 180) * (.55 + p * .65), w = (o.w || 18) * p;
      c.translate(o.x, o.y); c.globalAlpha = p;
      const g1 = c.createLinearGradient(-L, 0, L, 0);
      g1.addColorStop(0, 'rgba(0,0,0,0)'); g1.addColorStop(.45, o.color); g1.addColorStop(.5, '#fff'); g1.addColorStop(.55, o.color); g1.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g1; c.fillRect(-L, -w * .5, L * 2, w);
      const g2 = c.createLinearGradient(0, -L * .55, 0, L * .55);
      g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(.5, '#fff'); g2.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g2; c.fillRect(-w * .35, -L * .55, w * .7, L * 1.1);
      const gr = L * .34; c.drawImage(this.glow(o.color), -gr, -gr, gr * 2, gr * 2);
    } else if (o.type === 'orb3d'){
      // quả cầu năng lượng 3D có 2 vòng quỹ đạo xoay + ánh phản xạ trượt trên mặt sàn
      const x = o.x1 + (o.x2 - o.x1) * k, y = o.y1 + (o.y2 - o.y1) * k, r = (o.r || 28) * (.85 + .22 * Math.sin(k * 20));
      c.save(); c.globalAlpha = .48; c.translate(x, floorY); c.scale(1, .28);
      c.drawImage(this.glow(o.color), -r * 2.5, -r * 2.5, r * 5, r * 5); c.restore();
      const ang = Math.atan2(o.y2 - o.y1, o.x2 - o.x1);
      c.save(); c.translate(x, y); c.rotate(ang);
      const tg = c.createLinearGradient(-r * 3.8, 0, 0, 0);
      tg.addColorStop(0, 'rgba(0,0,0,0)'); tg.addColorStop(.7, o.color); tg.addColorStop(1, '#fff');
      c.fillStyle = tg; c.globalAlpha = .82; c.beginPath(); c.moveTo(-r * 3.8, 0); c.lineTo(0, -r * .75); c.lineTo(0, r * .75); c.closePath(); c.fill();
      c.restore();
      c.drawImage(this.glow(o.color), x - r * 1.65, y - r * 1.65, r * 3.3, r * 3.3);
      for (let j = 0; j < 2; j++){
        c.save(); c.translate(x, y); c.rotate((j ? -1 : 1) * (o.t * .014) + j * 1.1);
        c.strokeStyle = o.color; c.globalAlpha = .4; c.lineWidth = 6;
        c.beginPath(); c.ellipse(0, 0, r * 1.35, r * .46, 0, 0, 7); c.stroke();
        c.strokeStyle = j ? '#fff' : o.color; c.globalAlpha = 1; c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(0, 0, r * 1.35, r * .46, 0, 0, 7); c.stroke(); c.restore();
      }
    } else if (o.type === 'helixBeam'){
      // đại bác năng lượng 3D xoắn ốc kép + ánh sáng rọi mặt sàn + quả cầu va chạm (0 shadowBlur → 60fps!)
      const p = Math.sin(Math.PI * Math.min(1, k * 1.12)), w = o.w * p * (.92 + Math.random() * .16);
      const ang = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), len = Math.hypot(o.x2 - o.x1, o.y2 - o.y1);
      const midX = (o.x1 + o.x2) / 2;
      c.save(); c.globalAlpha = p * .45; c.translate(midX, floorY); c.scale(1, .16);
      c.drawImage(this.glow(o.color), -len * .58, -len * .58, len * 1.16, len * 1.16); c.restore();
      c.translate(o.x1, o.y1); c.rotate(ang);
      const g = c.createLinearGradient(0, -w * 1.8, 0, w * 1.8);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.2, '#ff2e88'); g.addColorStop(.38, o.color); g.addColorStop(.5, '#ffffff'); g.addColorStop(.62, o.color); g.addColorStop(.8, '#ff2e88'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, -w * 1.8, len, w * 3.6);
      const ph = o.t * .026;
      for (let h = 0; h < 2; h++){
        c.beginPath();
        for (let x = 0; x <= len; x += 10){
          const y = Math.sin(x * .042 - ph + h * Math.PI) * w * 1.32;
          if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.strokeStyle = h ? '#7ef9ff' : '#fff7b2'; c.lineWidth = Math.max(2.2, w * .22); c.globalAlpha = p * .92; c.stroke();
      }
      [0, len].forEach((px, idx) => {
        const rr = w * (idx ? 2.4 : 1.5); c.drawImage(this.glow(o.color), px - rr, -rr, rr * 2, rr * 2);
      });
    } else if (o.type === 'hexShield'){
      // khiên lục giác 3D cong hình vòm (0 shadowBlur)
      const a = k < .15 ? k / .15 : Math.max(0, 1 - (k - .15) / .85), R = o.r || 90;
      c.translate(o.x, o.y); c.globalAlpha = a;
      const dg = c.createRadialGradient(R * .25, 0, R * .1, 0, 0, R * 1.1);
      dg.addColorStop(0, 'rgba(255,255,255,.55)'); dg.addColorStop(.45, 'rgba(34,227,255,.32)'); dg.addColorStop(.85, 'rgba(34,227,255,.65)'); dg.addColorStop(1, 'rgba(34,227,255,0)');
      c.fillStyle = dg; c.beginPath(); c.ellipse(0, 0, R * .62, R, 0, -Math.PI * .55, Math.PI * .55); c.fill();
      c.strokeStyle = '#9ff3ff'; c.lineWidth = 1.6;
      const hr = 16;
      for (let row = -3; row <= 3; row++){
        for (let col = -1; col <= 2; col++){
          const hx = col * hr * 1.55 + (row % 2 ? hr * .77 : 0), hy = row * hr * 1.35;
          if (Math.hypot(hx / .62, hy) > R * .88) continue;
          const curve = 1 - Math.abs(hy) / (R * 1.35);
          c.beginPath();
          for (let v = 0; v < 6; v++){
            const ang = v * Math.PI / 3;
            const px = hx + Math.cos(ang) * hr * .72 * curve, py = hy + Math.sin(ang) * hr * .72;
            if (v === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.closePath(); c.stroke();
        }
      }
      c.strokeStyle = '#22e3ff'; c.globalAlpha = a * .45; c.lineWidth = 9; c.beginPath(); c.ellipse(0, 0, R * .62, R, 0, -Math.PI * .52, Math.PI * .52); c.stroke();
      c.strokeStyle = '#fff'; c.globalAlpha = a; c.lineWidth = 3.2; c.beginPath(); c.ellipse(0, 0, R * .62, R, 0, -Math.PI * .52, Math.PI * .52); c.stroke();
    } else if (o.type === 'vortex3d'){
      // vòng xoáy năng lượng 3D cuộn từ sàn bốc lên quanh nhân vật (0 shadowBlur)
      const a = Math.sin(Math.PI * k), R = o.r || 85, H = o.h || 190;
      c.translate(o.x, o.y); c.globalAlpha = a * .95;
      c.save(); c.strokeStyle = o.color; c.globalAlpha = a * .35; c.lineWidth = 9;
      c.beginPath(); c.ellipse(0, 0, R, R * .28, 0, 0, 7); c.stroke();
      c.globalAlpha = a * .95; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, R, R * .28, 0, 0, 7); c.stroke();
      c.setLineDash([10, 8]); c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, R * 1.28, R * .36, 0, o.t * .005, o.t * .005 + 6.28); c.stroke();
      c.restore();
      for (let s2 = 0; s2 < 4; s2++){
        c.beginPath();
        for (let i = 0; i <= 16; i++){
          const f = i / 16, ang = f * 7 + o.t * .014 + s2 * (Math.PI / 2);
          const rad = R * (1 - f * .45), px = Math.cos(ang) * rad, py = -f * H + Math.sin(ang) * rad * .22;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.strokeStyle = s2 % 2 ? '#fff6b2' : o.color; c.lineWidth = 3; c.stroke();
      }
    } else if (o.type === 'pillar'){
      const a = Math.sin(Math.PI * Math.min(1, k * 1.1)), w = (o.w || 110) * (.85 + .15 * Math.sin(o.t * .01));
      const g = c.createLinearGradient(o.x - w, 0, o.x + w, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.35, o.color); g.addColorStop(.5, '#fff'); g.addColorStop(.65, o.color); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = a * .55; c.fillStyle = g; c.fillRect(o.x - w, 0, w * 2, o.y);
    } else if (o.type === 'img'){
      const im = FXIMG[o.name]; if (im && im.complete && im.naturalWidth){
        o.x += (o.vx || 0) * s; o.y += (o.vy || 0) * s;
        const e = 1 - Math.pow(1 - k, 2), sc = o.s0 + (o.s1 - o.s0) * e, w = im.naturalWidth * sc, h = im.naturalHeight * sc;
        c.globalAlpha = o.fade === false ? 1 : Math.min(1, (1 - k) * (o.boost || 1.4));
        c.translate(o.x, o.y); c.rotate((o.rot || 0) + (o.spin || 0) * k); if (o.flip) c.scale(-1, 1);
        c.drawImage(im, -w / 2, -h / 2, w, h);
      }
    } else if (o.type === 'beam'){
      const p = Math.sin(Math.PI * Math.min(1, k * 1.15)), w = o.w * p * (.9 + Math.random() * .2);
      const ang = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), len = Math.hypot(o.x2 - o.x1, o.y2 - o.y1);
      c.translate(o.x1, o.y1); c.rotate(ang);
      const g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.3, o.color); g.addColorStop(.5, '#fff'); g.addColorStop(.7, o.color); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, -w, len, w * 2);
      c.drawImage(this.glow(o.color), len - w * 1.6, -w * 1.6, w * 3.2, w * 3.2);
    } else if (o.type === 'rays'){
      const n = o.n || 12, a = Math.sin(Math.PI * k);
      c.translate(o.x, o.y); c.rotate((o.spin || 1.2) * k);
      for (let i = 0; i < n; i++){
        c.rotate(Math.PI * 2 / n); const L = o.L * (.7 + .3 * Math.sin(i * 7 + o.t / 90));
        const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, o.color); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.globalAlpha = a * .75; c.fillStyle = g; c.beginPath(); c.moveTo(0, -4); c.lineTo(L, -o.wd); c.lineTo(L, o.wd); c.lineTo(0, 4); c.fill();
      }
    } else if (o.type === 'speed'){
      if (!o.lines) o.lines = Array.from({ length: o.n || 24 }, () => ({ a: Math.random() * 7, r: .35 + Math.random() * .4, l: .1 + Math.random() * .25 }));
      c.globalAlpha = (1 - k) * .75; c.strokeStyle = o.color || '#fff'; c.lineWidth = 2; const R = Math.hypot(this.w, this.h) / 2;
      o.lines.forEach(L => { const r1 = R * (L.r + k * .2), r2 = r1 + R * L.l; c.beginPath(); c.moveTo(o.x + Math.cos(L.a) * r1, o.y + Math.sin(L.a) * r1); c.lineTo(o.x + Math.cos(L.a) * r2, o.y + Math.sin(L.a) * r2); c.stroke(); });
    }
    c.restore();
  },
};
const rnd = (a, b) => a + Math.random() * (b - a);
function fxSparks(p, color, n = 16, spd = 9, dir = null, spread = Math.PI * 2, bounce = true){
  const cnt = FX.low ? Math.ceil(n * .35) : Math.ceil(n * .75);
  for (let i = 0; i < cnt; i++){ const a = dir === null ? Math.random() * 7 : dir + rnd(-spread / 2, spread / 2), v = rnd(spd * .4, spd);
    FX.add({ type: 'spark', x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color, life: rnd(300, 680), w: rnd(1.8, 3.6), len: rnd(2.2, 4.2), bounce }); }
}
function fxDebris(p, color, n = 10, spd = 8){
  const cnt = FX.low ? Math.ceil(n * .3) : Math.ceil(n * .75);
  for (let i = 0; i < cnt; i++){ const a = rnd(-Math.PI * .95, -Math.PI * .05), v = rnd(spd * .45, spd);
    FX.add({ type: 'debris', x: p.x + rnd(-16, 16), y: p.y + rnd(-12, 12), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, sz: rnd(4, 9), rot: rnd(0, 6), vr: rnd(-.28, .28), color, life: rnd(620, 1050) }); }
}
function fxBolts(a, b, color, n = 2, life = 320, w = 3.5){
  const cnt = FX.low ? 1 : n;
  for (let i = 0; i < cnt; i++) FX.add({ type: 'bolt', x1: a.x + rnd(-10, 10), y1: a.y + rnd(-10, 10), x2: b.x + rnd(-14, 14), y2: b.y + rnd(-14, 14), color, life: life + i * 50, w });
}
function fxEmbers(p, color, n = 10, up = true){ for (let i = 0; i < (FX.low ? 4 : Math.ceil(n * .75)); i++) FX.add({ type: 'ember', x: p.x + rnd(-34, 34), y: p.y + rnd(-22, 22), vx: rnd(-1.2, 1.2), vy: up ? rnd(-3.4, -.6) : rnd(-2.2, 2.2), r: rnd(6, 16), color, life: rnd(500, 1050) }); }
function fxSmoke(p, n = 5, big = 1){ for (let i = 0; i < (FX.low ? 2 : Math.ceil(n * .75)); i++) FX.add({ type: 'smoke', add: false, x: p.x + rnd(-26, 26) * big, y: p.y + rnd(-6, 6), vx: rnd(-1.8, 1.8) * big, vy: rnd(-1.2, -.2), r0: 12 * big, r1: rnd(40, 72) * big, life: rnd(650, 1150) }); }
const fxRing = (p, color, r1 = 120, life = 500, flat = 1, tilt = 0) => FX.add({ type: 'ring', x: p.x, y: p.y, r0: 8, r1, color, life, flat, tilt, w: 11 });
const fxFloorShock = (p, color, r1 = 145, life = 540) => FX.add({ type: 'ring', x: p.x, y: p.y, r0: 14, r1, color, life, flat: .28, w: 13 });
const fxFlare = (p, color, L = 190, life = 340) => FX.add({ type: 'flare', x: p.x, y: p.y, color, L, life, w: 18 });
const fxSlash3d = (p, color, rot = -.4, r = 95, life = 340, w = 24) => FX.add({ type: 'slash3d', x: p.x, y: p.y, color, rot, r, life, w });
const fxImg = (name, p, s0, s1, life, o = {}) => FX.add(Object.assign({ type: 'img', name, x: p.x, y: p.y, s0, s1, life }, o));
// toạ độ chuẩn trong hệ trục cục bộ của #btCam (không bao giờ lệch khi camera xoay 3D rotateX/Y/Z hay zoom)
function local(el, fx = .5, fy = .5){
  const f = (BT.P && el === BT.P.img) ? BT.P : (BT.E && el === BT.E.img) ? BT.E : null;
  if (f && f.el){
    return {
      x: f.el.offsetLeft + el.offsetLeft + (f.x || 0) + el.offsetWidth * fx,
      y: f.el.offsetTop + el.offsetTop + el.offsetHeight * fy
    };
  }
  const r = el.getBoundingClientRect(), cr = FX.cv.getBoundingClientRect(), sc = cr.width / (FX.w || 1);
  return { x: (r.left + r.width * fx - cr.left) / sc, y: (r.top + r.height * fy - cr.top) / sc };
}

/* ---------- Nhân vật 3D: đổi tư thế, lướt tới kèm dư ảnh, bật lùi 3D (dọn animation sạch sau mỗi đòn) ---------- */
class Fighter {
  constructor(el, prefix, legacy){ this.el = el; this.img = el.querySelector('img'); this.prefix = hasFrames(prefix) ? prefix : null; this.legacy = legacy; this.H = 200; this.x = 0; this.tm = 0; this.cur = 'idle'; this.isE = el.classList.contains('e'); }
  size(H){ this.H = H; this.pose(this.cur); }
  pose(name, ms){
    clearTimeout(this.tm); this.cur = name; this.el.dataset.pose = name;
    const key = this.prefix && (FIGHTER_FRAMES[this.prefix + '-' + name] ? this.prefix + '-' + name : this.prefix + '-idle');
    if (key){ const [w, h] = FIGHTER_FRAMES[key]; const src = 'img/fx/' + key + '.webp'; if (!this.img.src.endsWith(src)) this.img.src = src; this.img.style.width = (w / 100 * this.H) + 'px'; this.img.style.height = (h / 100 * this.H) + 'px'; }
    else { if (!this.img.src.endsWith(this.legacy)) this.img.src = this.legacy; this.img.style.height = this.H + 'px'; this.img.style.width = 'auto'; }
    if (ms) this.tm = setTimeout(() => this.pose('idle'), ms);
  }
  ghost(dx){
    if (FX.low || !this.el.parentNode) return;
    const g = document.createElement('div'); g.className = 'ftr-ghost' + (this.isE ? ' e' : '');
    g.style[this.isE ? 'right' : 'left'] = '5%';
    const im = document.createElement('img'); im.src = this.img.src; im.style.width = this.img.style.width; im.style.height = this.img.style.height;
    g.appendChild(im); this.el.parentNode.insertBefore(g, this.el);
    g.animate([{ transform: `translate3d(${dx}px,0,6px) skewX(${this.isE ? 8 : -8}deg)`, opacity: .45 }, { transform: `translate3d(${dx}px,0,-12px) scale(.96)`, opacity: 0 }], { duration: 230, easing: 'ease-out' }).onfinish = () => g.remove();
  }
  move(dx, ms = 170, ease = 'cubic-bezier(.2,.9,.25,1)', trail = false){
    const from = this.x; this.x = dx;
    if (trail){ [0, .45].forEach((f, i) => setTimeout(() => this.ghost(from + (dx - from) * f), i * Math.floor(ms / 3))); }
    const lean = dx === 0 ? 0 : (dx > from ? -7 : 7), ry = dx === 0 ? 0 : (dx > from ? -10 : 10), z = dx === 0 ? 0 : 22;
    if (this.mv) { this.mv.cancel(); this.mv = null; }
    const anim = this.el.animate([
      { transform: `translate3d(${from}px,0,0) rotateY(0deg) skewX(0deg)` },
      { transform: `translate3d(${dx}px,0,${z}px) rotateY(${ry}deg) skewX(${lean}deg)`, offset: .72 },
      { transform: `translate3d(${dx}px,0,${dx ? 12 : 0}px) rotateY(${dx ? ry * .5 : 0}deg) skewX(0deg)` }
    ], { duration: ms, easing: ease, fill: dx ? 'forwards' : 'none' });
    this.mv = anim;
    return anim.finished.then(() => { if (!dx && this.mv === anim){ this.el.style.transform = ''; this.mv = null; } }).catch(() => {});
  }
  knock(dx, big){
    const ry = dx > 0 ? 22 : -22, rz = dx > 0 ? 6 : -6;
    this.img.animate([
      { transform: 'translate3d(0,0,0) rotateY(0deg) rotateZ(0deg) scale(1)' },
      { transform: `translate3d(${dx}px,${big ? -10 : -5}px,${big ? -38 : -20}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(.93,1.06)`, offset: .22 },
      { transform: `translate3d(${dx * .35}px,0,-8px) rotateY(${ry * .3}deg) rotateZ(0deg) scale(1.02,.98)`, offset: .62 },
      { transform: 'translate3d(0,0,0) rotateY(0deg) rotateZ(0deg) scale(1)' }
    ], { duration: big ? 620 : 420, easing: 'ease-out' });
    this.img.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(2.6) saturate(0)', offset: .1 }, { filter: 'brightness(1)' }], { duration: 240 });
  }
}

/* ---------- Camera 3D (luôn huỷ animation cũ → không bao giờ tích tụ lag sau Ultimate), rung chấn, khựng hình ---------- */
function shake(el, px = 10, ms = 360){
  const r = Math.min(3.2, px * .13);
  el.animate([
    { transform: 'translate3d(0,0,0) rotateZ(0deg)' },
    { transform: `translate3d(${-px}px,${px * .55}px,8px) rotateZ(${-r}deg)` },
    { transform: `translate3d(${px}px,${-px * .5}px,-5px) rotateZ(${r}deg)` },
    { transform: `translate3d(${-px * .5}px,${-px * .3}px,4px) rotateZ(${-r * .45}deg)` },
    { transform: 'translate3d(0,0,0) rotateZ(0deg)' }
  ], { duration: ms, composite: 'add' });
}
function chromHit(ms = 150){
  if (FX.low) return;
  flash('linear-gradient(90deg,rgba(255,30,90,.28),transparent 28%,transparent 72%,rgba(34,227,255,.28))', ms, .9);
}
function flash(color, ms = 260, op = .55){ const f = fxEl('bt-flash', { background: color }); f.animate([{ opacity: op }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }).onfinish = () => f.remove(); }
function fxEl(cls, css, parent){ const d = document.createElement('div'); d.className = cls; Object.assign(d.style, css || {}); (parent || $('#bt')).appendChild(d); return d; }
const center = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
function dmgNum(el, text, cls){
  const c = center(el), d = fxEl('bt-dmg ' + (cls || ''), { left: c.x + 'px', top: (c.y - 40) + 'px' }); d.textContent = text;
  d.animate([
    { transform: 'translate(-50%,-50%) scale(.28) rotate(-8deg)', opacity: 0 },
    { transform: 'translate(-50%,-125%) scale(1.32) rotate(3deg)', opacity: 1, offset: .22 },
    { transform: 'translate(-50%,-155%) scale(1.02) rotate(-1deg)', opacity: 1, offset: .55 },
    { transform: 'translate(-50%,-240%) scale(.92) rotate(0deg)', opacity: 0 }
  ], { duration: 1120, easing: 'ease-out' }).onfinish = () => d.remove();
}
function banner(text, cls, ms = 1000){
  const w = fxEl('bt-ban ' + (cls || ''), null, $('#btAr')); w.innerHTML = text;
  w.animate([
    { transform: 'translate(-50%,-50%) perspective(600px) rotateX(28deg) scale(2.8)', opacity: 0 },
    { transform: 'translate(-50%,-50%) perspective(600px) rotateX(-4deg) scale(.96)', opacity: 1, offset: .26 },
    { transform: 'translate(-50%,-50%) perspective(600px) rotateX(0deg) scale(1.04)', opacity: 1, offset: .8 },
    { transform: 'translate(-50%,-50%) perspective(600px) rotateX(-12deg) scale(1.32)', opacity: 0 }
  ], { duration: ms }).onfinish = () => w.remove();
}
const BT = {}; // nhân vật + camera của trận đang diễn ra
function hitStop(ms){
  FX.frozen = performance.now() + ms;
  const an = [BT.P, BT.E].flatMap(f => f ? [f.el, f.img] : []).flatMap(e => e.getAnimations()).filter(a => a.playState === 'running');
  an.forEach(a => { try { a.pause(); } catch (e) {} });
  return sleep(ms).then(() => an.forEach(a => { try { a.play(); } catch (e) {} }));
}
function cam3d({ sc = 1, ry = 0, rx = 0, rz = 0, origin = null, ms = 340 } = {}){
  const cam = $('#btCam'); if (!cam) return;
  const prev = getComputedStyle(cam).transform;
  const startTf = (prev && prev !== 'none') ? prev : (BT.camTf || 'scale(1)');
  if (BT.camAnim) { BT.camAnim.cancel(); BT.camAnim = null; }
  if (origin) cam.style.transformOrigin = origin;
  const reset = (sc === 1 && !ry && !rx && !rz);
  const next = reset ? 'none' : (FX.low ? `scale(${sc})` : `scale(${sc}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`);
  const anim = cam.animate([{ transform: startTf }, { transform: next }], { duration: ms, easing: 'cubic-bezier(.22,.85,.3,1)', fill: reset ? 'none' : 'forwards' });
  BT.camAnim = anim; BT.camTf = reset ? '' : next; BT.zoom = sc;
  if (reset) anim.finished.then(() => { if (BT.camAnim === anim){ cam.style.transform = ''; BT.camAnim = null; } }).catch(() => {});
}
const gapPx = () => Math.max(0, (BT.E.el.offsetLeft + BT.E.img.offsetLeft) - (BT.P.el.offsetLeft + BT.P.img.offsetLeft + BT.P.img.offsetWidth));
const pHand = () => local(BT.P.img, .92, .38), eChest = () => local(BT.E.img, .3, .42), pChest = () => local(BT.P.img, .6, .4), eFeet = () => local(BT.E.img, .5, .98), pFeet = () => local(BT.P.img, .5, .98);

/* ---------- Các đòn đánh 3D chân thực ---------- */
async function strikeMove(kind){ // đấm / đá thường: lướt dư ảnh 3D + vệt chém cong + mảnh vỡ bật sàn
  const P = BT.P, E = BT.E, cam = $('#btCam');
  bsfx('whoosh'); P.pose(kind);
  fxSmoke(pFeet(), 4, .8); fxFloorShock(pFeet(), '#22e3ff', 75, 340);
  await P.move(gapPx() * .82, 150, 'cubic-bezier(.18,.9,.25,1)', true);
  cam3d({ sc: 1.07, ry: -2.6, rz: .8, origin: '66% 58%', ms: 130 });
  const p = eChest();
  fxFlare(p, '#22e3ff', 150, 260);
  fxSlash3d(p, kind === 'kick' ? '#ffc83d' : '#22e3ff', kind === 'kick' ? -.65 : .42, 92, 300, 24);
  await hitStop(75);
  bsfx(kind); chromHit(130);
  fxImg('hit', p, .26, .8, 300); fxRing(p, '#22e3ff', 105, 380, .85, .3);
  fxFloorShock(eFeet(), '#ffc83d', 120, 440);
  fxSparks(p, '#ffd24a', 20, 11, Math.PI, 1.8); fxSparks(p, '#22e3ff', 10, 9, Math.PI, 1.3);
  fxDebris(p, '#ffc83d', 8, 8.5);
  E.pose('hurt', 440); E.knock(28); shake(cam, 9, 280);
  await sleep(170); cam3d({ sc: 1, ms: 260 }); P.pose('idle'); await P.move(0, 240, 'ease-out');
}
async function blastMove(){ // bắn chưởng 3D (combo ≥ 3): cầu plasma xoay + sét + ánh sáng trượt sàn + nổ mảnh vỡ
  const P = BT.P, E = BT.E, cam = $('#btCam');
  P.pose('cast', 960); bsfx('charge');
  cam3d({ sc: 1.08, ry: 3.4, rx: 1.5, origin: '24% 62%', ms: 340 });
  const h = pHand();
  fxEmbers(h, '#22e3ff', 14, false); fxRing(h, '#22e3ff', 54, 400, .85); fxFloorShock(pFeet(), '#22e3ff', 110, 460);
  fxBolts(pFeet(), h, '#7ef9ff', 2, 340, 2.8);
  await sleep(380);
  cam3d({ sc: 1.04, ry: -2.4, origin: '68% 58%', ms: 300 });
  const a = pHand(), b = eChest(), life = 340;
  bsfx('zap');
  FX.add({ type: 'orb3d', x1: a.x, y1: a.y, x2: b.x, y2: b.y, r: 28, color: '#22e3ff', life });
  for (let i = 0; i < 6; i++) setTimeout(() => {
    const t = i / 6, px = a.x + (b.x - a.x) * t, py = a.y + (b.y - a.y) * t;
    fxEmbers({ x: px, y: py }, '#7ef9ff', 2, false);
    if (i % 2) fxBolts({ x: px - 24, y: py + rnd(-16, 16) }, { x: px + 18, y: py + rnd(-16, 16) }, '#22e3ff', 1, 180, 2.2);
  }, i * 48);
  await sleep(life);
  await hitStop(85);
  bsfx('crit'); chromHit(170);
  fxFlare(b, '#7ef9ff', 240, 380); fxImg('hit', b, .32, 1.08, 380);
  fxRing(b, '#22e3ff', 155, 500, .9); fxFloorShock(eFeet(), '#22e3ff', 180, 560);
  fxBolts({ x: b.x, y: b.y - 60 }, eFeet(), '#9ff3ff', 3, 360, 3.2);
  fxSparks(b, '#9ff3ff', 30, 13); fxDebris(b, '#22e3ff', 12, 10); fxSmoke(eFeet(), 5, 1.15);
  E.pose('hurt', 540); E.knock(42, true); shake(cam, 14, 400); flash('#22e3ff', 240, .3);
  await sleep(220); cam3d({ sc: 1, ms: 320 });
}
async function superMove(label){ // chiêu cuối 3D: zoom nghiêng + xoáy năng lượng 3D + đại bác xoắn ốc kép + 3 nhát chém chiều không gian
  const P = BT.P, E = BT.E, bt = $('#bt'), cam = $('#btCam');
  bt.classList.add('ult'); bsfx('super');
  const pxPct = Math.max(15, Math.min(45, local(P.img, .5, .5).x / (FX.w || 1) * 100));
  cam3d({ sc: 1.24, ry: 6.5, rx: 2.8, rz: -1.4, origin: `${pxPct}% 68%`, ms: 440 });
  banner(label === 'SUPER' ? '⚡ SUPER MOVE ⚡' : '⚡ ULTIMATE ⚡', 'ult', 1300);
  P.pose('cast', 2350);
  const pc = pChest(), pf = pFeet();
  FX.add({ type: 'vortex3d', x: pf.x, y: pf.y, r: 92, h: Math.max(170, FX.h * .58), color: '#ffc83d', life: 1350 });
  FX.add({ type: 'rays', x: pc.x, y: pc.y, L: Math.max(FX.h, 260) * .95, wd: 28, n: 18, color: 'rgba(255,200,61,.9)', life: 1450, spin: 1.8 });
  FX.add({ type: 'speed', x: pc.x, y: pc.y, color: '#ffe9a8', life: 920, n: 36 });
  fxFloorShock(pf, '#ffc83d', 180, 620); fxEmbers(pf, '#ffc83d', 24); fxSmoke(pf, 5, 1.25);
  fxBolts({ x: pf.x - 50, y: pf.y }, pc, '#ffc83d', 3, 520, 3.2);
  await sleep(940);
  cam3d({ sc: 1.05, ry: -3.2, rx: 1, rz: .8, origin: '62% 60%', ms: 280 });
  const a = pHand(), b = eChest();
  bsfx('laser');
  FX.add({ type: 'helixBeam', x1: a.x, y1: a.y, x2: b.x + 26, y2: b.y, w: Math.max(20, FX.h * .075), color: '#ffc83d', life: 960 });
  fxBolts(a, b, '#7ef9ff', 3, 560, 3.4); fxFlare(a, '#ffc83d', 160, 420);
  await sleep(250);
  for (let i = 0; i < 3; i++){
    const p = { x: b.x + rnd(-20, 20), y: b.y + rnd(-32, 32) };
    const col = ['#ffc83d', '#ff2e88', '#22e3ff'][i];
    bsfx('slash'); chromHit(120);
    cam3d({ sc: 1.11 + i * .02, ry: [-4.5, 3.5, -5][i], rz: [-2.4, 2.2, -1.6][i], origin: '72% 55%', ms: 110 });
    fxSlash3d(p, col, [-.65, .52, 1.48][i], 125, 360, 30);
    fxFlare(p, col, 210, 280); fxSparks(p, col, 22, 13); fxDebris(p, col, 6, 9);
    await hitStop(65); E.pose('hurt', 920); E.knock(38, true); shake(cam, 15, 250); await sleep(110);
  }
  bsfx('boom'); chromHit(260); flash('#fff', 480, .92);
  fxFlare(b, '#ffc83d', 360, 560); fxImg('hit', b, .45, 1.65, 560);
  fxRing(b, '#ff2e88', 240, 660, .88); fxRing(b, '#22e3ff', 190, 560, .88);
  fxFloorShock(eFeet(), '#ffc83d', 260, 720);
  fxBolts({ x: b.x, y: 20 }, eFeet(), '#fff6b2', 4, 480, 4);
  fxSparks(b, '#fff', 44, 16); fxDebris(b, '#ffc83d', 20, 13); fxSmoke(eFeet(), 9, 1.5);
  shake(cam, 24, 620); await hitStop(120);
  bt.classList.remove('ult'); cam3d({ sc: 1, ms: 380 }); await sleep(300);
}
async function enemyMove(big){ // trả lời sai → boss lao tới kèm dư ảnh đỏ + vết cào 3D + tách sắc + vỡ kính
  const P = BT.P, E = BT.E, bt = $('#bt'), cam = $('#btCam');
  E.pose('atk'); bsfx('whoosh');
  fxFloorShock(eFeet(), '#ff2e88', 110, 380); fxSmoke(eFeet(), 4, 1);
  await E.move(-gapPx() * .8, 165, 'cubic-bezier(.18,.9,.25,1)', true);
  cam3d({ sc: big ? 1.13 : 1.08, ry: big ? 4.5 : 2.8, rz: big ? -2.4 : -1.2, origin: '30% 58%', ms: 130 });
  await hitStop(big ? 115 : 80);
  const p = pChest();
  bsfx('hurt'); chromHit(big ? 240 : 160);
  fxFlare(p, '#ff1744', big ? 260 : 175, 360); fxImg('hit', p, .28, big ? 1.15 : .78, 360);
  fxSlash3d(p, '#ff1744', .55, big ? 115 : 88, 340, 26);
  if (big) fxSlash3d(p, '#ff5277', -.45, 118, 360, 24);
  fxFloorShock(pFeet(), '#ff1744', big ? 190 : 130, 500);
  fxBolts({ x: p.x + 30, y: p.y - 50 }, p, '#ff5277', big ? 3 : 1, 320, 3);
  fxSparks(p, '#ff1744', big ? 34 : 20, 12, 0, 1.8); fxDebris(p, '#ff5277', big ? 14 : 7, 10);
  P.pose('hurt', 660); P.knock(-38, big); shake(cam, big ? 20 : 12, big ? 580 : 380); flash('#ff1744', big ? 440 : 300, big ? .52 : .35);
  const c = center(P.img);
  for (let i = 0; i < 3; i++){ const cl = fxEl('bt-claw', { left: (c.x - 30 + i * 22) + 'px', top: (c.y - 70) + 'px' }); cl.animate([{ clipPath: 'inset(0 0 100% 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: .35 }, { clipPath: 'inset(0 0 0 0)', opacity: 0 }], { duration: 650, delay: i * 50 }).onfinish = () => cl.remove(); }
  bt.classList.add('hurt'); setTimeout(() => bt.classList.remove('hurt'), 720);
  if (big){ const cr = fxEl('bt-crack'); cr.animate([{ opacity: .92 }, { opacity: 0 }], { duration: 1250, easing: 'ease-in' }).onfinish = () => cr.remove(); }
  await sleep(160); cam3d({ sc: 1, ms: 300 }); E.pose('idle'); await E.move(0, 260, 'ease-out');
}
async function blitzMove(crit){ // Đòn mới của nhân vật: bật nhảy không trung + lao thiên thạch 3D + chém chữ X + lộn ngược về vị trí
  const P = BT.P, E = BT.E, cam = $('#btCam'), dx = gapPx() * .84;
  bsfx('whoosh'); P.pose('kick');
  fxFloorShock(pFeet(), '#22e3ff', 105, 380); fxSmoke(pFeet(), 4, .9);
  if (P.mv){ P.mv.cancel(); P.mv = null; }
  // Pha 1: bật nhảy lên không trung kèm dư ảnh
  cam3d({ sc: 1.08, rx: -3.2, ry: -1.8, origin: '50% 45%', ms: 200 });
  P.ghost(0);
  const up = P.el.animate([
    { transform: 'translate3d(0,0,0) rotateZ(0deg)' },
    { transform: `translate3d(${dx * .42}px,-86px,32px) rotateY(-12deg) rotateZ(-14deg)` }
  ], { duration: 190, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' });
  P.mv = up; P.x = dx * .42;
  await up.finished.catch(() => {});
  P.ghost(dx * .42);
  // Pha 2: lao chéo thiên thạch xuống Boss + tia sét từ không trung
  const airPt = { x: local(P.img, .6, .5).x, y: local(P.img, .6, .5).y - 75 }, tgt = eChest();
  fxBolts(airPt, tgt, crit ? '#ffc83d' : '#7ef9ff', crit ? 3 : 2, 260, 3.2);
  if (P.mv) P.mv.cancel();
  const dive = P.el.animate([
    { transform: `translate3d(${dx * .42}px,-86px,32px) rotateY(-12deg) rotateZ(-14deg)` },
    { transform: `translate3d(${dx}px,0,26px) rotateY(-10deg) rotateZ(8deg)` }
  ], { duration: 150, easing: 'cubic-bezier(.4,0,1,.8)', fill: 'forwards' });
  P.mv = dive; P.x = dx;
  await dive.finished.catch(() => {});
  cam3d({ sc: 1.12, ry: -3.6, rz: 1.8, origin: '70% 58%', ms: 120 });
  const p = eChest(), col = crit ? '#ffc83d' : '#ff2e88';
  fxFlare(p, col, crit ? 240 : 190, 320);
  fxSlash3d(p, '#22e3ff', -.72, 110, 340, 26);
  fxSlash3d(p, col, .68, 112, 360, 26);
  await hitStop(85);
  bsfx(crit ? 'crit' : 'kick'); chromHit(160);
  fxImg('hit', p, .3, crit ? 1.15 : .92, 360);
  fxFloorShock(eFeet(), '#22e3ff', 175, 520); fxFloorShock(eFeet(), col, 130, 440);
  fxSparks(p, '#ffc83d', 24, 13, Math.PI, 2.2); fxSparks(p, '#22e3ff', 12, 10, Math.PI, 1.6);
  fxDebris(p, col, 13, 11); fxSmoke(eFeet(), 5, 1.15);
  E.pose('hurt', 520); E.knock(crit ? 42 : 34, true); shake(cam, crit ? 14 : 11, 340);
  if (crit) flash('#22e3ff', 220, .25);
  await sleep(160);
  // Pha 3: lộn ngược đáp xuống vị trí ban đầu (huỷ sạch animation khi về 0)
  cam3d({ sc: 1, ms: 280 }); P.pose('idle');
  if (P.mv) P.mv.cancel();
  const back = P.el.animate([
    { transform: `translate3d(${dx}px,0,18px) rotateZ(0deg)` },
    { transform: `translate3d(${dx * .45}px,-54px,10px) rotateZ(-175deg)`, offset: .5 },
    { transform: 'translate3d(0,0,0) rotateZ(-360deg)' }
  ], { duration: 300, easing: 'ease-out', fill: 'none' });
  P.mv = back; P.x = 0;
  await back.finished.catch(() => {});
  if (P.mv === back){ P.el.style.transform = ''; P.mv = null; }
  fxSmoke(pFeet(), 3, .7);
}
async function enemyBeamMove(big){ // Đòn mới của Boss: tụ vòng xoáy tím-đỏ 3D + bắn loạt cầu năng lượng / tia laser địa ngục
  const P = BT.P, E = BT.E, bt = $('#bt'), cam = $('#btCam');
  E.pose('atk', 1100); bsfx('charge');
  const ef = eFeet(), ec = eChest(), pc = pChest(), pf = pFeet();
  cam3d({ sc: 1.09, ry: -3.6, rx: 1.4, origin: '76% 60%', ms: 340 });
  FX.add({ type: 'vortex3d', x: ef.x, y: ef.y, r: 86, h: Math.max(150, FX.h * .52), color: '#ff1744', life: 780 });
  fxFloorShock(ef, '#ff2e88', 155, 480); fxBolts(ef, ec, '#ff5277', 2, 340, 3);
  fxEmbers(ec, '#ff2e88', 12, false);
  await sleep(420);
  cam3d({ sc: big ? 1.12 : 1.06, ry: big ? 4.2 : 2.6, rz: big ? -2 : -1, origin: '28% 58%', ms: 240 });
  const src = local(E.img, .14, .42);
  if (big){
    bsfx('laser');
    FX.add({ type: 'helixBeam', x1: src.x, y1: src.y, x2: pc.x - 16, y2: pc.y, w: Math.max(18, FX.h * .068), color: '#ff1744', life: 760 });
    fxBolts(src, pc, '#d946ef', 3, 460, 3.4); fxFlare(src, '#ff1744', 150, 360);
    await sleep(240);
  } else {
    bsfx('zap');
    for (let i = 0; i < 3; i++){
      const dy = (i - 1) * 26;
      setTimeout(() => {
        FX.add({ type: 'orb3d', x1: src.x, y1: src.y + dy * .4, x2: pc.x, y2: pc.y + dy * .3, r: 22, color: i === 1 ? '#ff1744' : '#c026d3', life: 300 });
        if (i === 1) fxBolts(src, pc, '#ff5277', 2, 240, 2.6);
      }, i * 85);
    }
    await sleep(420);
  }
  await hitStop(big ? 110 : 80);
  bsfx(big ? 'boom' : 'hurt'); chromHit(big ? 240 : 160);
  fxFlare(pc, '#ff1744', big ? 280 : 190, 380); fxImg('hit', pc, .3, big ? 1.25 : .9, 380);
  fxRing(pc, '#ff1744', big ? 180 : 135, 500, .9); fxRing(pc, '#c026d3', big ? 140 : 95, 420, .9);
  fxFloorShock(pf, '#ff1744', big ? 210 : 145, 540);
  fxBolts({ x: pc.x, y: 16 }, pf, '#ff5277', big ? 3 : 2, 340, 3.2);
  fxSparks(pc, '#ff2e88', big ? 34 : 22, 13, 0, 2); fxDebris(pc, '#c026d3', big ? 14 : 9, 10); fxSmoke(pf, 5, 1.15);
  P.pose('hurt', 660); P.knock(-38, big); shake(cam, big ? 20 : 13, big ? 560 : 380); flash('#ff1744', big ? 440 : 300, big ? .5 : .34);
  bt.classList.add('hurt'); setTimeout(() => bt.classList.remove('hurt'), 720);
  if (big){ const cr = fxEl('bt-crack'); cr.animate([{ opacity: .92 }, { opacity: 0 }], { duration: 1250, easing: 'ease-in' }).onfinish = () => cr.remove(); }
  await sleep(220); cam3d({ sc: 1, ms: 300 }); E.pose('idle');
}
async function blockMove(){ // khiên lục giác 3D chặn đòn + tia sét phản lực
  const P = BT.P, E = BT.E, cam = $('#btCam');
  E.pose('atk'); bsfx('whoosh');
  await E.move(-gapPx() * .7, 165, 'cubic-bezier(.2,.9,.25,1)', true);
  const p = pChest(), hitPt = { x: p.x + 48, y: p.y };
  bsfx('shield'); cam3d({ sc: 1.07, ry: 2.5, origin: '36% 58%', ms: 130 });
  FX.add({ type: 'hexShield', x: p.x + 16, y: p.y + 6, r: Math.max(76, P.H * .44), life: 740 });
  fxFlare(hitPt, '#7ef9ff', 170, 320);
  fxRing(hitPt, '#22e3ff', 120, 560, .65, .15); fxFloorShock(pFeet(), '#22e3ff', 135, 500);
  fxBolts(hitPt, eChest(), '#7ef9ff', 2, 280, 2.8);
  fxSparks(hitPt, '#9ff3ff', 28, 12, 0, 1.6); await hitStop(75);
  banner('🛡 BLOCKED!', 'blk', 920); E.knock(34); shake(cam, 7, 240);
  await sleep(170); cam3d({ sc: 1, ms: 260 }); E.pose('idle'); await E.move(0, 260, 'ease-out');
}

/* ---------- Trận đấu ---------- */
// cfg: { mode, title, enemy: { name, prefix, legacy, arena, size }, qs, ko: % máu địch còn lại tối đa để thắng, canKO (em có thể bị hạ gục) }
function startBattle(cfg){
  loadFx(); loadSfx(); startMusic();
  const me = lsGet(ME_KEY) || {}, qs = cfg.qs;
  const totalW = qs.reduce((s, q) => s + (q.ult ? 2 : 1), 0);
  const B = { i: 0, ehp: 100, php: 100, combo: 0, maxCombo: 0, res: [], lost: 0, ki: 0, shield: false, supers: 0, blocks: 0, busy: false, startedAt: new Date().toISOString(), over: false };
  window.__BT = B; // để kiểm thử tự động
  // đăng nhập → nickname (giống "Hi …" ở trang chủ); chưa đăng nhập → tên cuối của họ tên
  const pname = window.YumiAuth && YumiAuth.me && YumiAuth.me() ? YumiAuth.me().name : String(me.name || 'You').trim().split(/\s+/).pop();
  const ov = document.createElement('div'); ov.className = 'bt'; ov.id = 'bt';
  ov.innerHTML = `
    <div class="ar" id="btAr">
      <div class="ar-cam" id="btCam">
        <div class="ar-bg" style="background-image:url('${cfg.enemy.arena || 'img/ui/hero-teen.webp'}')"></div>
        <div class="ar-atmo"></div>
        <div class="ar-floor"></div>
        <div class="ar-dark"></div>
        <div class="ftr p" id="btPlayer"><img alt=""></div>
        <div class="ftr e" id="btEnemy"><img alt=""></div>
        <canvas class="bt-cv" id="btCv"></canvas>
      </div>
      <div class="bth">
        <div class="bth-side">
          <div class="bth-name">${avHtml(me.av || AVATARS[0], 'av')}<span>${esc(pname)}</span></div>
          <div class="hp"><i class="trail" id="pTrail"></i><i class="fill p" id="pFill"></i></div>
          <div class="ki" id="kiBar" title="Energy"><i id="kiFill"></i></div>
        </div>
        <div class="bth-mid"><b>VS</b><span id="btCount"></span><span class="bt-btns"><button class="bt-snd" id="btSnd" type="button" aria-label="Sound">${soundOn() ? "🔊" : "🔇"}</button><button class="bt-x" type="button" aria-label="Thoát">✕</button></span></div>
        <div class="bth-side r">
          <div class="bth-name"><span>${esc(cfg.enemy.name)}<small>${esc(cfg.title)}</small></span></div>
          <div class="hp r big"><i class="trail" id="eTrail"></i><i class="fill" id="eFill"></i><span class="ko" style="right:${cfg.ko}%" title="KO line"></span></div>
          <div class="bt-hint">Push HP past the <b>KO</b> line to win!</div>
        </div>
      </div>
      <div class="bt-combo" id="btCombo"></div>
      <div class="bsk">
        <button class="shd" id="skShield" type="button" disabled title="3 correct in a row = shield">🛡<small>SHIELD</small></button>
        <button class="sup" id="skSuper" type="button" disabled title="Full energy = super move">⚡<small>SUPER</small></button>
      </div>
    </div>
    <div class="bt-q" id="btQ"></div>`;
  document.body.appendChild(ov); document.body.classList.add('noscroll');
  FX.init($('#btCv'));
  BT.P = new Fighter($('#btPlayer'), 'p', 'img/ui/mascot-1.webp');
  BT.E = new Fighter($('#btEnemy'), cfg.enemy.prefix, cfg.enemy.legacy);
  BT.zoom = 1; BT.camTf = '';
  const layout = () => {
    FX.resize();
    const ar = $('#btAr'); if (!ar) return;
    const H = Math.min(ar.clientHeight * .52, ar.clientWidth * .36);
    BT.P.size(H); BT.E.size(H * (cfg.enemy.size || 1.15));
  };
  layout(); window.addEventListener('resize', layout);
  const setHP = () => {
    $('#eFill').style.width = B.ehp + '%'; setTimeout(() => { const t = $('#eTrail'); if (t) t.style.width = B.ehp + '%'; }, 450);
    $('#pFill').style.width = B.php + '%'; setTimeout(() => { const t = $('#pTrail'); if (t) t.style.width = B.php + '%'; }, 450);
    $('#eFill').classList.toggle('low', B.ehp <= cfg.ko);
    $('#pFill').classList.toggle('low', B.php <= 30);
  };
  const paintSkills = () => {
    $('#kiFill').style.width = B.ki + '%'; $('#kiBar').classList.toggle('full', B.ki >= 100);
    const sup = $('#skSuper'), ok = B.ki >= 100 && B.cur && !B.cur.lock && !B.busy && !B.done;
    sup.disabled = !ok; sup.classList.toggle('ready', B.ki >= 100 && !B.done);
    $('#skShield').classList.toggle('on', B.shield);
  };
  const close = () => { B.over = true; if (BT.camAnim) { BT.camAnim.cancel(); BT.camAnim = null; } FX.stop(); stopMusic(); window.removeEventListener('resize', layout); ov.remove(); document.body.classList.remove('noscroll'); document.removeEventListener('keydown', onKey); if (!LESSON) renderHome(); };
  const onKey = ev => { if (ev.key === 'Escape' && B.done) close(); };
  document.addEventListener('keydown', onKey);
  $('#btSnd').onclick = () => { lsSet(SND_KEY, !soundOn()); $('#btSnd').textContent = soundOn() ? '🔊' : '🔇'; if (soundOn()){ loadSfx(); if (!B.done) startMusic(); } else stopMusic(); paintSnd(); };
  ov.querySelector('.bt-x').onclick = () => { if (B.done || confirmQuit()) close(); };
  function confirmQuit(){ return window.confirm('Quit this fight? This round will not count. (Thoát trận? Kết quả trận này sẽ không được tính.)'); }
  const lockUI = on => $$('#btQ .bt-opt, #btQ .bt-in, #btQ button').forEach(x => { if (on) x.disabled = true; else if (!B.cur.lock) x.disabled = false; });

  function show(){
    const q = qs[B.i], A = battleAnswers(q, qs); B.cur = { q, A, lock: false };
    $('#btCount').textContent = `${B.i + 1} / ${qs.length}`;
    $('#btQ').innerHTML = `
      ${q.ult ? '<div class="bt-ulttag">⚡ ULTIMATE QUESTION · ×2 damage</div>' : ''}
      <div class="bt-how">${esc(battleHow(q))}${q.L ? ` <span class="bt-src">· ${esc(q.L.code)}</span>` : ''}</div>
            <div class="bt-sent">${battleSentence(q)}</div>
      <div class="bt-opts${A.opts.some(o => o.label.length > 34) ? ' long' : ''}">${A.opts.map((o, i) => `<button class="bt-opt" type="button" data-i="${i}">${esc(o.label)}</button>`).join('')}</div>
      <div class="bt-fb" id="btFb"></div>`;
    $('#btQ').classList.toggle('ultq', !!q.ult);
    $('#btQ').scrollTop = 0;
    paintSkills();
  }
  ov.addEventListener('click', ev => { const b = ev.target.closest('.bt-opt'); if (b && B.cur && !B.cur.lock && !B.busy) answer(B.cur.A.opts[+b.dataset.i].ok, b.textContent, b); });
  ov.addEventListener('submit', ev => { ev.preventDefault(); const inp = $('#btQ .bt-in'); if (!B.cur || B.cur.lock || B.busy || !inp.value.trim()) return; answer(B.cur.A.check(inp.value), inp.value.trim(), inp); });
  $('#skSuper').onclick = async () => {
    if (B.ki < 100 || !B.cur || B.cur.lock || B.busy || B.done) return;
    B.busy = true; lockUI(true); paintSkills();
    await superMove('SUPER');
    const dmg = 6; B.ehp = Math.max(0, B.ehp - dmg); setHP(); dmgNum(BT.E.img, 'SUPER -' + dmg, 'ult');
    B.ki = 0; B.supers++; B.busy = false; lockUI(false); paintSkills();
  };

  async function answer(ok, ans, el){
    const { q, A } = B.cur; B.cur.lock = true;
    $$('#btQ .bt-opt, #btQ .bt-in, #btQ button').forEach(x => x.disabled = true);
    paintSkills();
    const w = q.ult ? 2 : 1;
    B.res.push({ q, ans, ok });
    if (ok){
      el.classList.add('ok'); B.combo++; B.maxCombo = Math.max(B.maxCombo, B.combo);
      const before = B.ki; B.ki = Math.min(100, B.ki + (q.ult ? 40 : 20));
      const dmg = Math.round(w / totalW * 100);
      if (q.ult) await superMove('ULTIMATE');
      else if (B.combo >= 3) await (B.combo % 2 === 0 ? blitzMove(true) : blastMove());
      else if (B.i % 3 === 2) await blitzMove(false);
      else await strikeMove(B.i % 2 ? 'kick' : 'punch');
      B.ehp = Math.max(0, B.ehp - w / totalW * 100); setHP();
      dmgNum(BT.E.img, (B.combo >= 3 && !q.ult ? 'CRIT ' : '') + '-' + dmg, q.ult ? 'ult' : B.combo >= 3 ? 'crit' : '');
      if (B.combo >= 2){ const c = $('#btCombo'); c.textContent = `COMBO ×${B.combo}`; c.animate([{ transform: 'translateX(-50%) scale(1.8)', opacity: 0 }, { transform: 'translateX(-50%) scale(1)', opacity: 1 }], { duration: 300 }); }
      if (before < 100 && B.ki >= 100){ bsfx('ki'); banner('⚡ SUPER READY', 'ki', 1100); }
      if (B.combo % 3 === 0 && !B.shield){ B.shield = true; bsfx('shield'); banner('🛡 SHIELD UP', 'blk', 1000); }
      paintSkills();
      $('#btFb').innerHTML = `<span class="good">${q.ult ? '💥 ULTIMATE HIT!' : ['✔ Nice hit!', '✔ Boom!', '✔ Clean shot!', '✔ Direct hit!'][B.i % 4]}</span>`;
      await sleep(q.ult ? 500 : 450); next();
    } else {
      if (el) el.classList.add('bad');
      if (A.type === 'opt') $$('#btQ .bt-opt').forEach((b, i) => { if (A.opts[i].ok) b.classList.add('ok'); });
      B.combo = 0; $('#btCombo').textContent = '';
      let blocked = false;
      if (B.shield){ B.shield = false; B.blocks++; blocked = true; paintSkills(); await blockMove(); }
      else {
        B.eAtk = (B.eAtk || 0) + 1;
        if (B.eAtk % 2 === 0) await enemyBeamMove(q.ult);
        else await enemyMove(q.ult);
        const hurt = (q.ult ? 28 : 16) * (cfg.canKO ? 1 : .8);
        B.php = cfg.canKO ? Math.max(0, B.php - hurt) : Math.max(8, B.php - hurt); B.lost += hurt; setHP();
        dmgNum(BT.P.img, '-' + Math.round(hurt), 'me');
      }
      $('#btFb').innerHTML = `<div class="bad">${blocked ? '🛡 Blocked – no damage! But the answer is' : '✖ Ouch! Answer:'} <b>${esc(correctOf(q))}</b></div>${q.h ? `<div class="bt-tip">💡 ${esc(plain(q.h))}</div>` : ''}<button class="btn" type="button" id="btNext">${B.php <= 0 ? 'Continue' : 'Next ▶'}</button>`;
      $('#btNext').disabled = false; $('#btNext').onclick = next; $('#btNext').focus({ preventScroll: true });
    }
  }
  function next(){
    if (B.over || B.done) return;
    if (cfg.canKO && B.php <= 0) return end(false, true);
    B.i++; if (B.i < qs.length) show(); else end(B.ehp <= cfg.ko + .01, false);
  }
  async function end(win, ko){
    B.done = true; paintSkills(); $("#btCombo").textContent = "";
    const right = B.res.filter(r => r.ok).length, total = qs.length, P = BT.P, E = BT.E, cam = $('#btCam');
    if (win){
      banner('K.O.!', 'ko', 1250);
      E.pose('ko'); const b = eChest(), ef = eFeet(); bsfx('boom'); chromHit(320); flash('#fff', 620, .92);
      cam3d({ sc: 1.18, ry: -5, rz: 2, origin: '72% 58%', ms: 320 });
      await hitStop(170);
      fxFlare(b, '#ffc83d', 380, 620); fxImg('hit', b, .5, 1.85, 720);
      fxRing(b, '#ffc83d', 270, 820, .9); fxRing(b, '#ff2e88', 210, 720, .9);
      fxFloorShock(ef, '#ffc83d', 290, 840); fxFloorShock(ef, '#ff2e88', 220, 700);
      fxBolts({ x: b.x, y: 12 }, ef, '#ffc83d', 4, 620, 4);
      fxSparks(b, '#ffc83d', 52, 16); fxDebris(b, '#ffc83d', 26, 14); fxSmoke(ef, 10, 1.6);
      shake(cam, 24, 650);
      await E.img.animate([{ opacity: 1, filter: 'brightness(1)' }, { opacity: 1, filter: 'brightness(2.8)', offset: .5 }, { opacity: 0, filter: 'brightness(4.5) blur(6px)' }], { duration: 1100, delay: 480, fill: 'forwards' }).finished;
      cam3d({ sc: 1.06, ry: 3, origin: '24% 64%', ms: 460 });
      P.pose('win'); const pf = pFeet();
      FX.add({ type: 'pillar', x: pf.x, y: pf.y, w: 120, color: 'rgba(255,210,75,.85)', life: 2200 });
      fxFloorShock(pf, '#ffc83d', 165, 760); fxEmbers(pf, '#ffc83d', 22); bsfx('win'); confetti(160);
    } else {
      banner(ko ? 'K.O.' : 'DEFEATED', 'lose', 1300); bsfx('lose');
      P.pose('hurt'); P.img.animate([{ transform: 'rotate(0)', filter: 'none' }, { transform: 'rotate(-14deg) translateY(6%)', filter: 'grayscale(1) brightness(.55)' }], { duration: 700, fill: 'forwards' });
    }
    const r = cfg.onEnd ? cfg.onEnd({ win, ko, right, total, res: B.res, flawless: B.lost === 0, startedAt: B.startedAt, maxCombo: B.maxCombo, supers: B.supers, blocks: B.blocks }) : {};
    $('#btQ').classList.remove('ultq');
    $('#btQ').innerHTML = `<div class="bt-end ${win ? 'win' : 'lose'}">
      <img class="bt-endmas" src="${win ? 'img/fx/p-win.webp' : 'img/fx/p-hurt.webp'}" alt="" onerror="this.src='img/ui/mascot-${win ? 2 : 3}.webp'">
      <div class="bt-endt">${win ? 'VICTORY!' : ko ? 'K.O.' : 'DEFEATED'}</div>
      <div class="bt-ends">${right}/${total} correct · best combo ×${B.maxCombo}${B.lost === 0 && win ? ' · <b>FLAWLESS</b>' : ''}</div>
      <div class="bt-ends sk">⚡ Super moves: ${B.supers} · 🛡 Hits blocked: ${B.blocks}</div>
      ${r.msg ? `<div class="bt-endm">${r.msg}</div>` : ''}
      <div class="gbtns">${r.again ? '<button class="btn orange" type="button" id="btAgain">Fight again 🔁</button>' : ''}<button class="btn lite" type="button" id="btClose">Close</button></div></div>`;
    $('#btClose').onclick = close;
    const ag = $('#btAgain'); if (ag) ag.onclick = () => { B.over = true; FX.stop(); stopMusic(); window.removeEventListener('resize', layout); ov.remove(); document.body.classList.remove('noscroll'); document.removeEventListener('keydown', onKey); r.again(); };
  }
  setHP(); show();
  // mở màn 3D: hai bên lướt vào sân + sóng mặt sàn + chữ FIGHT!
  BT.P.el.animate([{ transform: 'translate3d(-120%,0,-40px) rotateY(-18deg)' }, { transform: 'translate3d(0,0,0) rotateY(0deg)' }], { duration: 540, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
  BT.E.el.animate([{ transform: 'translate3d(120%,0,-40px) rotateY(18deg)' }, { transform: 'translate3d(0,0,0) rotateY(0deg)' }], { duration: 540, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
  setTimeout(() => { bsfx('start'); banner(cfg.mode === 'boss' ? 'BOSS FIGHT!' : 'FIGHT!', 'start', 1100); fxFloorShock(pFeet(), '#22e3ff', 120, 480); fxFloorShock(eFeet(), '#ff2e88', 140, 520); fxSmoke(pFeet(), 5, 1); fxSmoke(eFeet(), 5, 1.2); }, 450);
}

/* ---------- Gửi kết quả cho cô (mail + XP) ---------- */
function sendBattle(title, unit, out){
  const me = lsGet(ME_KEY) || {};
  const items = out.res.map((r, i) => ({ sec: '1', n: String(i + 1), q: plain(battleSentence(r.q).replace(/<span class="bblank">_______<\/span>/, '___')) + (r.q.ult ? ' ⚡' : ''), ans: r.ans, correct: correctOf(r.q), ok: r.ok }));
  const now = new Date().toISOString();
  const p = { app: 'btvn', unit, title, name: me.name || 'Unknown', cls: me.cls || '', sid: 'bt' + Date.now().toString(36), redo: 0,
    attempt: 1, canRetry: false, startedAt: out.startedAt, submittedAt: now, timeTakenSec: Math.round((Date.parse(now) - Date.parse(out.startedAt)) / 1000), leaves: 0,
    score: out.right, total: out.total, sections: [{ id: '1', title: `${title} · ${out.win ? 'VICTORY' : 'DEFEATED'}`, score: out.right, total: out.total }],
    items, extras: [], audios: [], wantsAudio: false, audio: null };
  post(p).catch(() => {});
}

/* ---------- Revenge mode ---------- */
function startRevenge(){
  const pool = revengePool(); if (!pool.length) return;
  const qs = shuffle(pool.filter(q => q.ult)).concat(shuffle(pool.filter(q => !q.ult))).slice(0, 10);
  const pn = 1 + Math.floor(Math.random() * 3);
  startBattle({ mode: 'revenge', title: 'REVENGE', enemy: { name: 'Mistake Phantom', prefix: 'e' + pn, legacy: 'img/ui/enemy-' + pn + '.webp', size: .95 },
    qs: shuffle(qs), ko: 35, canKO: true,
    onEnd: out => {
      const st = batState(); st.fights++;
      out.res.forEach(r => { if (r.ok) st.beaten[r.q.id] = Date.now(); });
      let gain = 0;
      if (out.win){ st.wins++; if (out.flawless) st.flawless++; const t = today(), n = st.days[t] || 0; if (n < 3){ gain = 1; st.stars += 1; } st.days = { [t]: n + 1 }; }
      batSave(st);
      sendBattle(`FCE Graduation Revenge – ${today()}`, 'FCE Revenge', out);
      const left = revengePool().length;
      return { msg: `${out.res.filter(r => r.ok).length} mistakes defeated${gain ? ' · +1 ⭐' : ''}. ${left ? `<b>${left}</b> mistakes still waiting for revenge.` : 'No mistakes left. Awesome! 🏆'}`, again: left ? startRevenge : null };
    } });
}
function revengeCard(){
  const n = revengePool().length, st = batState();
  if (!n) return ''; // khoá → ẩn hẳn
  return `<section class="card rvg"><img class="rvgi" src="img/ui/enemy-1.webp" alt="👻" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'rvge',textContent:'👻'}))">
    <div class="qrt"><b>Revenge mode</b><span>${n ? `<b>${n}</b> old mistake${n > 1 ? 's' : ''} waiting for revenge ⚔️` : ''}</span>
    ${st.fights ? `<small>Defeated ${Object.keys(st.beaten).length} mistakes · ${st.wins} wins</small>` : ''}</div>
    <button class="btn orange" id="rvgBtn" type="button"${n ? '' : ' disabled'}>Fight ⚔️</button></section>`;
}

/* ---------- Boss fight ---------- */
function startBoss(B){
  startBattle({ mode: 'boss', title: `BOSS ${BOSSES.indexOf(B) + 1}`, enemy: { name: B.name, prefix: B.fx, legacy: 'img/ui/' + B.img + '.webp', arena: B.arena ? 'img/fx/' + B.arena + '.webp' : '', size: 1.2 }, qs: bossQuestions(B), ko: 40, canKO: false,
    onEnd: out => {
      const st = batState(), rec = st.boss[B.id] || {};
      const first = !rec.done;
      rec.done = true; rec.best = Math.max(rec.best || 0, out.right); rec.win = rec.win || out.win; rec.at = rec.at || new Date().toISOString();
      const gotStars = out.win && !rec.starred;
      if (gotStars){ rec.starred = true; st.stars += 3; }
      st.boss[B.id] = rec; batSave(st);
      if (first && !PREVIEW) sendBattle(`FCE Graduation Boss – ${B.name}`, 'FCE Boss', out);
      return { msg: `${PREVIEW ? '👀 Xem trước – không gửi cô. ' : first ? '📩 Cô đã nhận kết quả trận đầu tiên của em. ' : 'Trận luyện tập (không gửi cô). '}${gotStars ? '+3 ⭐ · ' : ''}Best: ${rec.best}/${out.total}`, again: () => startBoss(B) };
    } });
}
// ô Boss trên bản đồ: trả về các hàng cần chèn sau tuần B.after
function bossRows(){ return BOSSES.map(B => ({ boss: B, open: bossOpen(B), rec: (batState().boss || {})[B.id] || null })); }

/* ---------- Gắn vào trang chủ ---------- */
function afterHomeBattle(){
  const b = $('#rvgBtn'); if (b) b.onclick = () => startRevenge();
  $$('[data-boss]').forEach(x => x.onclick = ev => { ev.preventDefault(); const B = BOSSES.find(y => y.id === x.dataset.boss); if (B && bossOpen(B)) startBoss(B); });
  // ?boss=boss1&preview → mở thẳng trận (cô xem trước)
  const bid = QP.get('boss'); if (bid && PREVIEW && !afterHomeBattle.done){ afterHomeBattle.done = true; const B = BOSSES.find(y => y.id === bid); if (B) startBoss(B); }
}
