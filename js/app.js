import { analyze } from './analyze.js';
import { RULES } from './rules.js';
import { EXAMPLES } from './examples.js';
import { brandName } from './url.js';

const $ = (sel, root = document) => root.querySelector(sel);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const ICON_ID = { red: 'alert', orange: 'flag', yellow: 'spark' };
const icon = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const ICON = Object.fromEntries(Object.entries(ICON_ID).map(([k, v]) => [k, icon(v)]));

function toast(text) {
  let t = $('#toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    t.setAttribute('role', 'status');
    document.body.append(t);
  }
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, 2200);
}

// ---------- tabs ----------
const TABS = ['check', 'practice', 'flags', 'help'];
let shown = null;
function route() {
  let name = location.hash.slice(1);
  if (!TABS.includes(name)) name = 'check';
  if (shown && shown !== name) window.scrollTo(0, 0);
  shown = name;
  for (const t of TABS) {
    $(`#tab-${t}`).hidden = t !== name;
    const a = $(`.tabs a[data-tab="${t}"]`);
    if (t === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (name === 'practice' && !game) newGame();
  if (name === 'flags') renderFlags();
  if (name === 'help') renderHelp();
}

// ---------- check ----------
function highlight(text, highlights) {
  let out = '';
  let pos = 0;
  for (const h of highlights) {
    if (h.start < pos) continue;
    out += esc(text.slice(pos, h.start));
    out += `<mark class="${h.color}">${esc(text.slice(h.start, h.end))}</mark>`;
    pos = h.end;
  }
  return out + esc(text.slice(pos));
}

function dial(score) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return `<svg class="dial" viewBox="0 0 84 84" role="img" aria-label="Risk score ${score} out of 100">
    <circle class="track" cx="42" cy="42" r="${r}" fill="none" stroke-width="9"/>
    <circle class="value" cx="42" cy="42" r="${r}" fill="none" stroke-width="9" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - score / 100)).toFixed(1)}" transform="rotate(-90 42 42)"/>
    <text x="42" y="50" text-anchor="middle">${score}</text>
  </svg>`;
}

function nextSteps(result) {
  const ids = new Set(result.flags.map((f) => f.id));
  const steps = [];
  if (result.level.id === 'low') {
    steps.push('If it asks for money, a code or personal info anyway, check with the sender another way (call them, or open the company’s app yourself).');
    steps.push('Trust your gut. If something feels off, ask a friend or adult to look.');
    return steps;
  }
  steps.push('<b>Don’t click any links or reply.</b> Replying tells scammers your number or account is active.');
  if (ids.has('secrets')) steps.push('<b>Never share a login code or password,</b> even with someone who says they’re a friend or support. If you already did, change your password and turn on two-step verification now.');
  if (ids.has('payment')) steps.push('<b>Don’t send money, gift cards or crypto.</b> Real companies and the government never ask for these.');
  if (ids.has('threat')) steps.push('<b>Threats are a pressure trick.</b> If someone is threatening to share photos of you, don’t pay, save the messages, block them and tell a trusted adult. You can also report it at <a href="https://takeitdown.ncmec.org" target="_blank" rel="noopener">Take It Down</a>.');
  if (ids.has('link') || ids.has('delivery')) steps.push('<b>Go to the real website or app yourself</b> instead of using the link: type the address, or use the official app.');
  if (ids.has('newnumber')) steps.push('<b>Call or text the person on the number you already have</b> to check it’s really them.');
  steps.push('<b>Report and block.</b> For texts in the US, forward the message to <b>7726</b> (SPAM). Use “Report” in the app for DMs.');
  steps.push('<b>Tell a parent, teacher or trusted adult.</b> You’re not in trouble, and they can help.');
  return steps;
}

function renderResult(text) {
  const res = analyze(text);
  const el = $('#result');
  if (res.empty) {
    el.innerHTML = '';
    return;
  }
  const flagsHtml = res.flags.length
    ? `<h2 class="sec">${icon('flag')}Red flags found <span class="count">${res.flags.length}</span></h2><ul class="flags">${res.flags
        .map(
          (f) => `<li class="flag ${f.color}"><span class="ico" aria-hidden="true">${ICON[f.color]}</span><div>
            <h3>${esc(f.title)}</h3>
            ${f.examples.length ? `<div>Found: ${f.examples.slice(0, 3).map((x) => `<q>${esc(x)}</q>`).join(', ')}</div>` : ''}
            <p>${esc(f.why)}</p></div></li>`,
        )
        .join('')}</ul>`
    : '';
  const linksHtml = res.links.length
    ? `<h2 class="sec">${icon('link')}Links, unmasked <span class="count">${res.links.length}</span></h2><div class="links">${res.links
        .map((l) => {
          if (!l.ok) return '';
          const verdict = l.official
            ? `<span class="ok">${icon('shield')}This is ${esc(brandName(l.official))}’s real website.</span>`
            : l.flags.length
              ? `<span class="bad">${icon('alert')}${esc(l.flags.length)} warning sign${l.flags.length > 1 ? 's' : ''}</span>`
              : '<span>No obvious tricks, but only open it if you trust the sender.</span>';
          return `<div class="linkcard ${l.official ? 'safe' : l.flags.length ? 'risky' : ''}"><code>${esc(l.raw)}</code>
            <p class="goes">Really goes to <b>${esc(l.domain)}</b></p>
            <p>${verdict}</p>
            ${l.flags.length ? `<ul class="steps">${l.flags.map((f) => `<li>${esc(f.text)}</li>`).join('')}</ul>` : ''}
          </div>`;
        })
        .join('')}</div>`
    : '';
  const why = res.flags.length
    ? `${res.flags.length} red flag${res.flags.length > 1 ? 's' : ''}${res.links.length ? ` and ${res.links.length} link${res.links.length > 1 ? 's' : ''} checked` : ''}`
    : res.links.length ? `${res.links.length} link${res.links.length > 1 ? 's' : ''} checked` : 'No red flags matched';
  el.innerHTML = `
    <article class="verdict" data-level="${res.level.id}">
      <div class="verdict-head">
        ${dial(res.score)}
        <div class="verdict-text">
          <span class="tag">${icon(res.level.id === 'low' ? 'shield' : 'alert')}${esc(res.level.label)}</span>
          <h2>${esc(res.level.headline)}</h2>
          <p>${esc(res.level.advice)}</p>
          <p class="meta-line">Risk score ${res.score}/100 · ${why}</p>
        </div>
        <div class="verdict-actions">
          <button type="button" class="btn secondary sm" id="copy-report">${icon('copy')}Copy report</button>
          <button type="button" class="btn ghost sm" id="check-another">${icon('retry')}Check another</button>
        </div>
      </div>
      <div class="verdict-body">
        <div class="col-main">
          <h2 class="sec">${icon('msg')}Your message, highlighted</h2>
          <div class="message">${highlight(text, res.highlights)}</div>
          ${res.highlights.length ? '<p class="legend"><span class="lg red"></span>Danger <span class="lg orange"></span>Warning <span class="lg yellow"></span>Watch out</p>' : ''}
          ${flagsHtml}
          ${linksHtml}
        </div>
        <aside class="col-side">
          <h2 class="sec">${icon('check')}What to do now</h2>
          <ol class="todo">${nextSteps(res).map((s) => `<li>${s}</li>`).join('')}</ol>
          <a class="help-link" href="#help">${icon('life')}Already clicked, paid or shared? Get help ${icon('arrow')}</a>
        </aside>
      </div>
    </article>`;
  $('#copy-report').addEventListener('click', async () => {
    const lines = [
      `Scam Radar: ${res.level.label} (${res.score}/100)`,
      ...res.flags.map((f) => `- ${f.title}`),
      ...res.links.filter((l) => l.ok).map((l) => `- Link really goes to ${l.domain}${l.flags.length ? ` (${l.flags.length} warning signs)` : ''}`),
      'Checked privately at marksheininwork-netizen.github.io/scam-radar',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      toast('Report copied. Paste it to a parent or friend.');
    } catch {
      toast('Couldn’t copy on this browser.');
    }
  });
  $('#check-another').addEventListener('click', () => $('#clear').click());
  el.querySelector('.verdict').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  $('#how').hidden = true;
}

let sampleIdx = 0;
function setupCheck() {
  const msg = $('#msg');
  $('#check-form').addEventListener('submit', (e) => {
    e.preventDefault();
    renderResult(msg.value);
  });
  msg.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) renderResult(msg.value);
  });
  msg.addEventListener('input', () => {
    $('#clear').hidden = !msg.value;
  });
  const scams = EXAMPLES.filter((x) => x.scam);
  $('#sample').addEventListener('click', () => {
    msg.value = scams[sampleIdx % scams.length].text;
    sampleIdx += 1;
    $('#clear').hidden = false;
    renderResult(msg.value);
  });
  $('#clear').addEventListener('click', () => {
    msg.value = '';
    $('#clear').hidden = true;
    $('#result').innerHTML = '';
    $('#how').hidden = false;
    window.scrollTo(0, 0);
    msg.focus();
  });
  const paste = $('#paste');
  if (navigator.clipboard && navigator.clipboard.readText) {
    paste.hidden = false;
    paste.addEventListener('click', async () => {
      try {
        const t = await navigator.clipboard.readText();
        if (!t) return toast('Your clipboard is empty.');
        msg.value = t;
        $('#clear').hidden = false;
        renderResult(t);
      } catch {
        toast('Paste blocked. Press Ctrl+V in the box instead.');
        msg.focus();
      }
    });
  }
}

