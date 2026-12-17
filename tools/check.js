/* Sig Fig Slice! check: node tools/check.js [index.html] [rounds]   (default 1500 waves per level per course)
   Loads the CORE block (between CORE-START and CORE-END) in Node and re-works every answer with its OWN arithmetic
   (string and BigInt math written here, not the game's engine):
   1. hand-checked sig-fig counts and number displays (Dr. Dan's examples: 1,009 → 4; 400 → 1; 12,080. → 5; 0.02000 → 4)
   2. every stream wave (count, exact, place): each number's sig figs / decimal places decide right or wrong, every wrong one has a reason,
      every "trap" really looks right under the wrong belief it names
   3. every burst (round, × ÷, + −, read the scale, prefixes): the right answer is re-worked here; every trap differs from it
      (in value or in precision) and has a reason
   4. Dr. Dan's trailing-zero rule: no number that ends in 0 without a decimal point is ever SHOWN as a measurement (no "40 °C"),
      except in the trailing-zero lessons/levels (whole:true), where the rule itself is the lesson; every answer that ends in 0
      without a decimal point has exactly the sig figs it is meant to have under the rule
   5. levels, lessons, Rush: ids unique, kinds known, goals set
   6. Skill Check sets: 10 questions, 4 different choices, exactly one right */
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'index.html'), ROUNDS = +process.argv[3] || 1500;
const src = fs.readFileSync(file, 'utf8');
const core = src.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
const K = new Function(core + '\nreturn {sfOf,dpOf,wholeZero,N,nSF,nKey,fmtR,fmtD,fmtDP,dec,STREAM,BURST,INST,PREFIXES,KIND,LEARN,LEVELS,RUSH,wave,skillQ,skillSet,SKILL_PLAN,SLIP,countBeliefs,EXACT,MEASURED,ZK_ALL,ZK_WHOLE,isStream};')();
let fails = 0, count = 0; const seenFail = new Set();
const bad = m => { fails++; const k = m.replace(/[\d.,]+/g, '#'); if (seenFail.has(k) && fails > 30) return; seenFail.add(k); console.log('  ✗ ' + m); };

/* ---------- independent arithmetic ---------- */
const clean = s => String(s).replace(/,/g, '').replace(/−/g, '-');
function mySF(c) { c = clean(c).replace(/^-/, ''); if (c.includes('.')) { const d = c.replace('.', '').replace(/^0+/, ''); return d.length || 1; } const d = c.replace(/^0+/, '').replace(/0+$/, ''); return d.length || 1; }
function myDP(c) { c = clean(c); const i = c.indexOf('.'); return i < 0 ? 0 : c.length - i - 1; }
// value as [BigInt integer, scale] with exponent applied
function val(n) { const c = clean(n.c); const neg = c[0] === '-'; const t = c.replace('-', ''); const [w, f = ''] = t.split('.'); let m = BigInt((w + f) || '0'); if (neg) m = -m; return [m, f.length - (n.e || 0)]; }
function same([a, s], [b, t]) { const S = Math.max(s, t); return a * 10n ** BigInt(S - s) === b * 10n ** BigInt(S - t); }
// round a positive [m, s] to n sig figs, half up → [m', s']
function roundSig([m, s], n) { const str = m.toString(), L = str.length; if (L <= n) return [m, s]; const cut = L - n; let q = m / 10n ** BigInt(cut); const r = m % 10n ** BigInt(cut); if (r * 2n >= 10n ** BigInt(cut)) q++; return [q, s - cut]; }
function roundPlaces([m, s], dp) { if (s <= dp) return [m * 10n ** BigInt(dp - s), dp]; const cut = s - dp; let q = m / 10n ** BigInt(cut); const r = m % 10n ** BigInt(cut); if (r * 2n >= 10n ** BigInt(cut)) q++; return [q, dp]; }
// precision of a shown number: its sig figs (and the place of its last sig fig)
const prec = n => ({ sf: mySF(n.c), v: val(n) });
const sameShown = (a, b) => { const A = prec(a), B = prec(b); return same(A.v, B.v) && A.sf === B.sf; };
const isWZ = c => /0$/.test(clean(c)) && !clean(c).includes('.');

