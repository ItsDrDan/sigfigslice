/* Builds vet.html: Dr. Dan's 15-minute vetting checklist for the Study Hub.
   node tools/make-vet.js   (rerun after adding a lesson, level or card type)
   One deep link per mode, lesson, level and card type, each with a tick box; ticks stay in this browser only (localStorage). */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const core = src.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
const K = new Function(core + '\nreturn {LEARN,LEVELS,KIND};')();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = h => String(h).replace(/<[^>]+>/g, '');
const short = (t, n = 150) => { t = strip(t); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; };
let k = 0;
const item = (q, label, note) => `<li><label><input type="checkbox" data-k="${++k}"><span><a href="./?mute=1&amp;${esc(q).replace(/&amp;/g, '&amp;')}" target="_blank" rel="noopener">${esc(label)}</a>${note ? `<small>${esc(note)}</small>` : ''}</span></label></li>`;
const sec = (h, items) => `<section><h2>${esc(h)}</h2><ol>${items.join('')}</ol></section>`;
const kindsTxt = l => (l.kinds || [l.kind]).map(x => K.KIND[x].t).join(' · ');

const modes = [
  item('course=3A&mode=learn&level=1', '🎓 Slice School (CHEM 3A)', '8 short lessons, no slip limit. The coach line sits under the target.'),
  item('course=3A&mode=levels&level=1', '✂️ Slice Levels (CHEM 3A)', '19 levels, 3 slips allowed, stars for 0 or 1 slip.'),
  item('course=3A&mode=rush', '⚡ Slice Rush (CHEM 3A)', 'Everything mixed, 3 lives, speeds up; old mistakes come back more often.'),
  item('course=1A&mode=rush', '⚡ Slice Rush (CHEM 1A)', 'Same, with the CHEM 1A prefixes (tera to femto).'),
  item('course=3A&mode=check', '📝 Skill Check (CHEM 3A)', '10 test-style questions, 4 choices each; the wrong ones are real slips. Misses come back in a Fix-it round.'),
  item('course=1A&mode=check', '📝 Skill Check (CHEM 1A)'),
  item('course=3A&mode=check&present', '📺 Present to class (teacher switch)', 'Sends Skill Check questions to the Final Boss Class Game.')];
const lessons = K.LEARN.map((l, i) => item(`course=3A&mode=learn&level=${i + 1}`, `${i + 1}. ${l.t}`, short(l.coach)));
const levels = K.LEVELS.map((l, i) => item(`course=3A&mode=levels&level=${i + 1}`, `${i + 1}. ${l.t}`, kindsTxt(l) + ` · slice ${l.goal}`));
const cards = [
  ['try=count&zk=plain', 'Count: nonzero digits'], ['try=count&zk=interior', 'Count: sandwiched zeros (1,009)'],
  ['try=count&zk=leading', 'Count: leading zeros (0.0045)'], ['try=count&zk=trailDec', 'Count: end zeros with a decimal (12.50)'],
  ['try=count&zk=trailWhole', 'Count: end zeros, no decimal point (1200 → 2)', 'Dr. Dan’s rule: these are placeholders in this class.'],
  ['try=count&zk=wholePoint', 'Count: end zeros with a trailing point (1200. → 4)'], ['try=count&sci=1', 'Count: scientific notation'],
  ['try=exact', 'Exact or measured'], ['try=place', 'The estimated digit (place of the last digit)'],
  ['try=round&range=small', 'Round: small numbers (0.00…)'], ['try=round&range=mid', 'Round: everyday numbers'],
  ['try=round&range=big', 'Round: big numbers (placeholder zeros or scientific)'],
  ['try=muldiv', '× and ÷: fewest sig figs'], ['try=addsub', '+ and −: fewest decimal places'],
  ['try=read&inst=ruler', 'Read a ruler (cm, zoomed)'], ['try=read&inst=cyl10', 'Read a 10 mL graduated cylinder (meniscus)'],
  ['try=read&inst=cyl100', 'Read a 100 mL graduated cylinder (meniscus)'], ['try=read&inst=thermo', 'Read a thermometer (°C)'],
  ['try=prefix', 'Prefix ↔ base unit (CHEM 3A: giga to pico)'], ['try=prefix&two=1', 'Prefix → prefix (mg → µg)'],
  ['course=1A&try=prefix', 'Prefix ↔ base unit (CHEM 1A: tera to femto)']
].map(([q, t, n]) => item((q.startsWith('course') ? '' : 'course=3A&') + q, t, n));

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Sig Fig Slice! · vetting checklist</title><style>
body{font:16px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#1f2a33;background:#f6f8fb;margin:0;padding:16px}main{max-width:820px;margin:auto}
h1{font-size:22px;margin:0 0 4px}p.lead{margin:0 0 12px;color:#4c5a65}section{background:#fff;border:1px solid #dde4ec;border-radius:14px;padding:10px 14px;margin:12px 0}h2{font-size:17px;margin:4px 0 8px}
ol{list-style:none;margin:0;padding:0}li{border-top:1px solid #eef2f6}li:first-child{border-top:0}label{display:flex;gap:10px;align-items:flex-start;padding:8px 0;cursor:pointer}
input{width:22px;height:22px;flex:none;margin-top:2px}a{font-weight:700;color:#3b4bc4}small{display:block;color:#5b6873;font-size:13.5px}li.done a{color:#5a8f63}
.bar{position:sticky;top:0;background:#f6f8fb;padding:8px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap;z-index:2}.bar b{font-size:18px}button{min-height:40px;border-radius:10px;border:2px solid #cfd8e2;background:#fff;font-weight:700;padding:6px 12px;cursor:pointer}
textarea{width:100%;box-sizing:border-box;min-height:130px;font:inherit;border:2px solid #cfd8e2;border-radius:10px;padding:8px}
</style></head><body><main><h1>✂️ Sig Fig Slice! · vetting checklist</h1>
<p class="lead">Every mode, lesson, level and card type, with a link straight to it. Tick each one when it looks right. Ticks and notes stay in this browser only. Links open muted in a new tab. A card-type link plays just that kind of wave: 5 right to finish, nothing saved.</p>
<div class="bar"><b id="cnt"></b><button type="button" id="clr">Clear ticks</button><a href="./">← Back to the game</a></div>
${sec('Modes', modes)}
${sec('Slice School (lessons)', lessons)}
${sec('Slice Levels', levels)}
${sec('Card types (one kind of wave each)', cards)}
<section><h2>Notes</h2><textarea id="notes" placeholder="What to change, what looks wrong…"></textarea></section>
<p class="lead">Built from the game’s lesson and level lists by tools/make-vet.js.</p></main>
<script>const K='itsdrdan-sigfigslice-vet';let s={};try{s=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}};
const bx=[...document.querySelectorAll('input[data-k]')],up=()=>{bx.forEach(b=>b.closest('li').classList.toggle('done',b.checked));document.getElementById('cnt').textContent=bx.filter(b=>b.checked).length+' of '+bx.length+' checked'};
bx.forEach(b=>{b.checked=!!s[b.dataset.k];b.onchange=()=>{s[b.dataset.k]=b.checked;save();up()}});
const nt=document.getElementById('notes');nt.value=s.notes||'';nt.oninput=()=>{s.notes=nt.value;save()};
document.getElementById('clr').onclick=()=>{const n=s.notes;s={};if(n)s.notes=n;save();bx.forEach(b=>b.checked=false);up()};up();</script></body></html>
`;
fs.writeFileSync(path.join(root, 'vet.html'), html);
console.log('vet.html: ' + k + ' links');