// ---------- practice ----------
let game = null;
function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
function newGame() {
  const scams = shuffle(EXAMPLES.filter((x) => x.scam)).slice(0, 6);
  const safe = shuffle(EXAMPLES.filter((x) => !x.scam)).slice(0, 4);
  game = { items: shuffle([...scams, ...safe]), i: 0, right: 0, done: false };
  renderGame();
}
function renderGame() {
  const root = $('#practice-root');
  if (game.i >= game.items.length) {
    const pct = Math.round((game.right / game.items.length) * 100);
    const title = pct === 100 ? 'Scam-proof!' : pct >= 80 ? 'Sharp eyes' : pct >= 60 ? 'Getting there' : 'Scammers are sneaky. Try again!';
    const best = Math.max(game.right, Number(localStorage.getItem('scamradar.best.v1') || 0));
    try { localStorage.setItem('scamradar.best.v1', String(best)); } catch {}
    root.innerHTML = `<div class="card score">${dial(pct)}<p class="tag">${icon('target')}${esc(title)}</p>
      <p class="big">${game.right} of ${game.items.length} right</p>
      <p class="muted">Best score on this device: ${best} / ${game.items.length}</p>
      <p>The best defense is slowing down: no real person or company needs you to act in the next five minutes.</p>
      <div class="row"><button class="btn primary" id="again" type="button">${icon('retry')}Play again</button> <a class="btn secondary" href="#flags">${icon('flag')}Review the red flags</a></div></div>`;
    $('#again').addEventListener('click', newGame);
    $('#again').focus();
    return;
  }
  const ex = game.items[game.i];
  root.innerHTML = `<div class="card">
    <div class="meta"><span>Message <b>${game.i + 1}</b> of ${game.items.length}</span><span class="pill">${icon('check')}${game.right} right</span></div>
    <div class="progress"><i></i></div>
    <div class="phone"><div class="sender"><span class="avatar" aria-hidden="true">${esc(ex.from.replace(/[^A-Za-z0-9]/g, '').slice(0, 1) || '?')}</span><span><b>${esc(ex.from)}</b><small>Text message</small></span></div><div class="bubble">${esc(ex.text)}</div></div>
    <div class="choices" role="group" aria-label="Your answer">
      <button type="button" class="btn scam" data-guess="scam">${icon('alert')}It’s a scam</button>
      <button type="button" class="btn safe" data-guess="safe">${icon('shield')}It’s safe</button>
    </div>
    <div class="feedback" aria-live="polite"></div></div>`;
  root.querySelector('.progress i').style.width = `${(game.i / game.items.length) * 100}%`;
  root.querySelector('.choices').addEventListener('click', onGuess, { once: false });
}
function onGuess(e) {
  const b = e.target.closest('button');
  if (!b || game.done) return;
  game.done = true;
  const ex = game.items[game.i];
  const correct = (b.dataset.guess === 'scam') === ex.scam;
  if (correct) game.right += 1;
  for (const btn of document.querySelectorAll('.choices button')) btn.disabled = true;
  const res = analyze(ex.text);
  const bubble = $('.bubble');
  bubble.innerHTML = highlight(ex.text, res.highlights);
  b.classList.add(correct ? 'picked-right' : 'picked-wrong');
  $('.feedback').className = `feedback ${correct ? 'is-right' : 'is-wrong'}`;
  $('.feedback').innerHTML = `<p><b class="${correct ? 'right' : 'wrong'}">${correct ? 'Correct!' : 'Not quite.'}</b> ${ex.scam ? 'This is a scam.' : 'This one is safe.'} ${esc(ex.lesson)}</p>
    ${res.flags.length ? `<div class="chips">${res.flags.map((f) => `<span class="chip ${f.color}">${esc(f.title)}</span>`).join('')}</div>` : ''}
    <button class="btn primary" id="next" type="button">${game.i + 1 < game.items.length ? 'Next message' : 'See my score'}${icon('arrow')}</button>`;
  $('#next').focus();
  $('#next').addEventListener('click', () => {
    game.i += 1;
    game.done = false;
    renderGame();
  });
}