console.log('1. Hand-checked counts and displays');
const HAND = [['1009', 4], ['1,009', 4], ['400', 1], ['12080.', 5], ['12,080.', 5], ['0.02000', 4], ['0.0450', 3], ['1200.', 4], ['1200', 2], ['120.', 3], ['100', 1], ['0.00450', 3], ['8800', 2], ['37.0', 3], ['2.54', 3], ['0.5', 1], ['50.0', 3], ['7', 1]];
for (const [s, n] of HAND) { if (K.sfOf(s) !== n) bad(`sfOf(${s}) = ${K.sfOf(s)}, expected ${n}`); if (mySF(s) !== n) bad(`check's own count of ${s} is off`); }
const SHOW = [['8823', 2, '8800', null], ['12345', 3, '12300', null], ['12045', 3, '1.20', 4], ['0.004567', 2, '0.0046', null], ['999.6', 3, '1.00', 3], ['0.0009996', 2, '0.0010', null], ['0.00009996', 2, '1.0', -4], ['245000', 2, '2.5', 5], ['0.25', 2, '0.25', null], ['80.4', 1, '80', null], ['80.4', 2, '80.', null]];
for (const [s, n, c, e] of SHOW) { const r = K.fmtD(K.dec(s), n); if (r.c !== c || r.e !== e) bad(`fmtD(${s}, ${n}) = ${r.c}e${r.e}, expected ${c}e${e}`); else if (mySF(r.c) !== n) bad(`fmtD(${s}, ${n}) shows ${r.c} which has ${mySF(r.c)} sig figs`); }
console.log(`  ${HAND.length} counts, ${SHOW.length} displays`);

const ALL = [...K.LEARN.map(l => Object.assign({ learn: true }, l)), ...K.LEVELS, K.RUSH];
const kindsOf = d => d.kinds || [d.kind];
console.log('2–4. Waves for every lesson, level and Rush, both courses (' + ROUNDS + ' waves each)');
const stat = {};
function checkStream(w, def, where) { const T = w.T;
  if (!w.items.some(i => i.ok)) bad(`${where}: a ${w.kind} round with nothing to slice`);
  for (const it of w.items) { count++; stat[w.kind] = (stat[w.kind] || 0) + 1;
    if (!it.why) bad(`${where}: ${it.n.c} has no reason`);
    if (!it.ok && !K.SLIP[it.slip]) bad(`${where}: ${it.n.c} slip "${it.slip}" has no message`);
    if (w.kind === 'count') { const sf = mySF(it.n.c); if ((sf === T.n) !== !!it.ok) bad(`${where}: ${it.n.c}${it.n.e != null ? 'e' + it.n.e : ''} has ${sf} sig figs, target ${T.n}, marked ${it.ok}`);
      if (isWZ(it.n.c) && !def.whole) bad(`${where}: "${it.n.c} ${it.n.u}" ends in 0 with no decimal point outside a trailing-zero level`);
      if (isWZ(it.n.c) && it.n.u === '°C') bad(`${where}: "${it.n.c} °C" (Gas Law Pinball's 40 °C problem)`);
      if (!it.ok && it.slip !== 'other') { const p = clean(it.n.c), dot = p.includes('.'), all = p.replace('.', ''), nl = all.replace(/^0+/, '');
        const ok = { leading: [all.length, (p.split('.')[1] || '').length], trailing: [nl.length], trailDec: [nl.replace(/0+$/, '').length], interior: [(dot ? nl : nl.replace(/0+$/, '')).replace(/([1-9])0+(?=[1-9])/g, '$1').length], exponent: [mySF(p) + 1] }[it.slip];
        if (!ok || !ok.includes(T.n)) bad(`${where}: trap ${it.n.c} (${it.slip}) would not look like ${T.n} under that belief`); } }
    else if (w.kind === 'place') { const dp = myDP(it.n.c); if ((dp === T.p) !== !!it.ok) bad(`${where}: ${it.n.c} ends in the ${dp} place, target ${T.p}, marked ${it.ok}`);
      if (isWZ(it.n.c)) bad(`${where}: "${it.n.c}" ends in 0 with no decimal point (its estimated digit is unclear)`);
      if (it.slip === 'lastDigit' && !(dp === T.p + 1 && /0$/.test(it.n.c))) bad(`${where}: lastDigit trap ${it.n.c} does not end in a recorded zero`); }
    else if (w.kind === 'exact') { const ex = K.EXACT.some(x => x[0] === it.n.c && x[1] === it.n.u), me = K.MEASURED.some(x => x[0] === it.n.c && x[1] === it.n.u);
      if (ex === me) bad(`${where}: ${it.n.c} ${it.n.u} is in ${ex ? 'both lists' : 'neither list'}`);
      if (((T.want === 'exact') === ex) !== !!it.ok) bad(`${where}: ${it.n.c} ${it.n.u} marked ${it.ok} for ${T.want}`);
      if (me && isWZ(it.n.c)) bad(`${where}: measured "${it.n.c} ${it.n.u}" ends in 0 with no decimal point`); } } }
