'use strict';

const messages = {
  "en": {
    "name": "English (UK)",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "help": "Help & tax settings",
    "close": "Close",
    "taxSettings": "Tax settings",
    "dayRateLabel": "Contract day rate (£)",
    "workingDaysLabel": "Working days / year",
    "insideTitle": "Inside IR35",
    "insideTag": "Umbrella PAYE",
    "outsideTitle": "Outside IR35",
    "outsideTag": "Ltd Company",
    "perDay": "/day",
    "shareSummary": "Share summary",
    "clear": "Reset defaults",
    "breakdownTitle": "Annual breakdown",
    "colItem": "Item",
    "settingsHeading": "Tax & company assumptions",
    "taxYearLabel": "UK tax year",
    "nationLabel": "Tax nation",
    "umbrellaMarginLabel": "Umbrella margin (£/week)",
    "ltdExpensesLabel": "Ltd costs & accountancy (£/yr)",
    "directorSalaryLabel": "Director salary",
    "dividendCapLabel": "Dividend extraction",
    "levyLabel": "Include 0.5% Apprenticeship Levy (typical large umbrella)",
    "eaLabel": "Claim Employment Allowance on Ltd salary (2+ employees only)",
    "copyLinkBtn": "Copy shareable link with settings",
    "guideHeading": "How it works",
    "guideInside": "Inside IR35 (Umbrella): The assignment rate pays employer costs first. Your umbrella margin, 15% Employer NI above £5,000, and optional 0.5% Apprenticeship Levy are deducted from the contract rate before your taxable PAYE salary. Rolled-up holiday pay (12.07%) is neutral across total annual pay.",
    "guideOutside": "Outside IR35 (Limited Company): Business expenses, director salary, and any 15% Employer NI on salary are deducted before Corporation Tax (19% up to £50k profit, 25% above £250k, with Marginal Relief in between). Remaining profits are taxed as dividends (£500 allowance, then 10.75% / 35.75% / 39.35% in 2026/27; 8.75% / 33.75% / 39.35% in 2025/26).",
    "guideDisclaimer": "Local estimate only — not formal legal, accounting, or tax advice. Verify your tax code, student loans, pension contributions, and IR35 status determination with a qualified UK accountant or HMRC guidance.",
    "resultsDisclaimer": "Local estimate only — not formal legal or tax advice. Based on HMRC 2026/27 (or 2025/26) UK Income Tax, Class 1 NI (15% Employer NI above £5,000), Dividend Tax, and Corporation Tax rates. GB only.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "otherApps": "View other apps by TaiOne ↗",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "shareApp": "Share this app"
  }
};

function detectLanguage() {
  return 'en';
}

if (typeof module !== 'undefined') module.exports = { messages, detectLanguage };
