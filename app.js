{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  x: ic('<path d="M6 6l12 12M18 6L6 18"/>'), back: ic('<path d="M15 5l-7 7 7 7"/>'), fwd: ic('<path d="M9 5l7 7-7 7"/>'),
  cam: ic('<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/>'), plus: ic('<path d="M12 5v14M5 12h14"/>'), minus: ic('<path d="M5 12h14"/>'),
  rot: ic('<path d="M19 12a7 7 0 1 1-2.5-5.4M17 2v5h-5"/>'), undo: ic('<path d="M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3"/>'), redo: ic('<path d="M16 5l4 4-4 4M20 9H10a5 5 0 0 0 0 10h3"/>'),
  pen: ic('<path d="M4 20l1-5L16 4l4 4L9 19z"/>'), fill: ic('<path d="M10 3l9 9-7 7-8-8 6-6M20 15c1.500 2 1.500 4 0 4s-1.500-2 0-4"/>'), rub: ic('<path d="M8 20l-5-5L14 4l7 7-9 9zM9 9l7 7M8 20h12"/>'),
  key: ic('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.1M10 10h.1M14 10h.1M18 10h.1M8 14h8"/>'),
  ear: ic('<path d="M4 9v6h4l5 4V5L8 9zM17 9q2 3 0 6M20 6q4 6 0 12"/>'),
  bin: ic('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')
};
const MOODS = [
  ['fun', '재미있어요', '#ffcf3f', '<path d="M18 26q3-5 6 0M40 26q3-5 6 0"/><path d="M18 37q14 20 28 0z" fill="#dd3230"/>'],
  ['wow', '신기해요', '#8fd0ff', '<circle cx="21" cy="25" r="3" fill="#33200f"/><circle cx="43" cy="25" r="3" fill="#33200f"/><ellipse cx="32" cy="43" rx="6" ry="8" fill="#dd3230"/>'],
  ['warm', '감동이에요', '#ffa9b8', '<path d="M15 24c0-5 6-5 6-1 0-4 6-4 6 1 0 3-6 7-6 7s-6-4-6-7zM37 24c0-5 6-5 6-1 0-4 6-4 6 1 0 3-6 7-6 7s-6-4-6-7z" fill="#dd3230" stroke="none"/><path d="M22 41q10 9 20 0"/>'],
  ['sad', '슬퍼요', '#a9b8e8', '<circle cx="21" cy="27" r="3" fill="#33200f"/><circle cx="43" cy="27" r="3" fill="#33200f"/><path d="M22 47q10-9 20 0"/><path d="M45 33q5 8 0 9-5-1 0-9z" fill="#1f5fd0" stroke="none"/>'],
  ['scare', '무서워요', '#c9b2ee', '<path d="M16 22l9-5M48 22l-9-5"/><circle cx="21" cy="28" r="3" fill="#33200f"/><circle cx="43" cy="28" r="3" fill="#33200f"/><path d="M19 44l5-4 5 4 5-4 5 4 5-4"/>']
];
const face = m => `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#33200f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="29" fill="${m[2]}" stroke="none"/>${m[3]}</svg>`;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const parts = s => String(s || '').split('-').map(Number);
const short = s => { const [, m, d] = parts(s); return m && d ? `${m}월 ${d}일` : ''; };
const long = s => { const [y, m, d] = parts(s); return y && m && d ? `${y}년 ${m}월 ${d}일 ${'일월화수목금토'[new Date(y, m - 1, d).getDay()]}요일` : ''; };
const blobUrl = id => Store.url(id);

/* handwriting: each stroke is one SVG path string */
const okStroke = d => typeof d === 'string' && /^M[\dL .-]+$/.test(d);
const inkSvg = (list, w, h, crop) => {
  list = (list || []).filter(okStroke); let vb = `0 0 ${w} ${h}`;
  if (crop) { const n = list.join(' ').match(/\d+/g).map(Number), X = n.filter((_, i) => i % 2 === 0), Y = n.filter((_, i) => i % 2); const a = Math.min(...X) - 14, b = Math.min(...Y) - 14; vb = `${a} ${b} ${Math.max(...X) + 14 - a} ${Math.max(...Y) + 14 - b}`; }
  return `<svg viewBox="${vb}" role="img" aria-label="건후가 손으로 쓴 글씨" preserveAspectRatio="xMinYMid meet"><g class="ink" stroke-width="13" ${crop === 'white' ? 'style="stroke:#fff"' : ''}>${list.map(d => `<path d="${d}"/>`).join('')}</g></svg>`;
};
const hasInk = l => Array.isArray(l) && l.some(okStroke);
const byInk = (b, k) => b[k + 'By'] === 'ink' && hasInk(b[k + 'Ink']);
const titleOf = (b, crop = true) => byInk(b, 'title') ? inkSvg(b.titleInk, 1000, 280, crop) : esc(b.title || '제목 없는 책');
const label = b => b.title || '손글씨 제목 책';
const PLAIN = ['#7c9bb5', '#c97a62', '#8aa379', '#a288b0', '#d0a05c'];
const cover = b => blobUrl(b.cover) ? `<img src="${blobUrl(b.cover)}" alt="" loading="lazy">` : `<span class="plain" style="background:${PLAIN[+String(b.id).slice(-3) % 5 || 0]}">${titleOf(b, 'white')}</span>`;

/* ---------- saved data ---------- */
let books = [], gifts = {}, loaded = false, dead = '';
const rows = d => Object.entries(d).map(([id, v]) => ({ ...v, id })).sort((a, b) => a.id < b.id ? -1 : 1);
const ready = Store.boot.then(() => {
  loaded = true;
  Store.watch('gifts', d => { gifts = { ...d }; home(); });
  Store.watch('words', d => { words = rows(d); drawWords(); });
  Store.watch('books', d => { books = rows(d); home(); if (!$('view').hidden) show(cur); });
}).catch(() => { dead = '이 창에서는 기록을 저장할 수 없어요. 개인정보 보호 창이면 보통 창에서 다시 열어 주세요.'; home(); });

/* ---------- gems: one per book ---------- */
const ring = (n, rx, ry, a = 0) => Array.from({ length: n }, (_, i) => [50 + rx * Math.sin(a + i * 2 * Math.PI / n), 50 - ry * Math.cos(a + i * 2 * Math.PI / n)]);
const CUTS = [ring(8, 44, 44, Math.PI / 8), [[28, 18], [72, 18], [94, 42], [50, 92], [6, 42]], [[32, 6], [68, 6], [84, 22], [84, 78], [68, 94], [32, 94], [16, 78], [16, 22]], [[50, 4], [68, 34], [82, 58], [76, 82], [50, 95], [24, 82], [18, 58], [32, 34]], ring(6, 45, 45)];
const TONES = ['#d9694f', '#6f9fc4', '#7fa36a', '#a585bd', '#e0a64a', '#e08fa0', '#64aaa5', '#d98a55', '#7d86c4', '#a9b85c'];
function gem(i, empty) {
  const o = CUTS[i % 5], p = a => a.map(q => q.map(v => v.toFixed(1)).join()).join(' ');
  if (empty) return `<svg class="gem" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${p(o)}" fill="#ecd9c1" stroke="#d3b797" stroke-width="4" stroke-dasharray="9 7" stroke-linejoin="round"/></svg>`;
  const mx = o.reduce((s, q) => s + q[0], 0) / o.length, my = o.reduce((s, q) => s + q[1], 0) / o.length, t = o.map(q => [mx + (q[0] - mx) * .56, my + (q[1] - my) * .56]);
  const sides = o.map((q, k) => { const j = (k + 1) % o.length, dx = (q[0] + o[j][0]) / 2 - mx, dy = (q[1] + o[j][1]) / 2 - my, l = (-dx * .6 - dy * .8) / Math.hypot(dx, dy); return `<polygon points="${p([q, o[j], t[j], t[k]])}" fill="${l > 0 ? '#fff' : '#000'}" opacity="${(l > 0 ? l * .55 : -l * .3).toFixed(2)}"/>`; }).join('');
  return `<svg class="gem" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${p(o)}" fill="${TONES[i % 10]}"/>${sides}<polygon points="${p(t)}" fill="#fff" opacity=".2"/><polygon points="${p([t[t.length - 1], t[0], [mx + 4, my], [mx - 12, my + 8]])}" fill="#fff" opacity=".45"/></svg>`;
}
const box = open => `<svg viewBox="0 0 120 120" aria-hidden="true" style="display:block;width:100%"><path d="M16 52h88v54a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6z" fill="#d47a5c"/><path d="M60 52h44v54a6 6 0 0 1-6 6H60z" fill="#b96146"/><path d="M50 52h20v60H50z" fill="#b9cba8"/><g ${open ? 'transform="rotate(-9 14 46) translate(0 -10)"' : ''}><rect x="10" y="34" width="100" height="22" rx="6" fill="#df8d70"/><path d="M50 34h20v22H50z" fill="#cddabf"/><path d="M60 34C44 34 28 28 32 16s24-4 28 18c4-22 24-30 28-18s-12 18-28 18z" fill="none" stroke="#b9cba8" stroke-width="8" stroke-linejoin="round"/></g></svg>`;

