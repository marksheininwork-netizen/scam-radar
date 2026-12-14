# Scam Radar

**Paste a suspicious text, DM or email. Scam Radar highlights the red flags, unmasks every link, and tells you exactly what to do next.** It runs entirely in your browser: nothing you paste is uploaded.

**Live site:** https://marksheininwork-netizen.github.io/scam-radar/

![Scam Radar checking a fake delivery text](docs/screens/check.png)

## The problem

Scams that start with a text message are growing fast. In 2024, people told the FTC they lost **$470 million** to text scams, **five times** the 2020 amount, and the most reported kind was the fake package-delivery text ([FTC, April 2025](https://www.ftc.gov/news-events/news/press-releases/2025/04/new-ftc-data-show-top-text-message-scams-2024-overall-losses-text-scams-hit-470-million)). Across all scams, people reported losing **$12.5 billion** in 2024 ([FTC, March 2025](https://www.ftc.gov/news-events/news/press-releases/2025/03/new-ftc-data-show-big-jump-reported-losses-fraud-125-billion-2024)).

Teens get these texts too, plus scams made for them: fake game-currency giveaways, "is this you in this video?" DMs, fake jobs, and threats to share photos. Most scam checkers are made for adults, or they ask you to upload private messages to a server. Scam Radar explains in plain words *why* a message is risky, so people learn to spot the next one on their own.

## Features

- **Instant risk check.** A 0–100 score and a clear verdict: Low risk, Be careful, or Likely a scam.
- **Highlighted message.** The exact words that are red flags are marked in red, orange or yellow.
- **13 red-flag detectors:** asking for codes or passwords, urgency, gift card and crypto payment, prizes, threats and sextortion, secrecy, "new number" texts, moving the chat to another app, fake deliveries, fake jobs, generic greetings, clickbait, and free game-currency offers.
- **Link unmasker.** Shows where each link really goes and catches lookalike domains (`arnazon`, `netf1ix`), brand names hidden in subdomains, IP-address links, link shorteners, punycode, risky endings like `.top`, and `@` tricks. Real sites like `usps.com` are recognized as official.
- **What to do now.** Next steps that match the flags found, such as forwarding scam texts to 7726, never sharing login codes, and where to report.
- **Copy report.** Copies a short summary so you can send it to a parent or friend.
- **Practice game: "Scam or safe?"** 10 realistic messages (6 scams, 4 safe), with the red flags shown after each answer. Your best score is saved on the device.
- **Red flags guide** and a **Get help** page for anyone who already clicked, paid or shared something, with links to Take It Down, the CyberTipline and ReportFraud.ftc.gov.
- **Private by design.** No server, no accounts, no trackers, no cookies. A strict Content Security Policy blocks the page from sending data anywhere.
- Works offline once loaded, can be installed like an app, has light and dark mode, works with a keyboard and screen reader, and respects reduced-motion settings.

| Practice game | Red flags guide | Phone |
| --- | --- | --- |
| ![](docs/screens/practice.png) | ![](docs/screens/flags.png) | ![](docs/screens/mobile.png) |

## How it works

Scam Radar is a static site in plain HTML, CSS and JavaScript, with no framework and no build step.

- `js/rules.js` holds the red-flag rules. Each rule has a weight, a color, a plain-English "why", and text patterns.
- `js/url.js` finds links, takes out the real domain (including two-part endings like `.co.uk`), undoes lookalike letter swaps (`rn`→`m`, `0`→`o`, `1`→`l`), and compares the result against a list of official brand domains.
- `js/analyze.js` adds up the flags into a score (capped at 100), with an extra boost when urgency comes together with a request for codes, money or a link.
- `js/app.js` draws the page: the verdict, highlights, link cards, practice game and help pages.

The analysis uses rules, not an AI model, so it is fast, works offline, and can explain every point of its score.

## Run it yourself

You need a computer with [Node.js](https://nodejs.org) (for tests) or Python (for a quick local server).

```bash
git clone https://github.com/marksheininwork-netizen/scam-radar.git
cd scam-radar
python3 -m http.server 8000
# open http://localhost:8000
```

Run the tests:

```bash
npm test
```

## Limits

Scam Radar looks for common warning signs. It can miss new tricks and can't promise a message is safe. When money, codes or personal info are involved, check with the sender another way first.

## Built with

- Fonts: [Inter](https://rsms.me/inter/) and [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) (SIL Open Font License, files in `fonts/`).
- All practice messages are made up. Real company domains appear only as examples of safe links.
- **AI disclosure:** this project was built with help from Claude (Anthropic), an AI assistant, which wrote much of the code and text with me. I chose the idea and features, and I tested and reviewed the app.

## License

MIT © 2026 Maria Sheinin
