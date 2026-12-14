// Link checks: where does a link really go, and does it pretend to be someone else?
// Pure functions, so they can be tested in Node.

export const BRANDS = {
  amazon: ['amazon.com', 'amazon.co.uk', 'amazon.ca', 'amzn.to'],
  apple: ['apple.com', 'icloud.com'],
  paypal: ['paypal.com', 'paypal.me'],
  netflix: ['netflix.com'],
  usps: ['usps.com'],
  ups: ['ups.com'],
  fedex: ['fedex.com'],
  irs: ['irs.gov'],
  instagram: ['instagram.com'],
  facebook: ['facebook.com', 'fb.com'],
  roblox: ['roblox.com'],
  steam: ['steampowered.com', 'steamcommunity.com'],
  discord: ['discord.com', 'discord.gg'],
  google: ['google.com', 'gmail.com', 'youtube.com'],
  microsoft: ['microsoft.com', 'live.com', 'outlook.com', 'office.com'],
  chase: ['chase.com'],
  bankofamerica: ['bankofamerica.com'],
  wellsfargo: ['wellsfargo.com'],
  venmo: ['venmo.com'],
  cashapp: ['cash.app'],
  tiktok: ['tiktok.com'],
  snapchat: ['snapchat.com'],
  epicgames: ['epicgames.com', 'fortnite.com'],
  coinbase: ['coinbase.com'],
  zelle: ['zellepay.com'],
};

export const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'is.gd', 'cutt.ly', 'rb.gy', 'shorturl.at', 'tiny.cc', 'ow.ly', 'rebrand.ly', 'goo.su', 's.id', 't.ly'];

// Top-level domains that show up in phishing far more often than in real company links.
export const RISKY_TLDS = ['zip', 'mov', 'top', 'xyz', 'click', 'live', 'icu', 'buzz', 'cam', 'rest', 'monster', 'cfd', 'sbs', 'loan', 'win', 'support', 'help', 'ru', 'tk', 'ml', 'ga', 'cf', 'gq'];

const TWO_PART_SUFFIXES = ['co.uk', 'com.au', 'co.nz', 'co.jp', 'com.br', 'co.in', 'org.uk', 'ac.uk', 'gov.uk', 'com.mx'];

// Find things that look like links in a block of text, with or without http://.
export function findLinks(text) {
  const re = /\b((?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:\/[^\s<>"')]*)?)|\bhttps?:\/\/\d{1,3}(?:\.\d{1,3}){3}[^\s<>"')]*/gi;
  const out = [];
  let m;
  while ((m = re.exec(text))) {
    const raw = m[0].replace(/[.,!?;:]+$/, '');
    // Skip plain emails and things like "e.g" or decimals.
    const before = text[m.index - 1];
    if (before === '@') continue;
    if (!/[a-z]/i.test(raw.split('/')[0].split('.').pop())) {
      if (!/^https?:\/\/\d/.test(raw)) continue;
    }
    if (/^[a-z]{1,3}\.[a-z]{1,3}$/i.test(raw) && !SHORTENERS.includes(raw.toLowerCase())) continue; // "e.g", "i.e"
    out.push({ raw, index: m.index });
  }
  return out;
}

export function parseLink(raw) {
  let s = raw.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'http://' + s;
  try {
    const u = new URL(s);
    return u;
  } catch {
    return null;
  }
}

export function registrableDomain(host) {
  const h = host.toLowerCase().replace(/\.$/, '');
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) return h;
  const parts = h.split('.');
  const lastTwo = parts.slice(-2).join('.');
  if (TWO_PART_SUFFIXES.includes(lastTwo) && parts.length >= 3) return parts.slice(-3).join('.');
  return lastTwo;
}

// Undo common look-alike tricks: paypa1 -> paypal, arnazon -> amazon, g00gle -> google.
export function unLookalike(s) {
  return s
    .toLowerCase()
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w')
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/\$/g, 's')
    .replace(/@/g, 'a');
}

function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}