function checkBurst(q, def, course, where) { const R = q.right.n; count++; stat[q.kind] = (stat[q.kind] || 0) + 1;
  const items = q.items || [Object.assign({ ok: true }, q.right), ...q.traps.map(t => Object.assign({ ok: false }, t))];
  if (items.filter(i => i.ok).length !== 1) bad(`${where}: ${q.kind} needs exactly one right answer`);
  if (new Set(items.map(i => K.nKey(i.n))).size !== items.length) bad(`${where}: two crystals show the same thing (${q.ask})`);
  if (q.traps.length < 2) bad(`${where}: only ${q.traps.length} traps`);
  for (const t of q.traps) { if (!t.why || !t.slip || !K.SLIP[t.slip]) bad(`${where}: trap ${t.n.c} has no reason or unknown slip ${t.slip}`); if (sameShown(t.n, R)) bad(`${where}: trap ${t.n.c} is the same as the answer ${R.c} (${q.ask})`); }
  for (const g of [q.given, ...(q.ins || [])].filter(Boolean)) if (isWZ(g.c)) bad(`${where}: the question shows "${g.c} ${g.u}", which ends in 0 with no decimal point`);
  const rv = val(R), rsf = mySF(R.c);
  if (q.kind === 'round') { const want = roundSig(val(q.given), q.n); if (!same(rv, want) || rsf !== q.n) bad(`${where}: round ${q.given.c} to ${q.n} → shown ${R.c}${R.e != null ? 'e' + R.e : ''}, expected ${want[0]}e-${want[1]}`); }
  if (q.kind === 'muldiv') { const [a, b] = q.ins.map(val), mn = Math.min(mySF(q.ins[0].c), mySF(q.ins[1].c));
    let exact; if (q.op === '×') exact = [a[0] * b[0], a[1] + b[1]]; else { const S = 60; exact = [a[0] * 10n ** BigInt(S) / b[0], S + a[1] - b[1]]; }
    const want = roundSig(exact, mn); if (!same(rv, want) || rsf !== mn) bad(`${where}: ${q.ask} → ${R.c}${R.e != null ? 'e' + R.e : ''} (${rsf} sf), expected ${want[0]}e-${want[1]} with ${mn} sf`); }
  if (q.kind === 'addsub') { const [a, b] = q.ins.map(val), S = Math.max(a[1], b[1]), A = a[0] * 10n ** BigInt(S - a[1]), B = b[0] * 10n ** BigInt(S - b[1]);
    const mn = Math.min(myDP(q.ins[0].c), myDP(q.ins[1].c)), want = roundPlaces([q.op === '+' ? A + B : A - B, S], mn);
    if (!same(rv, want) || myDP(R.c) !== mn || R.e != null) bad(`${where}: ${q.ask} → ${R.c}, expected ${want[0]}e-${want[1]} to ${mn} places`); }
  if (q.kind === 'read') { const I = K.INST[q.inst], minor = val(K.N(I.minor)), want = [BigInt(q.k * 10 + q.e) * minor[0], minor[1] + 1];
    if (!same(rv, want) || myDP(R.c) !== I.dp) bad(`${where}: ${q.inst} reading ${R.c}, expected ${want[0]}e-${want[1]} to ${I.dp} places`);
    if (q.e < 1 || q.e > 9) bad(`${where}: estimated digit ${q.e}`);
    const mp = myDP(I.minor); if (I.dp !== mp + 1) bad(`${where}: ${q.inst} reads to ${I.dp} places but its marks are ${I.minor}`); }
  if (q.kind === 'prefix') { const D = q.from.exponent - q.to.exponent, g = val(q.given), want = [g[0], g[1] - D];
    if (!same(rv, want)) bad(`${where}: ${q.ask} → ${R.c}e${R.e}, expected ${want[0]}e-${want[1]}`);
    if (rsf !== mySF(q.given.c)) bad(`${where}: ${q.ask} answer has ${rsf} sig figs, the given has ${mySF(q.given.c)}`);
    const P = K.PREFIXES.find(p => p.symbol === q.from.symbol) || q.from; if (q.from.exponent !== P.exponent) bad(`${where}: prefix ${q.from.name} exponent`);
    if (course === '3A' && [q.from, q.to].some(p => p.name && !p.core)) bad(`${where}: CHEM 3A got ${q.from.name || q.to.name}`); }
  // trailing-zero rule for answers: a shown answer that ends in 0 with no decimal point must have its intended sig figs under the rule
  if (isWZ(R.c) && R.e == null) { const intended = q.kind === 'round' ? q.n : q.kind === 'muldiv' ? q.mn : q.kind === 'prefix' ? mySF(q.given.c) : null;
    if (intended == null || mySF(R.c) !== intended) bad(`${where}: answer "${R.c}" ends in 0 with no decimal point (${q.kind})`); }
  // number display rule: regular numbers unless ≥ 10⁵ or < 10⁻³ (or sig figs need scientific notation)
  if (R.e != null) { const plainOK = (() => { const v = val(R), x = Number(v[0]) * Number("1e" + (-v[1])); return Math.abs(x) >= 1e-3 && Math.abs(x) < 1e5; })(); if (plainOK && !/0$/.test(R.c.replace('.', '')) && q.kind !== 'muldiv' && q.kind !== 'round') bad(`${where}: ${R.c}e${R.e} could be a regular number (${q.ask})`); } }
