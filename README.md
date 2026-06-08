# Playwright SauceDemo E2E

End-to-end UI test suite for the Sauce Labs SauceDemo e-commerce app, built with Playwright + TypeScript and the Page Object Model.

![Playwright Tests](https://github.com/OShalaby/playwright-saucedemo-e2e/actions/workflows/playwright.yml/badge.svg)

## What this demonstrates

- End-to-end UI automation of a realistic e-commerce flow (login → browse → cart → checkout → confirmation).
- Clean **Page Object Model** design: one class per page, locators as readonly properties, action methods returning Promises, zero raw selectors in specs.
- **Data-driven testing** for authentication boundary cases from a single fixtures source.
- Semantic, resilient locators (`getByRole`, `getByPlaceholder`, stable `data-test` ids) over brittle XPath/CSS.
- **Web-first assertions** with auto-waiting (`expect(locator).toHaveText/toBeVisible/toHaveCount`) — no hard-coded sleeps or manual waits.
- Numeric/business-logic validation (price sort order, totals math: subtotal + tax = total).
- **CI integration** via GitHub Actions with HTML report artifacts, retries, and trace-on-retry.

## Tech stack

- [Playwright Test](https://playwright.dev/) `^1.60.0`
- TypeScript `^5.4.0`
- Node.js 20
- GitHub Actions (CI)

## Test coverage

**`tests/login.spec.ts`**
- `standard_user` logs in successfully and lands on the inventory page.
- `locked_out_user` is rejected with the lockout error.
- Empty username is rejected with "Username is required".
- Empty password is rejected with "Password is required".
- Wrong password is rejected with the credentials-mismatch error.

**`tests/inventory.spec.ts`**
- Exactly 6 products are displayed.
- Sort "Price (low to high)" yields ascending prices.
- Sort "Name (Z to A)" yields descending names.
- Adding a product shows cart badge `1`; removing it clears the badge.

**`tests/cart.spec.ts`**
- Adding two products shows both in the cart.
- Removing one item leaves exactly the other.
- "Continue Shopping" returns to the inventory page with the cart preserved.

**`tests/checkout.spec.ts`**
- Full happy path: add product → cart → checkout → fill info → totals math verified (subtotal + tax = total) → finish → "Thank you for your order!".
- Missing first name blocks checkout with "First Name is required" and stays on step one.

## Project structure

```
playwright-saucedemo-e2e/
├── .github/
│   └── workflows/
│       └── playwright.yml        # CI pipeline
├── fixtures/
│   └── users.ts                  # public demo creds + data-driven login cases
├── pages/                        # Page Object Model
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   ├── CheckoutStepOnePage.ts
│   ├── CheckoutStepTwoPage.ts
│   └── CheckoutCompletePage.ts
├── tests/
│   ├── login.spec.ts
│   ├── inventory.spec.ts
│   ├── cart.spec.ts
│   └── checkout.spec.ts
├── playwright.config.ts
├── tsconfig.json
├── package.json
└── .gitignore
```

## Running locally

```bash
git clone https://github.com/OShalaby/playwright-saucedemo-e2e.git
cd playwright-saucedemo-e2e
npm install
npx playwright install
npm test
npm run report
```

Useful variants:

```bash
npm run test:headed   # run with a visible browser
npm run test:ui       # Playwright UI mode (watch / time-travel debugging)
```

> **Credentials note:** This suite uses the official, publicly documented SauceDemo demo accounts (`standard_user`, `locked_out_user`, `problem_user`, `performance_glitch_user`, all with password `secret_sauce`). These are not secrets — they are published by Sauce Labs at https://www.saucedemo.com — and are committed in `fixtures/users.ts` purely so the suite is reproducible.

## CI

Every push and pull request to `main` triggers the **Playwright Tests** workflow (`.github/workflows/playwright.yml`) on `ubuntu-latest` (30-minute timeout):

1. Checks out the repo (`actions/checkout@v4`).
2. Sets up Node 20 (`actions/setup-node@v4`).
3. Installs dependencies (`npm ci || npm install`).
4. Installs the Chromium browser with OS deps (`npx playwright install --with-deps chromium`).
5. Runs the suite (`npx playwright test`) with 2 retries and trace-on-first-retry.
6. Uploads the HTML report as the `playwright-report` artifact (`actions/upload-artifact@v4`, `if: always()`, 14-day retention) so results are available even when tests fail.

## Author

Omar Shalaby — SDET / QA Automation Engineer. Hire me on Upwork: https://www.upwork.com/freelancers/~01b3032fe5e6492806
