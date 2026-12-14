// The red flags Scam Radar looks for in a message.
// Each rule has plain-language help, a weight (how risky it is), and patterns.
// Patterns are written to catch how scams are really worded, including casual texting.

export const RULES = [
  {
    id: 'secrets',
    title: 'Asks for a password or code',
    weight: 40,
    color: 'red',
    why: 'No real company, school or friend needs your password, a login code, or your Social Security number by text or email. If someone gets your verification code, they can take over your account.',
    patterns: [
      /\b(?:send|give|share|tell|text|reply with|enter|confirm|verify)\b[^.!?\n]{0,40}\b(?:password|passcode|pin|verification code|login code|security code|one[- ]time code|otp|6[- ]digit code|2fa code|the code)\b/gi,
      /\b(?:ssn|social security(?: number)?|bank (?:login|password)|routing number|card number|cvv|mother'?s maiden name)\b/gi,
      /\b(?:your|my|the) password\b/gi,
      /\bcode (?:i|we) (?:just )?sent\b/gi,
    ],
  },
  {
    id: 'urgency',
    title: 'Rushes you',
    weight: 15,
    color: 'orange',
    why: 'Scammers want you to act before you think. Real organizations give you time and don’t threaten to close your account in an hour.',
    patterns: [
      /\b(?:act now|right now|immediately|urgent(?:ly)?|asap|final (?:notice|warning|reminder)|last chance|expires? (?:today|tonight|soon|in \d+)|within (?:the next )?\d+ ?(?:hours?|hrs?|minutes?|mins?)|in the next \d+ ?(?:hours?|minutes?)|before it'?s too late|don'?t delay|time[- ]sensitive|limited time)\b/gi,
      /\b(?:will be|has been|is being|have been) (?:suspended|locked|deactivated|disabled|closed|terminated|deleted|banned)\b/gi,
    ],
  },
  {
    id: 'payment',
    title: 'Wants an odd kind of payment',
    weight: 30,
    color: 'red',
    why: 'Gift cards, crypto, wire transfers and payment apps are like cash: once sent, the money is gone. Real businesses and the government never ask to be paid in gift cards.',
    patterns: [
      /\b(?:gift ?cards?|itunes cards?|google play cards?|steam cards?|apple cards?|amazon cards?)\b/gi,
      /\b(?:bitcoin|btc|crypto(?:currency)?|usdt|ethereum|eth wallet|crypto wallet)\b/gi,
      /\b(?:wire (?:transfer|the money)|western union|moneygram)\b/gi,
      /\b(?:zelle|cash ?app|venmo)\b[^.!?\n]{0,30}\b(?:me|it|send|pay|fee|\$)/gi,
      /\b(?:pay|send)\b[^.!?\n]{0,25}\b(?:fee|deposit|processing charge|release fee|shipping fee)\b/gi,
    ],
  },
  {
    id: 'prize',
    title: 'Too good to be true',
    weight: 25,
    color: 'orange',
    why: 'You can’t win a contest you didn’t enter, and nobody gives away iPhones, gift cards or easy money for clicking a link.',
    patterns: [
      /\b(?:you(?:'ve| have)? (?:been )?(?:won|selected|chosen)|congratulations|congrats|winner|claim your|you are eligible|lucky (?:winner|user)|exclusive (?:offer|reward))\b/gi,
      /\b(?:free (?:iphone|ipad|money|gift|robux|v-?bucks|nitro|skins?|followers|airpods|ps5)|giveaway|reward points?|cash prize|grant money)\b/gi,
      /\b(?:easy money|make \$?\d[\d,]* (?:a|per) (?:day|week|hour)|earn \$?\d[\d,]* (?:a|per)|guaranteed (?:income|returns?|profit)|double your money|get rich)\b/gi,
    ],
  },
  {
    id: 'threat',
    title: 'Threatens or scares you',
    weight: 25,
    color: 'red',
    why: 'Fear makes people panic. Police, the IRS and schools don’t threaten arrest by text. If someone says they have embarrassing photos of you, it’s sextortion: don’t pay, stop replying, and tell a trusted adult. It is not your fault.',
    patterns: [
      /\b(?:arrest(?:ed)?|warrant|lawsuit|legal action|sue you|police will|jail|deport(?:ed|ation)?|criminal charges?)\b/gi,
      /\b(?:(?:i|we) (?:have|got|recorded) (?:your |some )?(?:pics|photos|pictures|videos?|nudes)|send (?:them|it) to (?:all )?your (?:friends|followers|family|contacts)|leak (?:them|it|your))\b/gi,
      /\b(?:your (?:account|device|phone|computer) (?:has been|was|is) (?:hacked|compromised|infected)|virus (?:has been )?detected)\b/gi,
    ],
  },
  {
    id: 'secrecy',
    title: 'Asks you to keep a secret',
    weight: 25,
    color: 'red',
    why: 'Someone who tells you not to tell your parents, friends or the bank is trying to cut you off from people who would spot the scam.',
    patterns: [
      /\b(?:don'?t|do not|never) (?:tell|let|show) (?:anyone|anybody|mom|dad|(?:your )?(?:parents?|mom|dad|family|friends|bank|teacher))\b/gi,
      /\b(?:keep (?:this|it) (?:a )?(?:secret|between us|private|quiet)|our (?:little )?secret|just between (?:us|you and me))\b/gi,
    ],
  },
  {
    id: 'newnumber',
    title: 'Claims to be someone you know, on a new number',
    weight: 20,
    color: 'orange',
    why: 'Scammers pretend to be a friend or family member who “lost their phone”. Call or text the person on the number you already have before doing anything.',
    patterns: [/\b(?:(?:this is|it'?s) my new (?:number|phone|account)|i (?:lost|broke|dropped) my phone|new phone,? who (?:dis|this)|my old account (?:got|was) hacked)\b/gi],
  },
  {
    id: 'move',
    title: 'Wants to move to another app',
    weight: 12,
    color: 'orange',
    why: 'Scammers move you to private apps where there’s less moderation and it’s harder to report them.',
    patterns: [/\b(?:add me on|text me on|message me on|dm me on|talk on|move to|switch to|reach me on|contact me on) (?:whats ?app|telegram|signal|snap(?:chat)?|kik|wickr|discord|insta(?:gram)?)\b/gi],
  },
  {
    id: 'delivery',
    title: 'Fake delivery problem',
    weight: 20,
    color: 'orange',
    why: 'One of the most common text scams. Real carriers don’t text you a link to pay a fee or update your address. Check tracking in the carrier’s own app.',
    patterns: [
      /\b(?:package|parcel|shipment|delivery|order)\b[^.!?\n]{0,40}\b(?:could not be delivered|undeliverable|on hold|held|failed|was returned|pending|suspended|incomplete address)\b/gi,
      /\b(?:update|confirm|verify|re-?enter) (?:your )?(?:shipping |delivery |home )?address\b/gi,
      /\bredelivery\b/gi,
    ],
  },
  {
    id: 'job',
    title: 'Job or money that seems off',
    weight: 25,
    color: 'red',
    why: 'Real jobs don’t hire you by text without an interview, and never ask you to move money through your account. That can make you part of a crime, called being a money mule.',
    patterns: [
      /\b(?:mystery shopper|secret shopper|personal assistant job|remote job offer|hiring (?:now|immediately)|no experience (?:needed|required)|work from (?:home|your phone)\b[^.!?\n]{0,30}\$)\b/gi,
      /\b(?:deposit (?:a |the |this )?check|cash (?:a |the )?check|receive (?:money|funds|payments?) (?:into|in|to|through) your (?:account|bank)|send (?:the |it )?(?:rest|remainder|difference) back)\b/gi,
    ],
  },
  {
    id: 'generic',
    title: 'Doesn’t know your name',
    weight: 8,
    color: 'yellow',
    why: 'Companies you have an account with usually use your name. “Dear customer” or “Dear user” often means a message was sent to thousands of people at once.',
    patterns: [/\b(?:dear (?:customer|user|member|client|account holder|valued customer|sir\/madam|sir or madam|friend)|hello (?:customer|user)|attention user)\b/gi],
  },
  {
    id: 'clickbait',
    title: 'Pushes you to click or call',
    weight: 8,
    color: 'yellow',
    why: 'Scams nearly always want you to tap a link or call a number. When in doubt, go to the company’s app or type its website yourself.',
    patterns: [/\b(?:click (?:here|the link|below|this link)|tap (?:here|the link|below)|log ?in (?:here|now|below)|call (?:us )?(?:now|immediately|this number)|follow (?:the|this) link|visit the link)\b/gi],
  },
  {
    id: 'gaming',
    title: 'Free game currency',
    weight: 20,
    color: 'orange',
    why: 'Free Robux, V-Bucks, Nitro or skins generators are scams that steal accounts. Game companies only give these out inside their own apps.',
    patterns: [/\b(?:free|unlimited|generator for|get) (?:robux|v-?bucks|vbucks|nitro|discord nitro|skins?|gems|coins|minecoins|steam (?:wallet|gift))\b/gi, /\b(?:robux|v-?bucks|nitro) (?:generator|giveaway|for free)\b/gi],
  },
];

// Find every match for every rule, with positions for highlighting.
export function matchRules(text) {
  const hits = [];
  for (const rule of RULES) {
    const spans = [];
    for (const pattern of rule.patterns) {
      pattern.lastIndex = 0;
      let m;
      while ((m = pattern.exec(text))) {
        if (!m[0]) {
          pattern.lastIndex += 1;
          continue;
        }
        spans.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
      }
    }
    if (spans.length) hits.push({ rule, spans: mergeSpans(spans) });
  }
  return hits;
}

export function mergeSpans(spans) {
  const sorted = spans.slice().sort((a, b) => a.start - b.start || b.end - a.end);
  const out = [];
  for (const s of sorted) {
    const last = out[out.length - 1];
    if (last && s.start <= last.end) {
      if (s.end > last.end) {
        last.end = s.end;
        last.text = null;
      }
    } else {
      out.push({ ...s });
    }
  }
  return out;
}