// ---------- flags & help ----------
let flagsDone = false;
function renderFlags() {
  if (flagsDone) return;
  flagsDone = true;
  const linkCard = {
    title: 'Fake or hidden links',
    color: 'red',
    why: 'Look at the part right before .com (or .org, .net). “paypal.com.secure-login.top” really goes to secure-login.top. Watch for swapped letters like “netf1ix” or “arnazon”, shortened links, and links that are just numbers.',
  };
  $('#flags-root').innerHTML = `<div class="rulegrid">${[linkCard, ...RULES]
    .map((r) => `<div class="rulecard ${r.color}"><span class="ico">${ICON[r.color]}</span><h3>${esc(r.title)}</h3><p>${esc(r.why)}</p></div>`)
    .join('')}</div>
    <div class="callout">${icon('lock')}<p><b>The 5-second rule:</b> before you tap, ask: Did I expect this? Is it rushing me? Does it want money, a code or my info? If any answer worries you, stop and check another way.</p></div>`;
}

let helpDone = false;
function renderHelp() {
  if (helpDone) return;
  helpDone = true;
  $('#help-root').innerHTML = `<div class="help">
    <details open><summary>${icon('lock')}I shared a password or login code</summary><ol>
      <li>Change that password right away, and anywhere else you used the same one.</li>
      <li>Turn on two-step verification in the app’s security settings.</li>
      <li>Check the app’s “devices” or “where you’re logged in” list and log out anything you don’t recognize.</li>
      <li>If you’re locked out, use the app’s official account recovery page. Never pay someone who offers to “recover” it.</li></ol></details>
    <details><summary>${icon('alert')}I sent money, a gift card or crypto</summary><ol>
      <li>Tell a parent or guardian now. Speed matters.</li>
      <li>Gift card: contact the company that issued the card (the number is on the back) and ask them to freeze it. Keep the card and receipt.</li>
      <li>Payment app or bank card: contact the app or bank through its official app and report fraud.</li>
      <li>Report it to the FTC at <a href="https://reportfraud.ftc.gov" target="_blank" rel="noopener">reportfraud.ftc.gov</a>.</li></ol></details>
    <details><summary>${icon('shield')}Someone is threatening to share photos of me</summary><ol>
      <li>You are not in trouble, and you are not alone. This is a crime against you.</li>
      <li>Don’t pay and don’t send anything else. Paying usually leads to more demands.</li>
      <li>Save the messages and the account name, then block them.</li>
      <li>Tell a trusted adult, and use <a href="https://takeitdown.ncmec.org" target="_blank" rel="noopener">Take It Down</a> to help get images removed. You can also report to the CyberTipline at <a href="https://report.cybertip.org" target="_blank" rel="noopener">report.cybertip.org</a>.</li></ol></details>
    <details><summary>${icon('link')}I clicked a link</summary><ol>
      <li>Clicking alone usually isn’t a disaster. Close the page.</li>
      <li>If you typed a password there, change it right away.</li>
      <li>If something downloaded, don’t open it. Delete it and tell an adult.</li></ol></details>
    <details><summary>${icon('flag')}Where to report</summary><ul>
      <li>Scam texts (US): forward the message to <b>7726</b>.</li>
      <li>DMs and posts: use the app’s Report button, then block.</li>
      <li>Phishing emails: use “Report phishing” in Gmail or Outlook.</li>
      <li>Any scam: <a href="https://reportfraud.ftc.gov" target="_blank" rel="noopener">reportfraud.ftc.gov</a>.</li></ul></details>
  </div>`;
}

setupCheck();
window.addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
