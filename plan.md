# Plan: Net worth and early-retirement tracker for the US and Canada, Android first

## Why this app

- Finance apps earn the most per user in the US and Canada.
- Few apps handle US accounts (401k, IRA, Roth, HSA) and Canadian accounts (RRSP, TFSA, FHSA) together.
- Users enter balances by hand once a month, so there's no server, no login, no bank sync and very little support. That keeps maintenance low for the first year.
- Flutter lets you reuse almost all the code when you move to iOS, so the app can grow later.

## Total cost

| Item | Cost |
|------|------|
| Google Play developer account | $25 one-time |
| Privacy policy page (GitHub Pages or Google Sites) | $0 |
| RevenueCat for subscriptions, Play Console stats and crash reports | $0 |
| Apple Developer account, only after the $25/month goal | $99/yr |
| **Total** | **$25 now, $124 after iOS** |

## Phase 0: Check the market before coding

- Check your employment contract for clauses on side jobs and who owns your code.
- Create the Play developer account and finish identity verification.
- Type these into Play Store search and write down the autocomplete suggestions:
  - "net worth tracker"
  - "FIRE calculator"
  - "retirement calculator"
  - "TFSA"
  - "RRSP"
- For the top 10 apps in those results, note installs, rating, when they were last updated, and their 1–2 star reviews.
- Before moving on: find at least 3 complaints that keep repeating which your app will fix.

## Phase 1: First version (Android only)

| Screen | What it does |
|--------|--------------|
| Setup | Country (US or Canada), currency, optional yearly expenses |
| Dashboard | Net worth, change since last month, % of the way to financial independence |
| Accounts | Assets and debts, with ready-made US and Canadian account types |
| Monthly update | Update every balance on one screen. This is what brings people back each month |
| History | Net worth chart over time |
| Retirement calculator | How much you need to retire (yearly expenses ÷ 4%), and years until you get there |
| Settings | PIN or fingerprint lock, export/import, disclaimer, privacy policy |

- **Free:** up to 5 accounts, the dashboard, history and the basic calculator.
- **Premium:** unlimited accounts, projections and what-if scenarios, a home-screen widget, combined USD and CAD totals, and CSV export.
- **Pricing:** a 7-day free trial, then $3.99/month, $29.99/year, or $59.99 one-time for lifetime access.
- **Tech:** Flutter for the app and Drift (SQLite) to store data on the phone.
- **Packages:** fl_chart for charts, local_auth for the lock, home_widget for the widget, RevenueCat's Flutter SDK for subscriptions.
- **Backup:** Android's built-in automatic backup plus manual export.
- **To keep maintenance low:** no ad networks, no login, no backend, and as few packages as possible.
- **Write unit tests for every calculation.** Wrong numbers destroy trust in a finance app.

## Phase 2: Closed test (Google requires this)

- New personal developer accounts must run a closed test with at least 12 testers opted in for 14 days in a row before going public. Use friends, colleagues, or tester-swap communities.
- Prepare the store listing:
  - Title (30 characters max), e.g. "Net Worth Tracker & FIRE Calc".
  - Short description (80 characters) packed with keywords.
  - Long description: Google searches this text, so use your keywords naturally.
  - Graphics: 4–8 screenshots showing results, plus a feature graphic.
- Fill in the Play Console forms:
  - Data safety: say financial data stays on the device, and declare RevenueCat's purchase data.
  - Financial features declaration.
- Put this line in the listing: **"Your financial data never leaves your phone."** It's your strongest trust message.

## Phase 3: Launch, until you reach $25/month

- Who to target: US and Canada.
- Reddit: r/PersonalFinanceCanada, r/financialindependence, r/Fire, r/Bogleheads and r/canadianinvestor. Follow each subreddit's self-promotion rules and offer early users free premium through Play promo codes.
- Reviews: use Google's in-app review prompt after a good moment, such as the 3rd monthly update or net worth going up.
- The $25/month goal means about 8–10 paying users. At a 2–3% paying rate, that needs roughly 300–500 installs a month.

## Phase 4: Improve, with small high-impact changes only

- Store listing tests (free in Play Console): A/B test the icon, screenshots and short description. This is your biggest lever for the least effort.
- Price experiments in Play Console.
- Paywall timing: show it after the first monthly update or when the user adds a 6th account.
- Search terms: check which searches bring installs, and strengthen those keywords.

## Phase 5: iOS, once you hit $25/month

- Pay the $99 Apple fee.
- If you don't have a Mac, use Codemagic's free tier to build.
- Reuse the Flutter code. RevenueCat links subscriptions across both stores.
- Add an iOS widget (WidgetKit) and Face ID.
- iOS store listing: title, subtitle and the 100-character keyword field. Unlike Google, Apple doesn't search your long description.
- In the US, iOS often earns 2–3× Android.

