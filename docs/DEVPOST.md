# GenHacks submission kit: Scam Radar

Copy each section into the matching Devpost box. Fill in the parts in [brackets] yourself.

**Name:** Scam Radar
**Tagline:** Paste a suspicious text and see the red flags, where every link really goes, and what to do next. 100% private.
**Live demo:** https://marksheininwork-netizen.github.io/scam-radar/
**Code:** https://github.com/marksheininwork-netizen/scam-radar
**Built with:** html, css, javascript, github-pages, service-worker, pwa

## Inspiration
[Add one or two sentences in your own words, for example a scam text you or someone you know got.]
In 2024, people reported losing $470 million to scams that started with a text, five times the 2020 amount, and fake delivery texts were the most common kind (FTC, April 2025). Teens also get scams made just for them: free game currency, fake jobs, "is this you?" DMs and threats to share photos. Most checkers are built for adults or make you upload private messages. I wanted a tool that explains *why* a message is risky, so people learn to spot the next one on their own.

## What it does
- Gives a 0–100 risk score and a clear verdict.
- Highlights the exact risky words in the message.
- Checks for 13 kinds of red flags, from asking for login codes to sextortion threats.
- Unmasks links: shows the real domain and catches lookalikes like "arnazon", brand names hidden in subdomains, IP links, shorteners and risky endings.
- Gives next steps that fit the flags found (forward texts to 7726, never share codes, where to report).
- "Scam or safe?" practice game with 10 realistic messages.
- A Get help page for people who already clicked, paid or shared, with links to Take It Down, the CyberTipline and ReportFraud.ftc.gov.
- Everything runs in the browser: no server, no accounts, no tracking, and a strict security policy blocks the page from sending data anywhere.

## How we built it
Plain HTML, CSS and JavaScript with no framework, hosted free on GitHub Pages. The detector is rule-based: each red flag has text patterns, a weight and a plain-English explanation. The link checker takes out the real domain, undoes common letter swaps (rn→m, 0→o, 1→l) and compares it with a list of official brand sites. A service worker makes it work offline. 13 automated tests check the analyzer and link checker.

## Challenges
- Catching scams without flagging real messages. A real "your verification code is 123456" text is safe, but "send me the code you just got" is a scam, so the rules look at who is asking for what.
- Curly apostrophes from phones broke some patterns, so the analyzer cleans up the text first.
- Making it private: a Content Security Policy blocks all outside connections.

## Accomplishments
- Every scam in the practice set scores medium or high, and every safe one scores low.
- It explains every point of its score instead of being a black box.

## What we learned
[Add a sentence in your own words.]

## What's next
- Support for screenshots of messages (reading text from an image on the device).
- More languages, starting with Spanish.
- A browser extension that checks links before you open them.

## AI disclosure
This project was built with help from Claude (Anthropic), an AI assistant, which wrote much of the code and text. [Say what you did yourself: for example, you chose the idea, decided the features, tested it on your own messages, and reviewed the wording.]

## Demo video plan (up to 3 minutes, no face needed)
1. 0:00–0:20: Show the problem stat ($470M to text scams in 2024).
2. 0:20–1:10: Click "Try an example" on a fake USPS text. Point out the score, the highlighted words, and the unmasked link.
3. 1:10–1:40: Paste a safe message and show it scores low.
4. 1:40–2:20: Play two rounds of "Scam or safe?".
5. 2:20–2:50: Show the Get help page and the privacy note.

## Three questions judges might ask
1. **Why rules instead of AI?** Rules work offline, keep messages private, and can explain every point of the score. An AI model would need a server or a large download.
2. **What if it misses a scam?** The verdict says it can't promise a message is safe, and the steps always say to check with the sender another way when money or codes are involved.
3. **How do you know it works?** 13 automated tests plus a practice set of 18 messages: every scam scores medium or high and every safe message scores low.