/* ---------- clay pictures ---------- */
const star = (x, y, r, o = 1) => `<path d="M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z" fill="#ecc893" stroke="#ecc893" stroke-width="3" stroke-linejoin="round" opacity="${o}"/>`;
/* the open book: cover photo on the left page, the drawing on the right */
function bookArt(b, plain) {
  const L = 'M206 78C168 52 120 44 76 47Q67 48 67 56L63 244Q63 252 71 252C122 249 170 257 206 284Z', R = 'M214 78C252 52 300 44 344 47Q353 48 353 56L357 244Q357 252 349 252C298 249 250 257 214 284Z';
  const c = b && blobUrl(b.cover), a = b && blobUrl(b.art), lines = (x, y, n) => Array.from({ length: n }, (_, i) => `<path d="M${x} ${y + i * 20}h${i === n - 1 ? 60 : 98}" stroke="#e6d3b8" stroke-width="5" stroke-linecap="round"/>`).join('');
  const left = !b ? (plain ? '' : `<g transform="translate(131 146)" fill="none" stroke="#c9785b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M-38-20h16l9-14h26l9 14h16v50h-76z"/><circle cy="5" r="14"/></g>`)
    : c ? `<image href="${c}" x="83" y="69" width="112" height="150" preserveAspectRatio="xMidYMid slice"/>` : `<rect x="83" y="69" width="112" height="150" rx="6" fill="${PLAIN[+String(b.id).slice(-3) % 5 || 0]}"/><foreignObject x="87" y="73" width="104" height="142"><div xmlns="http://www.w3.org/1999/xhtml" style="height:100%;display:grid;place-items:center;text-align:center;color:#fff;font-weight:700;font-size:19px;line-height:1.2;overflow:hidden">${byInk(b, 'title') ? inkSvg(b.titleInk, 1000, 280, 'white') : esc(b.title)}</div></foreignObject>`;
  const right = !b ? '' : a ? `<image href="${a}" x="224" y="76" width="122" height="91.500" preserveAspectRatio="xMidYMid slice"/><rect x="224" y="76" width="122" height="91.500" fill="none" stroke="#ead9c0" stroke-width="2"/>${lines(228, 190, 2)}` : lines(230, 92, 6);
  return `<svg viewBox="0 0 420 330" aria-hidden="true"><ellipse cx="210" cy="306" rx="196" ry="22" fill="url(#gO)"/>
    <path d="M50 66Q36 66 35 80L28 272Q28 288 44 288L176 292Q184 306 210 306T244 292L376 288Q392 288 392 272L385 80Q384 66 370 66Z" fill="url(#gC)"/><path d="M50 69Q39 69 38 81L37 110" fill="none" stroke="#f0b69c" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <path d="M208 92C160 66 100 62 60 66L52 262Q52 272 62 272C120 266 172 272 208 296C244 272 300 266 358 272Q368 272 368 262L360 66C320 62 260 66 208 92Z" fill="#e2c8a4"/><path d="M208 88C164 60 106 56 65 58L58 254Q58 263 67 263C122 258 172 264 208 291C248 264 298 258 353 263Q362 263 362 254L355 58C314 56 252 60 208 88Z" fill="#f0dcbe"/>
    <path d="${L}" fill="url(#gL)"/><path d="${R}" fill="url(#gR)"/><g clip-path="url(#cL)"><g transform="skewY(4) translate(0 -9)">${left}</g></g><g clip-path="url(#cR)"><g transform="skewY(-4) translate(0 20)">${right}</g></g>
    <path d="${L}M214 78C252 52 300 44 344 47" fill="none" stroke="#fffdf7" stroke-width="2"/><path d="M196 74Q207 84 207 100V270Q207 280 206 284V78zM224 74Q213 84 213 100V270Q213 280 214 284V78z" fill="#9a7048" opacity=".16"/>
    <path d="M252 262h28l5 52-17-11-13 13z" fill="url(#gS)"/><path d="M254 264h24" stroke="#d5e2c8" stroke-width="3" stroke-linecap="round"/>
    ${star(322, 18, 14)}${star(22, 132, 11, .85)}${star(404, 170, 9, .8)}<path d="M362 48Q360 36 366 28M364 34Q348 34 347 19 363 18 364 34ZM365 30Q367 16 384 18 383 32 365 30Z" fill="url(#gS)" stroke="#8ba37a" stroke-width="2.500" stroke-linecap="round"/></svg>`;
}
const TAB = {
  home: ['홈', '<path d="M12 22v18a4 4 0 0 0 4 4h24a4 4 0 0 0 4-4V22L28 9z" fill="url(#gW)"/><path d="M28 5L7 23a3 3 0 0 0 4 5L28 13l17 15a3 3 0 0 0 4-5z" fill="url(#gC)"/><path d="M23 44V33a5 5 0 0 1 10 0v11z" fill="url(#gC)"/>'],
  all: ['책장', '<rect x="8" y="7" width="12" height="38" rx="3.500" fill="url(#gS)"/><rect x="21" y="11" width="11" height="34" rx="3.500" fill="url(#gC)"/><rect x="35" y="9" width="11" height="36" rx="3.500" fill="url(#gB)" transform="rotate(-11 40 45)"/><path d="M11 14h6M11 19h6M24 18h5" stroke="#fff6e8" stroke-width="2.500" stroke-linecap="round"/>'],
  read: ['읽어 주기', '<path d="M6 14Q17 8 27 15V44Q17 37 6 42z" fill="url(#gW)" stroke="#d9b48c" stroke-width="1.500"/><path d="M27 15Q32 11 38 11V39Q32 39 27 44z" fill="url(#gB)"/><circle cx="41" cy="18" r="13" fill="url(#gC)"/><path d="M35 15.500v5h3l4 3.500V12l-4 3.500zM45.500 15q2 3 0 6" fill="#fff6e8" stroke="#fff6e8" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>'],
  drawer: ['낱말', '<rect x="14" y="7" width="33" height="26" rx="5" fill="url(#gS)" transform="rotate(7 30 20)"/><rect x="8" y="15" width="36" height="29" rx="5.500" fill="url(#gW)" stroke="#dcb992" stroke-width="1.200"/><path d="M15 25h15M15 32h22" stroke="#c9785b" stroke-width="3.500" stroke-linecap="round"/>']
};
const tabIn = k => `<svg viewBox="0 0 56 50" aria-hidden="true">${TAB[k][1]}</svg>${TAB[k][0]}`;
for (const b of $('tabs').querySelectorAll('[data-t]')) b.innerHTML = tabIn(b.dataset.t); $('readb').innerHTML = tabIn('read');
function tab(k) { hush(); $('all').hidden = k !== 'all'; $('drawer').hidden = k !== 'drawer'; if (k === 'all') list(); if (k === 'drawer') drawWords(); for (const b of $('tabs').querySelectorAll('[data-t]')) { b.classList.toggle('on', b.dataset.t === k); b.dataset.t === k ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); } }
const sndFace = () => { $('snd').innerHTML = ic(Sound.on ? '<path d="M4 9v6h4l5 4V5L8 9zM17 9q2 3 0 6M20 6q4 6 0 12"/>' : '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>'); $('snd').setAttribute('aria-pressed', Sound.on); $('snd').style.opacity = Sound.on ? 1 : .6; };
$('snd').onclick = () => { Sound.toggle(); sndFace(); }; sndFace();
/* a small tap for plain buttons; the ones with a sound of their own stay out of it */
document.addEventListener('click', e => { if (e.target.closest('.tabs button, .moods button, .tb button, .cols button, .round:not(#snd), #prog, .one, .grid button, .alt button') && !e.target.closest('#cp, #cn, #vp, #vn, #snap')) Sound.play('tap'); }, true);
$('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) tab(b.dataset.t); };

/* ---------- home: one big book at a time ---------- */
let at0 = 0, newest = '';
function group() { const n = books.length; for (let c = 1; c * 10 <= n; c++) if (!gifts['g' + c]) return c; return Math.floor(n / 10) + 1; }
function home() {
  const n = books.length, c = group(), have = Math.max(0, Math.min(10, n - (c - 1) * 10));
  $('note').hidden = !dead; $('note').textContent = dead;
  $('shoot').innerHTML = I.cam + '새 책 찍기'; $('readc').innerHTML = $('readd').innerHTML = I.ear + '글자 읽어 주기'; $('resume').innerHTML = I.pen + '쓰던 책 이어서';
  $('resume').hidden = !draftWaiting; $('shoot').hidden = $('alt').hidden = draftWaiting;
  $('prog').innerHTML = `<span class="pt1"><span>보석 모으기</span><span class="num">${have} / 10개</span></span><span class="pt2"><span class="trk"><i style="width:${have * 10}%"></i><u style="left:clamp(14px,${have * 10}%,calc(100% - 14px))"></u></span><span class="present ${have === 10 ? 'ready' : ''}">${box(have === 10)}</span></span><span class="gems">${Array.from({ length: 10 }, (_, i) => gem(i, i >= have)).join('')}</span><p>${!loaded ? (dead ? '' : '책을 꺼내는 중이에요') : have === 10 ? '다 모았어요! 눌러서 엄마한테 선물 받기' : have ? `${10 - have}개만 더 모으면 엄마한테 선물!` : '10개를 모으면 엄마한테 선물!'}</p>`;
  if (!loaded) { $('car').innerHTML = `<div class="one" style="cursor:auto">${bookArt(null, true)}</div>`; arrows(); return; }
  const x = $('car').scrollLeft, top = books[n - 1]?.id || '';
  $('car').innerHTML = n ? books.map(b => { const m = MOODS.find(m => m[0] === b.mood); return `<button class="one" data-b="${esc(b.id)}" aria-label="${esc(label(b))}, ${short(b.date)}">${bookArt(b)}<b>${titleOf(b)}</b><small>${long(b.date)}</small>${m ? `<span class="tag">${face(m)}${m[1]}</span>` : '<span class="tag t">읽었어요</span>'}</button>`; }).reverse().join('')
    : `<label class="one" for="hc">${bookArt(null)}<b>첫 번째 책을 읽었나요?</b><small>책 표지를 찍으면 시작해요</small></label>`;
  $('car').scrollLeft = top === newest ? x : 0; newest = top; arrows();
  if (!$('all').hidden) list();
}
const pitch = () => { const [a, b] = $('car').children; return b ? b.offsetLeft - a.offsetLeft : 1; };
function arrows() { const k = $('car').children.length; at0 = k > 1 ? Math.round($('car').scrollLeft / pitch()) : 0; $('cp').disabled = at0 <= 0; $('cn').disabled = at0 >= k - 1; }
const slide = d => $('car').children[at0 + d]?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
$('car').onscroll = arrows; $('cp').onclick = () => { slide(-1); Sound.play('page'); }; $('cn').onclick = () => { slide(1); Sound.play('page'); };
$('car').onclick = e => { const b = e.target.closest('[data-b]'); if (b) show(b.dataset.b); };
$('prog').onclick = () => loaded && gift(group());
function list() {
  let h = ''; $('at').textContent = `모은 책 ${books.length}권`;
  for (let c = Math.ceil(books.length / 10); c > 0; c--) {
    const g = gifts['g' + c], own = books.slice((c - 1) * 10, c * 10), full = own.length === 10;
    h += `<section class="grp"><h2>${c}번째 보석 모음 ${own.length}개</h2><div class="grid">${own.map((b, i) => `<button data-b="${esc(b.id)}" aria-label="${esc(label(b))}">${gem(i)}<span class="bk">${cover(b)}</span>${short(b.date)}</button>`).join('')}</div>${full ? `<button class="btn go" style="margin-top:18px" data-g="${c}">${g ? '받은 선물 보기' : '엄마한테 선물 받기'}</button>` : ''}</section>`;
  }
  let last = ''; try { last = localStorage.getItem('backup') || ''; } catch {}
  $('aw').innerHTML = (h || `<p class="none">${bookArt(null, true)}아직 꽂힌 책이 없어요.</p>`) + `<section class="keep"><h2>어른이 하는 백업</h2><p>기록은 이 기기에만 있어요. 가끔 파일로 저장해 두세요. ${last ? `마지막 백업은 ${short(last)}이에요.` : '아직 백업한 적이 없어요.'}</p><div><button class="btn" id="bk1" ${books.length ? '' : 'disabled'}>백업 파일 저장</button><label class="btn" for="bk2">백업 불러오기</label></div></section>`;
}
async function saveBackup() {
  const b = $('bk1'); b.disabled = true; b.textContent = '만드는 중';
  try {
    const file = new File([await Store.backup()], `건후 독서록 백업 ${today()}.json`, { type: 'application/json' }), url = URL.createObjectURL(file);
    const done = () => { try { localStorage.setItem('backup', today()); } catch {} dlg.close(); list(); };
    /* a second press keeps the tap that Safari needs before it opens the share sheet */
    ask(`<h2>백업 파일이 준비됐어요</h2><p>파일 앱이나 구글 드라이브에 저장해 두세요.</p>${navigator.canShare?.({ files: [file] }) ? '<button class="btn go" id="b1">공유하기로 저장</button>' : ''}<a class="btn ${navigator.canShare?.({ files: [file] }) ? '' : 'go'}" id="b2" href="${url}" download="${esc(file.name)}">내려받기</a><button class="btn" data-x>닫기</button>`);
    if ($('b1')) $('b1').onclick = () => navigator.share({ files: [file] }).then(done, () => {}); $('b2').onclick = () => setTimeout(done, 400);
  } catch { ask('<h2>백업 파일을 만들지 못했어요</h2><p>다시 한번 해 주세요.</p><button class="btn" data-x>닫기</button>'); }
  list();
}
$('bk2').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { await ready; const n = await Store.restore(await f.text()); ask(`<h2>책 ${n}권을 불러왔어요</h2><p>책장에 다 꽂혔어요.</p><button class="btn go" data-x>좋아요</button>`); }
  catch { ask('<h2>불러오지 못했어요</h2><p>건후 독서록에서 저장한 백업 파일인지 봐 주세요.</p><button class="btn" data-x>닫기</button>'); }
};
$('aw').onclick = e => { const t = e.target.closest('button'); if (t?.id === 'bk1') saveBackup(); else if (t?.dataset.b) show(t.dataset.b); else if (t?.dataset.g) gift(+t.dataset.g); };