## Phase 6: Grow, once revenue is steady

In order of value:

1. **Partner sharing.** This becomes the first step toward your family-finance app.
2. **More countries:** UK accounts (ISA, SIPP) and Australia (super). This only needs new account types and a translated listing, on the same code.
3. **Related apps on the same code:** a debt payoff planner, a standalone retirement calculator, a home inventory app. Each one advertises the others.
4. **Free web calculator pages** that rank in Google search and link to the app.
5. **Budget and expense tracking,** moving toward the full family-finance app.

## Maintenance in the first year

| How often | Task |
|-----------|------|
| Weekdays (1–2 h) | One small task: a bug, a keyword, a listing test, or replying to reviews |
| Weekends | One feature, or one marketing post |
| Weekly | Check Android vitals (crashes) and new reviews |
| Yearly | Update the app to Google's required Android version, or it gets hidden from new users |

## Realistic monthly revenue

| Scenario | Android only | Android + iOS |
|----------|--------------|----------------|
| Low | $10–50 | $30–150 |
| Medium (steady listing tests and new features) | $300–1,000 | $1–2.5k |
| High (top few percent of apps) | $2–4k | $5–10k+ |

## Biggest risks and how to handle them

- **Few installs:** test store listings and run keyword experiments continuously.
- **Losing motivation:** use your weekday Deep Block for app work, so it's part of the system and not extra effort.
- **Trust:** show the disclaimer that the app is "for education, not financial advice", keep data on the phone only, and get the calculations right.

---

# Module Delivery Plan (80/20 prioritized)

Build module-wise as vertical slices — each slice ends with something that
runs on a phone. Do NOT build "all requirements at once." Feed the AI only
the current module's requirements per session, and verify each module on
device before starting the next.

## Tier 1 — The core product (~80% of user value)

**M1. Data foundation + Accounts screen**
- Local SQLite database (Drift): accounts, monthly balance snapshots, settings
- Add/edit/delete assets & debts with ready-made types:
  - US: Checking, Savings, 401k, IRA, Roth IRA, HSA, Brokerage
  - CA: TFSA, RRSP, FHSA
  - Both: Mortgage, Credit Card, Loans
- Country picker (US/CA) and currency, which every later screen depends on
- Why first: nothing can be calculated or displayed without data existing.

**M2. Monthly update screen**
- One screen listing every account, editable balance field beside each,
  single Save → writes a dated snapshot
- Why second: the plan's stated retention engine — "what brings people back
  each month." The app has zero value without a second data entry.

**M3. Dashboard**
- Net worth (assets − debts), change since last month, % progress toward
  FIRE number
- Why third: the emotional payoff screen, pure derived math on M1+M2.
  Unit-test every calculation — wrong numbers destroy trust in a finance app.

**M4. History chart**
- Line chart of net worth per monthly snapshot (fl_chart)
- Why fourth: users need visible proof of progress; without it they churn
  by month 3.

**M5. Retirement calculator**
- FIRE number = yearly expenses ÷ 4%; years-to-FI from current net worth +
  monthly savings + assumed return rate
- Why fifth: depends on net worth data, but it's the search keyword
  ("FIRE calculator") that drives installs.

## Tier 2 — Trust layer (~next 15%)

**M6. Settings:** PIN/fingerprint lock (local_auth), export/import,
disclaimer, privacy policy link. Carries the plan's trust message ("data
never leaves your phone") and the no-backend backup story.

**M7. Setup/onboarding:** country, currency, optional annual expenses.
Small, but first-launch users bounce without it.

## Tier 3 — Monetization (only after Tier 1 works)

**M8. Premium gate** — 5-account free limit; paywall triggers on 6th account
or 2nd monthly update (Phase 4's proven timing).
**M9. RevenueCat subscriptions** — 7-day trial, $3.99/mo, $29.99/yr, $59.99
lifetime.
**M10. Premium features** — home-screen widget, projections/what-if
scenarios, CSV export, combined USD/CAD totals.

## Delivery as working slices

| Slice | Modules | Result on your phone |
|-------|---------|----------------------|
| 1 | M1 + M2 + M3 | A genuinely usable net worth tracker |
| 2 | M4 + M5 | Chart + FIRE calc → Phase 1 scope complete |
| 3 | M6 + M7 | Closed-test candidate (Phase 2) |
| 4 | M8–M10 | Paid launch candidate (Phase 3) |

## Explicitly not in the first version

Bank sync, login/backend, partner sharing, iOS build, additional countries
(UK/AU).
