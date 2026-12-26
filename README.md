# UK IR35 Rate

A local, zero-lead-gen calculator comparing **Inside IR35 (Umbrella PAYE)** vs **Outside IR35 (Limited Company salary + dividends)** true take-home day rates for UK contractors (`GB`).

- **Public Directory**: [Web Apps by TaiOne](https://peterkuo.github.io/webApps/)
- **Live Site**: https://peterkuo.github.io/uk-ir35-rate/

## What it calculates (2026/27 & 2025/26 HMRC rates)

- **Inside IR35 (Umbrella PAYE)**: Deducts weekly umbrella margin, **15% Employer NI** above the £5,000 Secondary Threshold, and optional **0.5% Apprenticeship Levy** from the assignment rate before calculating Personal Allowance (including the £100k–£125,140 taper), Income Tax (England/Wales/NI or Scotland), and Employee NI (8% / 2%).
- **Outside IR35 (Limited Company)**: Deducts annual Ltd expenses, director salary (£12,570 or £5,000), and Employer NI on salary (unless Employment Allowance is claimed) before **Corporation Tax** (19% small profits ≤ £50k, 25% main ≥ £250k, with Marginal Relief in between) and **Dividend Tax** (£500 allowance; 10.75% / 35.75% / 39.35% in 2026/27, or 8.75% / 33.75% / 39.35% in 2025/26).
- **Equivalent Inside Day Rate**: Solves for the Inside IR35 day rate needed to match your Outside IR35 net take-home pay.

> **Disclaimer**: Local estimate only — not formal legal, accounting, or IR35 status advice.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/uk-ir35-rate/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S` or **? → Download offline HTML** to save a self-contained single-file HTML copy that works completely offline.

For iPhone and iPad, use Safari’s Share menu and Add to Home Screen. For Android phones and tablets, open Chrome’s menu and choose Install or Add to Home screen.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