/* ---------- a finished book ---------- */
let cur = null;
/* a whole book on one page: used for finished books and for the last step */
function sheetOf(b, live) {
  const m = MOODS.find(m => m[0] === b.mood), own = words.filter(v => v.book === b.id), go = i => live ? ` data-go="${i}"` : '', gap = (i, t) => live ? `<button class="empty" data-go="${i}">${t}</button>` : '';
  const pic = live ? live.art : blobUrl(b.art), front = live ? (live.cover ? `<img src="${live.cover}" alt="">` : cover({ ...b, cover: '' })) : cover(b);
  const note = byInk(b, 'note') ? `<div class="nt i">${inkSvg(b.noteInk, 1000, 320)}</div>` : b.noteBy !== 'ink' && b.note ? `<div class="nt">${esc(b.note)}</div>` : '';
  return `<article class="spread"><div class="a"${go(0)}><div class="bk">${front}</div><div><div class="day">${long(b.date)}</div><h2>${titleOf(b)}</h2>${m ? `<div class="mo">${face(m)}${m[1]}</div>` : ''}</div></div>
    ${pic ? `<div class="b"${go(1)}><img class="pic" src="${pic}" alt="건후가 그린 장면"></div>` : live ? `<div class="b">${gap(1, '그림 그리러 가기')}</div>` : ''}
    ${note ? `<div class="c"${go(2)}>${note}</div>` : live ? `<div class="c">${gap(2, '한마디 쓰러 가기')}</div>` : ''}
    ${own.length ? `<div class="d"><div class="lab"><span>새로 알게 된 낱말</span></div><div class="cards" style="margin-top:0">${own.map(wcard).join('')}</div></div>` : ''}</article>`;
}
function show(id) {
  const i = books.findIndex(b => b.id === id); if (i < 0) { $('view').hidden = true; return; }
  const b = books[i]; cur = id;
  $('vt').textContent = `${i + 1}번째 책`; $('vp').disabled = !i; $('vn').disabled = i === books.length - 1;
  $('vw').innerHTML = sheetOf(b) + `
    <div class="acts"><button class="btn" id="vedit">${I.pen}고치기</button><button class="btn" id="vdel">${I.bin}지우기</button></div>`;
  $('view').hidden = false;
  $('vedit').onclick = () => edit(b); $('vdel').onclick = () => gate('이 책을 지울까요?', () => remove(b));
}
for (const [k, v] of Object.entries({ vx: 'x', rx: 'x', cx: 'x', edx: 'x', vp: 'back', vn: 'fwd', cp: 'back', cn: 'fwd', zo: 'minus', zi: 'plus', zr: 'rot' })) $(k).innerHTML = I[v];
$('vx').onclick = () => $('view').hidden = true;
const hop = d => { const b = books[books.findIndex(b => b.id === cur) + d]; if (b) { Sound.play('page'); show(b.id); $('vw').scrollTop = 0; } };
$('vp').onclick = () => hop(-1); $('vn').onclick = () => hop(1);
addEventListener('keydown', e => {
  if (!$('ed').hidden || $('dlg').open) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!$('view').hidden) { if (d) hop(d); if (e.key === 'Escape') $('view').hidden = true; } else if (!$('all').hidden) { if (e.key === 'Escape') tab('home'); } else if (d) slide(d);
});

