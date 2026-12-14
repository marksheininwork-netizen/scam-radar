// Put the red flags together into one score and a short verdict.
import { matchRules, RULES } from './rules.js';
import { findLinks, checkLink, brandName } from './url.js';

export const LEVELS = {
  low: {
    id: 'low',
    label: 'Low risk',
    headline: 'No common scam signs found',
    advice: 'That’s a good sign, but not a guarantee. If it asks for money, codes or personal info, check with the sender another way first.',
  },
  medium: {
    id: 'medium',
    label: 'Be careful',
    headline: 'Some scam warning signs',
    advice: 'Don’t click links or reply yet. Check with the person or company directly, using an app or number you already trust.',
  },
  high: {
    id: 'high',
    label: 'Likely a scam',
    headline: 'This looks like a scam',
    advice: 'Don’t click, reply, pay or share any codes. Block the sender, report it, and tell a trusted adult.',
  },
};

export function levelFor(score) {
  if (score >= 45) return LEVELS.high;
  if (score >= 15) return LEVELS.medium;
  return LEVELS.low;
}

export function analyze(text) {
  const input = String(text || '');
  const flags = [];
  const highlights = [];

  // Phones type curly apostrophes (don\u2019t). Swap them for straight ones; same length, so positions still line up.
  const plain = input.replace(/[\u2018\u2019\u02bc]/g, "'");
  for (const { rule, spans } of matchRules(plain)) {
    flags.push({ id: rule.id, title: rule.title, why: rule.why, weight: rule.weight, color: rule.color, examples: spans.map((s) => input.slice(s.start, s.end)) });
    for (const s of spans) highlights.push({ ...s, id: rule.id, color: rule.color });
  }

  const links = findLinks(input).map((l) => ({ ...checkLink(l.raw), index: l.index }));
  let linkScore = 0;
  for (const link of links) {
    const sum = link.flags.reduce((a, f) => a + f.weight, 0);
    linkScore = Math.max(linkScore, sum);
    highlights.push({ start: link.index, end: link.index + link.raw.length, id: 'link', color: link.flags.length ? 'red' : 'blue' });
  }
  if (linkScore > 0) {
    const worst = links.reduce((a, b) => (b.flags.length > a.flags.length ? b : a));
    flags.push({
      id: 'link',
      title: worst.brand ? `Fake ${brandName(worst.brand)} link` : 'Suspicious link',
      why: worst.flags.map((f) => f.text).join(' '),
      weight: Math.min(linkScore, 50),
      color: linkScore >= 25 ? 'red' : 'orange',
      examples: [worst.raw],
    });
  }

  // Shouting: lots of capital letters or exclamation marks.
  const letters = input.replace(/[^a-z]/gi, '');
  const caps = input.replace(/[^A-Z]/g, '').length;
  if ((letters.length >= 30 && caps / letters.length > 0.5) || /!{3,}/.test(input)) {
    flags.push({ id: 'shouting', title: 'SHOUTING!!!', why: 'Lots of capital letters and exclamation marks are used to make you excited or scared.', weight: 5, color: 'yellow', examples: [] });
  }

  let score = flags.reduce((a, f) => a + f.weight, 0);
  const has = (id) => flags.some((f) => f.id === id);
  // Pressure plus a request for money or codes is the classic combination.
  if (has('urgency') && (has('secrets') || has('payment') || has('link'))) score += 10;
  score = Math.min(100, score);

  flags.sort((a, b) => b.weight - a.weight);
  return { score, level: levelFor(score), flags, links, highlights: mergeHighlights(highlights), empty: !input.trim() };
}

function mergeHighlights(list) {
  const sorted = list.slice().sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));
  const out = [];
  for (const h of sorted) {
    const last = out[out.length - 1];
    if (last && h.start < last.end) {
      last.end = Math.max(last.end, h.end);
      if (h.color === 'red') last.color = 'red';
    } else out.push({ ...h });
  }
  return out;
}

export function ruleCount() {
  return RULES.length + 1;
}