export function isOfficial(domain) {
  for (const [brand, domains] of Object.entries(BRANDS)) {
    if (domains.includes(domain)) return brand;
  }
  return null;
}

// Which brand is this domain pretending to be, if any?
export function impersonatedBrand(host) {
  const domain = registrableDomain(host);
  if (isOfficial(domain)) return null;
  const flat = unLookalike(host.replace(/[.-]/g, ''));
  const labels = host.toLowerCase().split(/[.-]/).map(unLookalike);
  for (const brand of Object.keys(BRANDS)) {
    if (brand.length >= 4 && flat.includes(brand)) return brand;
    if (labels.includes(brand)) return brand;
    // One letter off a brand name: "amazom", "netflx", "paypall".
    if (brand.length >= 5 && labels.some((l) => l.length >= 4 && Math.abs(l.length - brand.length) <= 1 && editDistance(l, brand) === 1)) {
      return brand;
    }
  }
  return null;
}

// Check one link and return what we found, in plain language.
export function checkLink(raw) {
  const u = parseLink(raw);
  if (!u) return { raw, ok: false, flags: [] };
  const host = u.hostname.toLowerCase();
  const domain = registrableDomain(host);
  const tld = host.split('.').pop();
  const flags = [];
  const add = (id, weight, text) => flags.push({ id, weight, text });

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) add('ip', 25, 'The link is a bare number address (IP address) instead of a company name. Real companies don’t do this.');
  if (host.startsWith('xn--') || host.includes('.xn--')) add('punycode', 25, 'The address uses special look-alike letters from other alphabets.');
  if (SHORTENERS.includes(domain) || SHORTENERS.includes(host)) add('shortener', 15, `It’s a shortened link (${domain}), which hides where it really goes.`);
  if (RISKY_TLDS.includes(tld)) add('tld', 12, `It ends in “.${tld}”, an ending scammers use a lot and big companies rarely do.`);
  const brand = impersonatedBrand(host);
  if (brand) add('lookalike', 35, `It looks like ${brandName(brand)}, but it really goes to “${domain}”, which isn’t ${brandName(brand)}’s website.`);
  if (raw.includes('@') && /^[a-z]+:\/\/[^/]*@/i.test(u.href)) add('at', 25, 'The link has an “@” in it. Everything before the @ is ignored, which is a trick to hide the real address.');
  const subCount = host.split('.').length - domain.split('.').length;
  if (subCount >= 3) add('subdomains', 10, 'The address has a long chain of words before the real domain, a trick to make it look official.');
  if ((domain.match(/-/g) || []).length >= 2) add('hyphens', 8, 'The domain has several hyphens, like “secure-login-update”, common in fake sites.');
  if (/login|verify|secure|account|update|unlock|wallet|signin|confirm/i.test(u.pathname + host) && !isOfficial(domain)) {
    add('bait', 8, 'The address uses words like “login”, “verify” or “secure” to look trustworthy.');
  }
  if (u.protocol === 'http:' && /^https?:\/\//i.test(raw) && /^http:/i.test(raw)) add('http', 5, 'It starts with http:// (not https://), so it isn’t encrypted.');

  return { raw, ok: true, host, domain, official: isOfficial(domain), brand, flags };
}

export function brandName(brand) {
  return {
    amazon: 'Amazon', apple: 'Apple', paypal: 'PayPal', netflix: 'Netflix', usps: 'USPS', ups: 'UPS', fedex: 'FedEx', irs: 'the IRS',
    instagram: 'Instagram', facebook: 'Facebook', roblox: 'Roblox', steam: 'Steam', discord: 'Discord', google: 'Google',
    microsoft: 'Microsoft', chase: 'Chase', bankofamerica: 'Bank of America', wellsfargo: 'Wells Fargo', venmo: 'Venmo',
    cashapp: 'Cash App', tiktok: 'TikTok', snapchat: 'Snapchat', epicgames: 'Epic Games', coinbase: 'Coinbase', zelle: 'Zelle',
  }[brand] || brand;
}