/* ---------- dialogs: gift, grown-up check, delete ---------- */
const dlg = $('dlg');
const ask = h => { dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); dlg.querySelectorAll('[data-x]').forEach(b => b.onclick = () => dlg.close()); };
function gate(title, then) {
  const a = 6 + Math.random() * 4 | 0, b = 6 + Math.random() * 4 | 0;
  ask(`<h2>${title}</h2><p>어른만 할 수 있어요. ${a} × ${b} = ?</p><form><input class="field" id="gq" inputmode="numeric" autocomplete="off" aria-label="${a} 곱하기 ${b}의 답"><button class="btn go">확인</button></form><button class="btn" data-x>닫기</button>`);
  dlg.querySelector('form').onsubmit = e => { e.preventDefault(); if (+$('gq').value === a * b) then(); else { $('gq').value = ''; $('gq').placeholder = '다시 해 보세요'; } };
}
async function remove(b) {
  ask(`<h2>정말 지울까요?</h2><p>표지와 그림도 함께 사라지고, 되돌릴 수 없어요.</p><button class="btn bad" id="yes">지우기</button><button class="btn" data-x>그만두기</button>`);
  $('yes').onclick = async () => {
    $('yes').disabled = true;
    try { await Store.del('books', b.id); dlg.close(); $('view').hidden = true; for (const k of [b.cover, b.art]) if (k) Store.delFile(k).catch(() => {}); }
    catch { ask('<h2>지우지 못했어요</h2><p>다시 한번 해 주세요.</p><button class="btn" data-x>닫기</button>'); }
  };
}
function gift(c) {
  const g = gifts['g' + c], n = Math.max(0, Math.min(10, books.length - (c - 1) * 10));
  if (g) ask(`<div class="big">${box(1)}</div><h2>${c}번째 선물</h2><p>${long(g.date)}에 받았어요.<br>${esc(g.what)}</p><button class="btn go" data-x>좋아요</button><button class="btn" id="par">엄마가 고치기</button>`);
  else if (n === 10) ask(`<div class="big">${box(1)}</div><h2>보석 10개를 다 모았어요!</h2><p>엄마한테 이 화면을 보여 주고 선물을 받아요.</p><button class="btn go" id="par">엄마가 선물 주기</button><button class="btn" data-x>닫기</button>`);
  else return ask(`<div class="big">${box()}</div><h2>보석 ${10 - n}개만 더!</h2><p>책을 한 권 기록하면 보석을 하나 받아요. 10개를 모으면 엄마한테 선물을 받아요.</p><button class="btn go" data-x>알겠어요</button>`);
  $('par').onclick = () => gate('선물 기록하기', () => {
    ask(`<h2>${c}번째 선물</h2><form><label class="l" for="gw">어떤 선물을 줬나요?</label><input class="field" id="gw" maxlength="60" value="${esc(g?.what)}" placeholder="예: 새 그림책 한 권" required><button class="btn go">선물 줬어요</button></form>${g ? '<button class="btn" id="un">아직 안 준 것으로 되돌리기</button>' : ''}<button class="btn" data-x>닫기</button>`);
    const put = async f => { try { await f(); return true; } catch { ask('<h2>저장하지 못했어요</h2><p>다시 한번 해 주세요.</p><button class="btn" data-x>닫기</button>'); } };
    dlg.querySelector('form').onsubmit = async e => { e.preventDefault(); const what = $('gw').value.trim(); if (what && await put(() => Store.set('gifts', 'g' + c, { what, date: g?.date || today() }))) { party(); Sound.play('gift'); gifts['g' + c] = { what, date: g?.date || today() }; gift(c); } };
    if (g) $('un').onclick = async () => { if (await put(() => Store.del('gifts', 'g' + c))) dlg.close(); };
  });
}
function party() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for (let i = 0; i < 50; i++) { const b = document.createElement('i'); b.className = 'bit'; b.style.cssText = `left:${Math.random() * 100}vw;background:${['#d47a5c', '#93ab82', '#e9bf72', '#8fb0c8', '#f3d6bf'][i % 5]};--x:${Math.random() * 160 - 80}px;animation-delay:${Math.random() * .7}s`; (dlg.open ? dlg : document.body).append(b); setTimeout(() => b.remove(), 3200); }
}

/* ---------- unfinished page kept on this device ---------- */
let draftWaiting = false;
const store = (mode, fn) => new Promise((ok, no) => { const o = indexedDB.open('dokseorok', 1); o.onupgradeneeded = () => o.result.createObjectStore('d'); o.onerror = no; o.onsuccess = () => { const r = fn(o.result.transaction('d', mode).objectStore('d')); r.onsuccess = () => { ok(r.result); o.result.close(); }; r.onerror = no; }; });
const keep = () => { const { ...c } = D; return store('readwrite', s => s.put(c, 'draft')).catch(() => {}); };
const drop = () => { draftWaiting = false; return store('readwrite', s => s.delete('draft')).catch(() => {}); };
const flag = v => { try { v ? sessionStorage.setItem('open', '1') : sessionStorage.removeItem('open'); } catch {} };
let kt; const soon = () => { clearTimeout(kt); kt = setTimeout(keep, 500); };

/* ---------- editor: everything about one book on one spread ---------- */
let D = null, busy = false, covDirty = false, artDirty = false;
let seenAt = 0;
const dots = e => { const l = e.getCoalescedEvents?.(), a = (l?.length ? l : [e]).filter(q => q.timeStamp > seenAt); if (a.length) seenAt = a.at(-1).timeStamp; return a; };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cov = mk(600, 800), art = mk(1200, 900), cx = cov.getContext('2d'), ax = art.getContext('2d', { willReadFrequently: true });
const blobOf = (c, t, q) => new Promise(ok => c.toBlob(ok, t, q));
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const fromBlob = async b => { const u = URL.createObjectURL(b); try { return await picture(u); } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); } };
const fromId = async id => { const r = await fetch(blobUrl(id)); if (!r.ok) throw r; return r.blob(); };
let how = 'ink'; try { how = localStorage.getItem('how') || 'ink'; } catch {}
const blank = () => ({ id: 'b' + Date.now(), fresh: true, date: null, title: '', titleInk: [], titleBy: how, note: '', noteInk: [], noteBy: how, mood: '' });

async function edit(b) {
  if (draftWaiting) return ask('<h2>쓰던 책이 있어요</h2><p>쓰던 책을 먼저 끝내고 고쳐 주세요.</p><button class="btn go" data-x>알겠어요</button>');
  const d = { titleInk: [], noteInk: [], title: '', note: '', titleBy: 'text', noteBy: 'text', mood: '', ...structuredClone(b), fresh: false, was: { cover: b.cover || '', art: b.art || '' } };
  try { if (b.cover) d.coverB = await fromId(b.cover); if (b.art) d.artB = await fromId(b.art); }
  catch { return ask('<h2>그림을 불러오지 못했어요</h2><p>다시 한번 눌러 주세요.</p><button class="btn" data-x>닫기</button>'); }
  open(d);
}
async function open(d, file) {
  D = d; src = null; hist = []; fut = []; covDirty = artDirty = false; oops();
  ax.fillStyle = '#fff'; ax.fillRect(0, 0, 1200, 900);
  if (file) try { await setPhoto(file); covDirty = true; } catch { oops('이 사진은 열 수 없어요. 다시 찍어 주세요.'); }
  else if (D.coverB) try { await setPhoto(D.coverB); } catch {}
  if (D.artB) try { ax.drawImage(await fromBlob(D.artB), 0, 0, 1200, 900); } catch {}
  $('dt').max = today(); $('dt').value = D.date || today();
  moods(); writer($('wt'), 'title', 280, '책 제목', 1); writer($('wn'), 'note', 320, '한 줄이나 두 줄로 써요', 2); artStep(); face0(); $('nw').value = ''; drawWords();
  $('ed').hidden = false; flag(1); await go(D.step ?? (D.fresh ? 0 : 4));
}
/* taking the photo opens the book straight away */
/* ---------- camera inside the app; the device's own picker is the fallback ---------- */
let pass = false, stream = null, camFor = '', still = null, camId = 0;
const COVER = ['hc', 'fc'], take = {};
const isCover = () => COVER.includes(camFor);
for (const f of COVER) $(f).onclick = e => { if (pass) { pass = false; return; } e.preventDefault(); shoot(f); };
const lights = () => { camId++; stream?.getTracks().forEach(t => t.stop()); stream = null; $('vid').srcObject = null; };
const box34 = r => { const h = Math.min(.94, .94 * r / .75), w = h * .75 / r; return [(1 - w) / 2, (1 - h) / 2, w, h]; };
function frame() { const v = $('vid'), r = v.videoWidth / v.videoHeight || .75, b = box34(r); $('fr').style.setProperty('--r', r); $('gd').hidden = !isCover() || !!still; $('gd').style.cssText = `left:${b[0] * 100}%;top:${b[1] * 100}%;width:${b[2] * 100}%;height:${b[3] * 100}%`; }
$('vid').onresize = $('vid').onloadedmetadata = frame;
async function shoot(f) {
  camFor = f; lights(); const me = camId; still?.remove(); still = null;
  $('ct').textContent = '노란 칸에 표지를 맞춰요';
  $('cmsg').hidden = true; $('fr').hidden = false; frame();
  $('cf').innerHTML = '<button id="snap" aria-label="찍기" disabled></button>'; $('snap').onclick = click;
  if (!$('cam').open) $('cam').showModal();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw 0;
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1920 } } });
    if (me !== camId || !$('cam').open) return s.getTracks().forEach(t => t.stop());
    stream = s; $('vid').srcObject = s; await $('vid').play().catch(() => {}); if ($('snap')) $('snap').disabled = false;
  } catch (e) {
    if (me !== camId || !$('cam').open) return;
    $('fr').hidden = true; $('cmsg').hidden = false; $('ct').textContent = '카메라가 안 켜져요';
    $('cmsg').innerHTML = e?.name === 'NotFoundError' ? '이 기기에서 카메라를 찾지 못했어요.' : '카메라를 쓰도록 허락해 주세요.<small>어른께: 아이패드 설정의 Safari에서 카메라를 "허용"이나 "묻기"로 바꾼 다음 "다시 켜 보기"를 눌러 주세요.</small>';
    $('cf').innerHTML = `<label class="btn" for="${f}" id="alb">사진첩에서 고르기</label><button class="btn" id="tr">다시 켜 보기</button>`;
    $('alb').onclick = () => pass = true; $('tr').onclick = () => shoot(f);
  }
}
function click() {
  const v = $('vid'), W = v.videoWidth, H = v.videoHeight; if (!W) return;
  Sound.play('shutter'); still = mk(W, H); still.getContext('2d').drawImage(v, 0, 0); $('fr').append(still); v.pause(); frame();
  $('ct').textContent = '잘 나왔나요?';
  $('cf').innerHTML = '<button class="btn" id="re">다시 찍기</button><button class="btn go" id="use">사용하기</button>';
  $('re').onclick = () => shoot(camFor);
  $('use').onclick = async () => {
    $('use').disabled = true; let c = still; const f = camFor;
    if (isCover()) { const b = box34(W / H), w = b[2] * W | 0, h = b[3] * H | 0; c = mk(w, h); c.getContext('2d').drawImage(still, b[0] * W, b[1] * H, w, h, 0, 0, w, h); }
    const file = await blobOf(c, 'image/jpeg', .92); $('cam').close(); take[f](file);
  };
}
$('cam').onclose = () => { lights(); still?.remove(); still = null; };
$('cx').onclick = () => $('cam').close();
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (stream && !still) $('cam').close(); else lights(); } });
const from = (f, fn) => { take[f] = fn; $(f).onchange = e => { const file = e.target.files[0]; e.target.value = ''; if (!file) return; if ($('cam').open) $('cam').close(); fn(file); }; };