for (const course of ['3A', '1A']) for (const def of ALL) { const where = `${course} ${def.id}`;
  for (const k of kindsOf(def)) if (!K.KIND[k]) bad(`${where}: unknown kind ${k}`);
  for (let i = 0; i < ROUNDS; i++) { let w; try { w = K.wave(def, course); } catch (e) { bad(`${where}: wave throws ${e.message}`); break; }
    if (!w) { bad(`${where}: no wave`); continue; } if (!kindsOf(def).includes(w.kind)) bad(`${where}: made a ${w.kind} wave`);
    if (w.stream) checkStream(w, def, where); else checkBurst(w, def, course, where); } }
console.log('  ' + count.toLocaleString() + ' items · ' + Object.entries(stat).map(([k, v]) => k + ' ' + v.toLocaleString()).join(' · '));

console.log('5. Levels and lessons');
const ids = ALL.map(d => d.id); if (new Set(ids).size !== ids.length) bad('duplicate level ids');
for (const d of ALL) { if (!d.t || !(d.goal > 0)) bad(`${d.id}: needs a title and a goal`); if (!d.rush && !d.learn && !(d.lim >= 1)) bad(`${d.id}: needs a mistake limit`); if (d.learn && !d.coach) bad(`${d.id}: lesson needs a coach line`);
  if (kindsOf(d).includes('count') && d.zk && d.zk.some(z => /trailWhole|wholePoint/.test(z)) && !d.whole) bad(`${d.id}: whole-number zeros without whole:true`); }
for (const k of Object.keys(K.KIND)) if (!K.KIND[k].m || !K.KIND[k].v) bad(`kind ${k} needs a method card and a video`);
if (!ALL.some(d => d.whole && !d.rush && kindsOf(d).includes('count'))) bad('no level teaches the trailing-zero rule');
console.log(`  ${K.LEARN.length} lessons, ${K.LEVELS.length} levels, Rush`);

console.log('6. Skill Check');
let sq = 0;
for (const course of ['3A', '1A']) for (let i = 0; i < 300; i++) { const due = i % 3 ? [] : [{ kind: 'count', slip: 'leading' }, { kind: 'muldiv', slip: 'calc' }, { kind: 'addsub', slip: 'sfRule' }];
  const set = K.skillSet(course, due); if (set.length !== 10) bad(`${course}: skill set has ${set.length} questions`);
  for (const q of set) { sq++; if (!q.stem) bad('skill question without a stem');
    if (q.choices.length !== 4) bad(`${q.kind}: ${q.choices.length} choices`); if (q.choices.filter(c => c.ok).length !== 1) bad(`${q.kind}: ${q.choices.filter(c => c.ok).length} right choices`);
    if (new Set(q.choices.map(c => K.nKey(c.n))).size !== 4) bad(`${q.kind}: repeated choice`);
    if (q.T) checkStream({ kind: q.kind, T: q.T, items: q.choices }, { whole: true }, 'skill ' + course); else checkBurst(Object.assign({}, q, { items: q.choices }), {}, course, 'skill ' + course);
    if (q.choices.some(c => !c.ok && !c.why)) bad(`${q.kind}: a wrong choice with no reason`); }
  if (due.length && !set.some(q => q.again)) bad('mistakes did not come back in the Skill Check'); }
console.log(`  ${sq} questions`);

console.log(fails ? `\n✗ ${fails} problem(s)` : '\n✓ all checks pass');
process.exit(fails ? 1 : 0);