for (const f of ['hc', 'ha']) from(f, file => { if (!D) open(blank(), file); });
$('nophoto').onclick = () => open(blank());
$('resume').onclick = async () => { const d = await store('readonly', s => s.get('draft')).catch(() => null); if (d) open(d); else { draftWaiting = false; home(); } };
const shut = () => { clearTimeout(kt); $('photo').close(); $('ed').hidden = true; D = null; flag(0); home(); };
$('edx').onclick = async () => {
  if (busy) return; await flush();
  const some = D.coverB || D.artB || D.title || hasInk(D.titleInk) || D.note || hasInk(D.noteInk);
  if (!some) { await drop(); return shut(); }
  if (!D.fresh) { ask('<h2>고치기를 그만할까요?</h2><p>지금 고친 것은 저장되지 않아요.</p><button class="btn go" data-x>계속 고치기</button><button class="btn" id="q">그만하기</button>'); $('q').onclick = async () => { dlg.close(); await drop(); shut(); }; return; }
  ask('<h2>잠깐 쉴까요?</h2><p>지금까지 한 것은 이 기기에 남아 있어요.</p><button class="btn go" id="q">나중에 이어서 하기</button><button class="btn" id="z">이 기록 버리기</button><button class="btn" data-x>계속 하기</button>');
  $('q').onclick = async () => { dlg.close(); await keep(); draftWaiting = true; shut(); };
  $('z').onclick = async () => { dlg.close(); await drop(); shut(); };
};
/* one thing per page; the last page gathers everything */
const STEPS = ['제목', '그림', '한마디', '낱말', '모아 보기']; let step = 0, urls = [];
const did = i => [titled(), D.artB || artDirty, D.mood || (D.noteBy === 'ink' ? hasInk(D.noteInk) : D.note.trim()), words.some(v => v.book === D.id), false][i];
function chips() { $('steps').innerHTML = STEPS.map((n, i) => `<button data-i="${i}" class="${i === step ? 'on' : did(i) ? 'ok' : ''}" ${i === step ? 'aria-current="step"' : ''}>${n}</button>`).join(''); }
async function go(i) {
  if (!busy && i !== step && !$('ed').hidden) Sound.play('page');
  if (busy) return; if (i === 4 && !titled()) { i = 0; oops('책 제목을 써 주세요.'); } else oops();
  await flush(); if (!D) return; step = D.step = i; $('ed').dataset.s = i; chips(); $('edw').scrollTop = 0; document.activeElement?.blur();
  $('back').hidden = !i; $('next').hidden = i === 4; $('save').hidden = i !== 4; $('next').textContent = i === 3 ? '모아 보기' : '다음'; urls.forEach(u => URL.revokeObjectURL(u)); urls = []; $('sum').innerHTML = '';
  if (i === 4) { gather(); } keep();
}
function gather() {
  const u = b => { if (!b) return ''; const x = URL.createObjectURL(b); urls.push(x); return x; };
  $('sum').innerHTML = '<h2 class="ask">다 모았어요! 한번 볼까요?</h2>' + sheetOf({ ...D, date: D.date || today() }, { cover: u(D.coverB), art: u(D.artB) });
}
$('steps').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
$('back').onclick = () => go(step - 1);
$('next').onclick = () => { if (step === 0 && !titled()) return oops('책 제목을 써 주세요.'); go(step + 1); };
$('sum').onclick = e => { const g = e.target.closest('[data-go]'); if (g) go(+g.dataset.go); };
const titled = () => D.titleBy === 'ink' ? hasInk(D.titleInk) : D.title.trim();
const oops = t => { if (t) Sound.play('oops'); $('err').hidden = !t; $('err').textContent = t || ''; };
/* turn canvases into files so an unfinished book survives */
async function flush() {
  if (covDirty) { covDirty = false; D.coverB = await blobOf(cov, 'image/jpeg', .85); D.cover = ''; }
  if (artDirty) { artDirty = false; D.artB = await blobOf(art, 'image/png'); D.art = ''; }
  await keep();
}
$('dt').onchange = e => { D.date = e.target.value || null; soon(); };
function moods() { $('md').innerHTML = MOODS.map(m => `<button data-m="${m[0]}" aria-pressed="${D.mood === m[0]}" class="${D.mood === m[0] ? 'on' : ''}">${face(m)}${m[1]}</button>`).join(''); }
$('md').onclick = e => { const b = e.target.closest('button'); if (!b) return; D.mood = D.mood === b.dataset.m ? '' : b.dataset.m; moods(); chips(); soon(); };

/* cover: shown on the page, adjusted in its own window */
let src = null, px = 0, py = 0, pz = 1;
function face0() {
  $('fixc').textContent = src ? '표지 맞추기' : '표지 찍기';
  if (src) { cov.style.cssText = 'width:100%;height:100%;display:block'; $('cv').replaceChildren(cov); }
  else $('cv').innerHTML = `<span class="plain" style="background:#c9ab8c">${I.cam}</span>`;
}
$('fixc').onclick = () => { if (busy) return; if (!src) return $('fc').click(); cov.style.cssText = ''; $('ph').append(cov); $('photo').showModal(); };
$('photo').onclose = async () => { if (!D) return; face0(); await flush(); };
$('pok').onclick = () => $('photo').close();
for (const f of ['fc', 'fa']) from(f, async file => { if (!D) return; try { await setPhoto(file); covDirty = true; if (!$('photo').open) { face0(); await flush(); } } catch { $('photo').close(); oops('이 사진은 열 수 없어요. 다른 사진으로 해 주세요.'); } });
$('zi').onclick = () => zoom(1.15); $('zo').onclick = () => zoom(1 / 1.15);
$('zr').onclick = () => { const c = mk(src.height, src.width), x = c.getContext('2d'); x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(src, 0, 0); src = c; fit(); touched(); };
const touched = () => { paint(); covDirty = true; };
async function setPhoto(b) {
  const i = await fromBlob(b), k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight));
  const c = mk(Math.max(1, i.naturalWidth * k | 0), Math.max(1, i.naturalHeight * k | 0)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); src = c; fit(); paint();
}
const fit = () => { pz = Math.max(600 / src.width, 800 / src.height); px = 300; py = 400; };
function paint() {
  const lo = Math.min(600 / src.width, 800 / src.height), W = src.width * (pz = Math.max(lo, Math.min(lo * 12, pz))), H = src.height * pz;
  px = Math.max(Math.min(300, 600 - W / 2), Math.min(Math.max(300, W / 2), px)); py = Math.max(Math.min(400, 800 - H / 2), Math.min(Math.max(400, H / 2), py));
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, 600, 800); cx.drawImage(src, px - W / 2, py - H / 2, W, H);
}
const zoom = k => { px = 300 + (px - 300) * k; py = 400 + (py - 400) * k; pz *= k; touched(); };
const fing = new Map();
cov.onpointerdown = e => { cov.setPointerCapture(e.pointerId); fing.set(e.pointerId, [e.clientX, e.clientY]); };
cov.onpointermove = e => {
  if (!fing.has(e.pointerId)) return; const s = 600 / cov.clientWidth, a = fing.get(e.pointerId), other = [...fing].find(([k]) => k !== e.pointerId)?.[1], now = [e.clientX, e.clientY], half = other ? 2 : 1;
  px += (now[0] - a[0]) * s / half; py += (now[1] - a[1]) * s / half;
  if (other) { const d = p => Math.hypot(p[0] - other[0], p[1] - other[1]) || 1; const k = d(now) / d(a); px = 300 + (px - 300) * k; py = 400 + (py - 400) * k; pz *= k; }
  fing.set(e.pointerId, now); touched();
};
cov.onpointerup = cov.onpointercancel = e => fing.delete(e.pointerId);

/* title and note: by hand or keyboard */
function writer(el, k, h, ph, rows) {
  const ink = D[k + 'By'] === 'ink', arr = D[k + 'Ink'];
  const base = rows > 1 ? [150, 300] : [230];
  el.innerHTML = `<div class="lab"><span>${rows > 1 ? '한마디' : '책 제목'}</span>${ink ? `<button class="tl" data-u aria-label="한 획 지우기">${I.undo}</button><button class="tl" data-c aria-label="모두 지우기">${I.bin}</button>` : ''}<button class="tl" data-s aria-label="${ink ? '키보드로 쓰기' : '손으로 쓰기'}">${ink ? I.key + '<b>키보드</b>' : I.pen + '<b>손글씨</b>'}</button></div>` + (ink
    ? `<div class="pad"><svg viewBox="0 0 1000 ${h}" role="img" aria-label="${ph}">${base.map(y => `<path d="M30 ${y}H970" stroke="#eadcc9" stroke-width="4"/>`).join('')}<g class="ink" stroke-width="13"></g></svg></div>`
    : rows > 1 ? `<textarea class="field" id="t-${k}" rows="2" maxlength="80" placeholder="${ph}" aria-label="${ph}"></textarea>` : `<input class="field" id="t-${k}" maxlength="60" placeholder="${ph}" aria-label="${ph}" autocomplete="off">`);
  el.querySelector('[data-s]').onclick = () => { D[k + 'By'] = how = ink ? 'text' : 'ink'; try { localStorage.setItem('how', how); } catch {} writer(el, k, h, ph, rows); soon(); };
  if (!ink) { const f = $('t-' + k); f.value = D[k]; f.oninput = () => { D[k] = f.value; oops(); chips(); soon(); }; return; }
  const svg = el.querySelector('.pad svg'), g = svg.querySelector('.ink'), u = el.querySelector('[data-u]'), c = el.querySelector('[data-c]');
  const add = d => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); g.append(p); return p; };
  arr.filter(okStroke).forEach(add);
  let id = null, p, d, lx, ly, pen = 0;
  const at = e => { const r = svg.getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(1000, (e.clientX - r.left) / r.width * 1000))), Math.round(Math.max(0, Math.min(h, (e.clientY - r.top) / r.height * h)))]; };
  svg.onpointerdown = e => {
    if (e.pointerType === 'touch' && Date.now() - pen < 4000) return;
    if (e.pointerType === 'pen') { pen = Date.now(); if (id !== null) { p.remove(); id = null; } }
    if (id !== null) return; e.preventDefault(); id = e.pointerId; svg.setPointerCapture(id); [lx, ly] = at(e); d = `M${lx} ${ly}L${lx} ${ly}`; p = add(d);
  };
  svg.onpointermove = e => { if (e.pointerId !== id) return; if (e.pointerType === 'pen') pen = Date.now(); for (const q of dots(e)) { const [x, y] = at(q); if (Math.hypot(x - lx, y - ly) < 4) continue; d += `L${x} ${y}`; lx = x; ly = y; } p.setAttribute('d', d); };
  svg.onpointerup = svg.onpointercancel = e => { if (e.pointerId !== id) return; id = null; arr.push(d); oops(); chips(); soon(); };
  u.onclick = () => { arr.pop(); g.lastChild?.remove(); soon(); }; c.onclick = () => { arr.length = 0; g.replaceChildren(); soon(); };
}
/* drawing */
const COLS = ['#33200f', '#dd3230', '#f5822a', '#ffd02e', '#6cbf3f', '#1d7a4a', '#5bbdf0', '#1f5fd0', '#8a4fc7', '#f58bb5', '#f7cfa8', '#9b5c2e'];
const COLN = ['검정', '빨강', '주황', '노랑', '연두', '초록', '하늘', '파랑', '보라', '분홍', '살구', '갈색'];
let tool = 'pen', col = COLS[0], size = 14, hist = [], fut = [], aid = null, last = null, penAt = 0;
function artStep() {
  $('cs').innerHTML = COLS.map((c, i) => `<button style="background:${c}" data-c="${c}" aria-label="${COLN[i]}"></button>`).join('');
  $('tb').innerHTML = `<button data-t="pen" aria-label="그리기">${I.pen}<span>그리기</span></button><button data-t="fill" aria-label="색 채우기">${I.fill}<span>채우기</span></button><button data-t="rub" aria-label="지우개">${I.rub}<span>지우개</span></button>${[6, 14, 34].map((s, i) => `<button data-s="${s}" aria-label="${['얇게', '보통', '굵게'][i]}"><i style="width:${7 + i * 7}px;height:${7 + i * 7}px"></i></button>`).join('')}<button data-a="undo" aria-label="되돌리기">${I.undo}</button><button data-a="redo" aria-label="다시 하기">${I.redo}</button><button data-a="clear" aria-label="그림 모두 지우기">${I.bin}</button>`;
  $('sh').append(art); marks();
  $('cs').onclick = e => { const c = e.target.dataset.c; if (c) { col = c; if (tool === 'rub') tool = 'pen'; marks(); } };
  $('tb').onclick = e => {
    const d = e.target.closest('button')?.dataset; if (!d) return;
    if (d.t) tool = d.t; if (d.s) { size = +d.s; if (tool === 'fill') tool = 'pen'; }
    if (d.a === 'undo' && hist.length) { fut.push(shot()); ax.putImageData(hist.pop(), 0, 0); drawn(); }
    if (d.a === 'redo' && fut.length) { hist.push(shot()); ax.putImageData(fut.pop(), 0, 0); drawn(); }
    if (d.a === 'clear') { snap(); ax.fillStyle = '#fff'; ax.fillRect(0, 0, 1200, 900); drawn(); }
    marks();
  };
}
const shot = () => ax.getImageData(0, 0, 1200, 900);
const snap = () => { hist.push(shot()); if (hist.length > 12) hist.shift(); fut = []; };
const drawn = () => { artDirty = true; clearTimeout(kt); kt = setTimeout(() => { if (D && aid === null && !busy) flush(); }, 700); };
function marks() {
  if (!$('tb')) return;
  for (const b of $('cs').children) b.classList.toggle('on', b.dataset.c === col && tool !== 'rub');
  for (const b of $('tb').children) { const d = b.dataset; b.classList.toggle('on', d.t === tool || (+d.s === size && tool !== 'fill')); if (d.a === 'undo') b.disabled = !hist.length; if (d.a === 'redo') b.disabled = !fut.length; }
}
const ap = e => { const r = art.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1200, (e.clientY - r.top) / r.height * 900]; };
const seg = (a, b) => { ax.strokeStyle = tool === 'rub' ? '#fff' : col; ax.lineWidth = tool === 'rub' ? size * 2 : size; ax.lineCap = ax.lineJoin = 'round'; ax.beginPath(); ax.moveTo(...a); ax.lineTo(...b); ax.stroke(); };
art.onpointerdown = e => {
  if (busy || (e.pointerType === 'touch' && Date.now() - penAt < 4000)) return;
  if (e.pointerType === 'pen') { penAt = Date.now(); if (aid !== null) { ax.putImageData(hist.pop(), 0, 0); aid = null; } }
  if (aid !== null) return; e.preventDefault();
  const p = ap(e); snap();
  if (tool === 'fill') { flood(p[0] | 0, p[1] | 0); drawn(); marks(); return; }
  aid = e.pointerId; art.setPointerCapture(aid); last = p; seg(p, [p[0] + .1, p[1]]);
};
art.onpointermove = e => { if (e.pointerId !== aid) return; if (e.pointerType === 'pen') penAt = Date.now(); for (const q of dots(e)) { const p = ap(q); seg(last, p); last = p; } };
art.onpointerup = art.onpointercancel = e => { if (e.pointerId !== aid) return; aid = null; drawn(); marks(); };
function flood(x, y) {
  const W = 1200, H = 900; if (x < 0 || y < 0 || x >= W || y >= H) return;
  const im = shot(), a = im.data, s = (y * W + x) * 4, R = a[s], G = a[s + 1], B = a[s + 2], c = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16));
  const seen = new Uint8Array(W * H), q = [y * W + x]; seen[q[0]] = 1;
  const same = i => Math.abs(a[i * 4] - R) + Math.abs(a[i * 4 + 1] - G) + Math.abs(a[i * 4 + 2] - B) < 90;
  while (q.length) { const i = q.pop(), X = i % W; for (const j of [X ? i - 1 : -1, X < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !seen[j] ) { if (same(j)) { seen[j] = 1; q.push(j); } else seen[j] = 2; } }
  for (let i = 0; i < W * H; i++) if (seen[i]) { a[i * 4] = c[0]; a[i * 4 + 1] = c[1]; a[i * 4 + 2] = c[2]; }
  ax.putImageData(im, 0, 0);
}

/* ---------- the front door ---------- */
let entered = false;
const shutIntro = () => $('intro')?.remove();
/* first tap opens the book, a second tap skips the rest */
const enter = quick => {
  if (entered) return shutIntro(); entered = true;
  if (quick || matchMedia('(prefers-reduced-motion:reduce)').matches) return shutIntro();
  Sound.play('open'); $('intro').classList.add('open'); setTimeout(shutIntro, 2850);
};
/* a closed volume built from the same drawing as the open book, so it lands exactly on it */
function volume() {
  const W = k => `<svg viewBox="${k} 0 210 330" aria-hidden="true">`, flip = d => `<g transform="translate(420 0) scale(-1 1)">${d}</g>`;
  const cover = '<path d="M210 306H210Q236 306 244 292L376 288Q392 288 392 272L385 80Q384 66 370 66L210 63Z" fill="url(#gC)"/>';
  const s1 = '<path d="M210 293C246 272 300 266 358 272Q368 272 368 262L360 66C320 62 260 66 210 91Z" fill="#e2c8a4"/>', s2 = '<path d="M210 290C248 264 298 258 353 263Q362 263 362 254L355 58C314 56 252 60 210 87Z" fill="#f0dcbe"/>';
  const top = '<path d="M210 287L214 284C250 257 298 249 349 252Q357 252 357 244L353 56Q353 48 344 47C300 44 252 52 214 78L210 81Z" fill="url(#gR)"/><path d="M214 78C252 52 300 44 344 47" fill="none" stroke="#fffdf7" stroke-width="2"/><path d="M210 82Q213 88 213 100V270Q213 280 210 286zM224 74Q213 84 213 100V270Q213 280 214 284V78z" fill="#9a7048" opacity=".16"/>';
  const front = '<path d="M210 42L372 45Q388 45 389 60L396 278Q396 294 380 294L210 300Z" fill="url(#gC)"/><path d="M218 48V296" stroke="#a4553b" stroke-width="5" opacity=".45"/><path d="M232 60L368 62Q373 62 373 67L379 273Q379 279 373 279L232 284Z" fill="none" stroke="#f0b69c" stroke-width="3" opacity=".75"/><rect x="250" y="116" width="108" height="78" rx="16" fill="#fff6e8"/><text x="304" y="150" text-anchor="middle" font-size="22" font-weight="800" fill="#4a2e20" style="letter-spacing:-.5px">건후의</text><text x="304" y="178" text-anchor="middle" font-size="22" font-weight="800" fill="#a4553b" style="letter-spacing:-.5px">책</text><path d="M306 246V222M306 236Q288 236 287 220 305 219 306 236ZM307 230Q309 214 328 216 327 233 307 230Z" fill="url(#gS)" stroke="#cddabf" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>';
  const mark = '<path d="M252 262h28l5 52-17-11-13 13z" fill="url(#gS)"/><path d="M254 264h24" stroke="#d5e2c8" stroke-width="3" stroke-linecap="round"/>';
  const leaf = (z, d, f, b, t) => `<div class="half leaf" style="--z:${z * .4}px;--d:${d}s${t ? `;--t:${t}s` : ''}"><div>${W(210)}${f}</svg></div><div class="bf">${W(0)}${flip(b)}</svg></div></div>`;
  return `<svg class="under" viewBox="0 0 420 330" aria-hidden="true"><ellipse cx="210" cy="306" rx="196" ry="22" fill="url(#gO)"/></svg><div class="vol">
    <div class="half"><div class="thick">${W(210)}<path d="M214 52L380 53Q396 54 397 68L403 286Q403 303 386 303L214 309Z" fill="#a4553b"/><path d="M214 56L390 60 397 294 214 302Z" fill="#fff1dc"/><path d="M216 304L392 298" stroke="#dcc3a1" stroke-width="1.500"/></svg></div>${W(210)}${cover}${s1}${s2}${top}${mark}</svg></div>
    ${leaf(1, 1, top, top)}${leaf(2, .82, top, s2)}${leaf(3, .64, top, s2)}${leaf(4, .46, top, s1)}${leaf(5, .28, top, s1)}${leaf(6, 0, front, cover, 1.1)}
  </div><svg class="pop" viewBox="0 0 420 330" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">${star(322, 18, 14)}${star(22, 132, 11, .85)}${star(404, 170, 9, .8)}<path d="M362 48Q360 36 366 28M364 34Q348 34 347 19 363 18 364 34ZM365 30Q367 16 384 18 383 32 365 30Z" fill="url(#gS)" stroke="#8ba37a" stroke-width="2.500" stroke-linecap="round"/></svg>`;
}
$('ihero').innerHTML = volume(); $('intro').onclick = () => enter();

/* ---------- reading aloud ---------- */
let sayId = 0;
const synth = window.speechSynthesis; synth?.getVoices();
const hush = () => { sayId++; synth?.cancel(); };
async function say(lines, onLine = () => {}) {
  hush(); const me = sayId, live = () => me === sayId; let ko;
  const list = synth?.getVoices() || []; ko = list.find(v => /^ko/i.test(v.lang));
  if (synth && (ko || !list.length)) {
    const ok = await new Promise(done => {
      let began = false, i = 0; setTimeout(() => { if (!began && live()) { synth.cancel(); done(false); } }, 2500);
      const next = () => {
        if (!live() || i >= lines.length) return done(true);
        const u = new SpeechSynthesisUtterance(lines[i]); u.lang = 'ko-KR'; u.rate = .85; if (ko) u.voice = ko; const k = i++;
        u.onstart = () => { began = true; if (live()) onLine(k); }; u.onend = next; u.onerror = () => began ? next() : done(false); synth.speak(u);
      }; next();
    });
    return ok || !live();
  }
  return false;
}
const NOSOUND = '이 기기에서는 소리를 낼 수 없어요. 무음 모드인지도 봐 주세요.';

/* ---------- words: index cards kept in the drawer ---------- */
let words = [];
const str = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
const clean = o => ({ w: str(o?.w, 30), m: str(o?.m, 160), x: str(o?.x, 160) });
const wcard = v => `<div class="wc"><button class="round" data-say="${esc(v.id)}" aria-label="${esc(v.w)} 듣기">${I.ear}</button><div><b>${esc(v.w)}</b><p>${esc(v.m) || '뜻을 아직 못 찾았어요.'}</p>${v.x ? `<small>${esc(v.x)}</small>` : ''}</div><button class="tl" data-wx="${esc(v.id)}" aria-label="${esc(v.w)} 카드 버리기">${I.bin}</button></div>`;
function drawWords() {
  if (D) { $('wl').innerHTML = words.filter(v => v.book === D.id).map(wcard).join(''); chips(); if (step === 4 && !busy) { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; gather(); } }
  $('dt2').textContent = `모은 낱말 ${words.length}개`;
  $('dw').innerHTML = words.length ? `<div class="cards">${words.slice().reverse().map(wcard).join('')}</div>` : '<p class="none">아직 낱말 카드가 없어요.<br>책 글자를 비추거나 낱말을 써서 모아 봐요.</p>';
}
document.addEventListener('click', async e => {
  const s = e.target.closest('[data-say]'), x = e.target.closest('[data-wx]');
  if (s) { const v = words.find(v => v.id === s.dataset.say); if (v && !await say([v.w, v.m, v.x].filter(Boolean))) ask(`<h2>소리가 안 나요</h2><p>${NOSOUND}</p><button class="btn go" data-x>알겠어요</button>`); }
  if (x) { const v = words.find(v => v.id === x.dataset.wx); if (!v) return; ask(`<h2>${esc(v.w)}</h2><p>이 낱말 카드를 버릴까요?</p><button class="btn go" data-x>그냥 두기</button><button class="btn" id="wy">버리기</button>`); $('wy').onclick = async () => { try { await Store.del('words', v.id); dlg.close(); } catch { ask('<h2>버리지 못했어요</h2><p>다시 한번 해 주세요.</p><button class="btn" data-x>닫기</button>'); } }; }
});
/* ---------- the dictionary that ships with the app (한국어기초사전, one file per first consonant) ---------- */
const shelf = {}, nfd = t => t.normalize('NFD');
const shard = ch => { const k = Math.floor((ch.charCodeAt(0) - 0xac00) / 588); if (!(k >= 0 && k < 19)) return Promise.resolve([]); return shelf[k] ??= fetch(`dict/d${String(k).padStart(2, '0')}.json`).then(r => { if (!r.ok) throw r; return r.json(); }).catch(e => { delete shelf[k]; throw e; }); };
const JOSA = /^(들)?(은|는|이|가|을|를|의|에|에서|에게|에게서|께|께서|한테|로|으로|와|과|랑|이랑|하고|도|만|까지|부터|마다|처럼|보다|밖에|조차|이나|나|요|이에요|예요|이다|다|입니다|이었다|였다|이었어요|였어요|이고|이며|라고|이라고|이라는|라는|같이|야|아|이야)*$/;
const ENDS = ['\u11ab', '\u11af', '\u11b7', '\u11b8', '\u11bb', ...['는', '은', '을', '고', '지', '면', '며', '니', '게', '어', '아', '여', '도록', '던', '다', '자', '서', '요', '네', '거', '려', '겠', '시', '기', '음', '습', '구', '군', '세', '으', '든', '러', '져'].map(nfd)];
const MELT = { '\u116e': '\u116f', '\u1169': '\u116a', '\u1175': '\u1167', '\u116c': '\u116b' }; /* 나누+어 → 나눠, 보+아 → 봐, 이기+어 → 이겨, 되+어 → 돼 */
const shorter = f => { const F = nfd(f), k = MELT[F.at(-1)]; return k ? (F.slice(0, -1) + k).normalize('NFC') : ''; };
/* finds the headword behind a word as it appears in a sentence, best match first */
async function dict(token) {
  const t = token.replace(/\s+/g, ' ').trim(); if (!/^[가-힣]/.test(t)) return [];
  const T = nfd(t), hit = [];
  for (const r of await shard(t[0])) {
    const [w, kind, lv, , forms] = r; let sc = 0;
    if (w === t) sc = kind === 'n' && lv === 4 && w.length === 2 ? 520 : 1000; else if (kind === 'd') continue; else if (kind === 'n') { if (t.startsWith(w) && JOSA.test(t.slice(w.length))) sc = 500 + w.length * 40; }
    else for (const f of [w.slice(0, -1), shorter(w.slice(0, -1)), ...(forms || []).flatMap(f => f.endsWith('니') ? [f, f.slice(0, -1)] : [f])]) { const F = nfd(f); if (f && T.startsWith(F)) { const e = T.slice(F.length); if (!e || (e.length < 16 && ENDS.some(x => e.startsWith(x)))) sc = Math.max(sc, 440 + f.length * 40); } }
    if (sc) hit.push([sc - lv * 6, r]);
  }
  hit.sort((a, b) => b[0] - a[0]); const best = hit.filter(x => x[1][0] === hit[0][1][0] || x[0] > hit[0][0] - 30).slice(0, 6).map(x => x[1]), out = [];
  for (let k = 0; k < 4; k++) for (const r of best) if (r[3][k] && out.length < 6) out.push({ w: r[0], m: r[3][k][0], x: r[3][k][1] });
  return out;
}
let asking = null;
const waiting = w => ask(`<h2>${esc(w)}</h2><p class="wait">뜻을 찾고 있어요</p><button class="btn" data-x>그만</button>`);
/* the meaning card: the built-in dictionary first, Claude only when a word is missing or the meaning is too hard */
async function lookup(word, line = '') {
  word = word.trim().slice(0, 30); if (!word) return;
  asking?.abort(); const ctl = asking = new AbortController(); waiting(word); let list = [];
  try { list = await dict(word); } catch {}
  if (ctl.signal.aborted) return;
  list.length ? meaning(list, 0, line) : easier(word);
}
/* not in the dictionary: a grown-up can write the meaning */
function easier(word) {
  ask(`<h2>${esc(word)}</h2><p>사전에 없는 낱말이에요. 어른에게 물어보고 뜻을 써 봐요.</p><form><input class="field" id="mm" maxlength="100" placeholder="뜻 쓰기" aria-label="낱말 뜻" autocomplete="off"><button class="btn go" id="ws">낱말 카드에 넣기</button></form><button class="btn" data-x>닫기</button>`);
  dlg.querySelector('form').onsubmit = e => { e.preventDefault(); put({ w: word, m: $('mm').value, x: '' }); };
}
function meaning(list, i, line) {
  const v = list[i], have = words.some(o => o.w === v.w && o.m === v.m);
  ask(`<h2>${esc(v.w)}</h2><p class="mean">${esc(v.m) || '뜻을 찾지 못한 낱말이에요.'}</p>${v.x ? `<p>${esc(v.x)}</p>` : ''}<div class="mrow"><button class="btn" id="wh">${I.ear}듣기</button>${list.length > 1 ? `<button class="btn" id="wn2">다른 뜻 ${i + 1}/${list.length}</button>` : ''}</div>${have ? '<p style="margin-top:14px">벌써 카드가 있어요.</p>' : '<button class="btn go" id="ws">낱말 카드에 넣기</button>'}<button class="btn" data-x>닫기</button><small class="src">한국어기초사전, 국립국어원</small>`);
  $('wh').onclick = () => say([v.w, v.m, v.x].filter(Boolean)).then(ok => { if (!ok) $('wh').textContent = NOSOUND; });
  if ($('wn2')) $('wn2').onclick = () => { hush(); meaning(list, (i + 1) % list.length, line); };
  if ($('ws')) $('ws').onclick = () => put(v);
}
async function put(v) {
  $('ws').disabled = true;
  try { await Store.set('words', 'w' + Date.now(), { ...clean(v), book: D?.id || '', date: today() }); Sound.play('card'); dlg.close(); $('nw').value = $('nw2').value = ''; }
  catch { ask('<h2>카드에 넣지 못했어요</h2><p>다시 한번 해 주세요.</p><button class="btn" data-x>닫기</button>'); }
}
dlg.addEventListener('close', () => { asking?.abort(); hush(); });
for (const [f, n] of [['nf', 'nw'], ['nf2', 'nw2']]) $(f).onsubmit = e => { e.preventDefault(); lookup($(n).value); $(n).blur(); };

/* ---------- reader: text comes in through the tablet's own "scan text", then the app reads it ---------- */
let heard = [], typed = '';
for (const b of document.querySelectorAll('[data-read]')) b.onclick = () => { $('reader').hidden = false; typed = ''; type(); };
$('rx').onclick = () => { hush(); $('reader').hidden = true; };
function type() {
  hush(); $('rt').textContent = '책 읽어 주기';
  $('rw').innerHTML = `<div class="paper"><h3 style="margin-top:0">책 글자를 비춰 넣어요</h3><ol class="how"><li>아래 칸을 한 번 누르고, 한 번 더 눌러요.</li><li>작은 메뉴에서 <b>텍스트 스캔</b>을 골라요. 안 보이면 <b>자동 완성</b> 안에 있어요.</li><li>책에 비추고 <b>삽입</b>을 눌러요.</li></ol><textarea class="field" id="rin" rows="6" maxlength="4000" placeholder="여기에 책 글자가 들어와요" aria-label="책 글자"></textarea></div>`;
  $('rf').innerHTML = `<button class="btn go" id="rg" disabled>${I.ear}읽어 줘</button>`;
  const f = $('rin'); f.value = typed; f.oninput = () => { typed = f.value; $('rg').disabled = !typed.trim(); }; f.oninput();
  $('rg').onclick = () => {
    /* a scan breaks lines where the page does, so join them and cut at sentence ends instead */
    heard = (typed.replace(/\s+/g, ' ').trim().match(/[^.!?…]+[.!?…]*["'”’]*|[.!?…]+/g) || []).map(t => t.trim()).filter(t => /[\p{L}\p{N}]/u.test(t)).slice(0, 80); if (!heard.length) return; f.blur(); text(); $('rp').click();
  };
}
function text() {
  $('rf').innerHTML = `<button class="btn" id="rb">다시 넣기</button><button class="btn go" id="rp">${I.ear}읽어 줘</button>`; $('rb').onclick = () => { typed = ''; type(); };
  $('rw').innerHTML = `<div class="paper"><p class="tipp">모르는 낱말을 누르면 뜻이 나와요</p>${heard.map((t, i) => `<p class="sn" data-i="${i}">${t.split(/\s+/).map(w => `<button data-w>${esc(w)}</button>`).join(' ')}</p>`).join('')}</div>`; $('rw').scrollTop = 0;
  const sn = [...$('rw').querySelectorAll('.sn')], lit = i => { sn.forEach((p, k) => p.classList.toggle('on', k === i)); sn[i]?.scrollIntoView({ block: 'nearest' }); };
  $('rw').onclick = e => { const w = e.target.closest('[data-w]'); if (w) { stop(); lookup(w.textContent.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''), heard[+w.closest('.sn').dataset.i]); } };
  let on = false; const face = v => { on = v; if ($('rp')) $('rp').innerHTML = v ? '그만 읽기' : I.ear + '읽어 줘'; };
  const stop = () => { hush(); face(false); lit(-1); };
  $('rp').onclick = async () => { if (on) return stop(); face(true); const ok = await say(heard, lit); if (!$('rp') || !on) return; stop(); if (!ok) ask(`<h2>소리가 안 나요</h2><p>${NOSOUND}</p><button class="btn go" data-x>알겠어요</button>`); };
}

/* ---------- save ---------- */
const limit = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'slow' }), 45000))]);
$('save').onclick = save;
async function save() {
  if (busy) return;
  if (!titled()) return go(0).then(() => oops('책 제목을 써 주세요.'));
  busy = true; oops(); $('save').disabled = true; $('save').textContent = '저장 중';
  try {
    await flush(); await limit(ready);
    if (dead) throw { code: 'none' };
    if (D.coverB && !D.cover) { D.cover = await limit(Store.addFile(D.coverB)); await keep(); }
    if (D.artB && !D.art) { D.art = await limit(Store.addFile(D.artB)); await keep(); }
    const total = books.filter(b => b.id !== D.id).length + 1, { fresh, was } = D;
    const doc = { date: D.date || today(), cover: D.cover || '', art: D.art || '', mood: D.mood, title: D.title.trim(), titleInk: D.titleInk, titleBy: D.titleBy, note: D.note.trim(), noteInk: D.noteInk, noteBy: D.noteBy };
    await limit(Store.set('books', D.id, doc));
    for (const k of ['cover', 'art']) if (was?.[k] && was[k] !== doc[k]) Store.delFile(was[k]).catch(() => {});
    await drop(); shut();
    if (fresh) {
      $('view').hidden = true; tab('home'); scrollTo(0, 0); $('car').scrollLeft = 0;
      const k = (total - 1) % 10, full = loaded && k === 9;
      ask(`<div class="big">${gem(loaded ? k : 0)}</div><h2>보석을 받았어요!</h2><p>${!loaded ? '책이 잘 저장됐어요.' : full ? '보석 10개를 다 모았어요!' : `${total}번째 책이에요. 보석 ${9 - k}개만 더 모으면 엄마한테 선물!`}</p><button class="btn go" ${full ? 'id="gg"' : 'data-x'}>${full ? '선물 상자 열기' : '좋아요'}</button>`);
      Sound.play('gem');
      if (full) $('gg').onclick = () => { gift(total / 10); party(); Sound.play('gift'); };
      party();
    }
  } catch (e) {
    oops(e?.code === 'none' ? dead : /quota/.test(e?.code) ? '아이패드에 남은 공간이 없어요. 아빠에게 알려 주세요.' : '아직 저장하지 못했어요. 다시 눌러 주세요. 쓰던 것은 그대로 있어요.');
  } finally { busy = false; $('save').disabled = false; $('save').textContent = '책장에 꽂기'; }
}

/* ---------- open ---------- */
home(); drawWords(); tab('home');
store('readonly', s => s.get('draft')).then(d => {
  if (!d) return; let was; try { was = sessionStorage.getItem('open'); } catch {}
  if (was) { enter(true); open(d); } else { draftWaiting = true; home(); }
}).catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
