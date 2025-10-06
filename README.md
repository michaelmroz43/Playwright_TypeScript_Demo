# Playwright + TypeScript Demo (Sauce Demo)

End-to-end UI tests using **Playwright** and **TypeScript** against the public [Sauce Demo](https://www.saucedemo.com/) store.  
Covers login, add-to-cart, cart verification, and full checkout with price math — implemented with a clean **Page Object Model (POM)**.

---

## ✨ Features
- **Page Objects:** `LoginPage`, `ProductPage`, `ProductCard`, `AppHeader`, `CartPage`, `Checkout*`
- **Deterministic selectors:** role-based queries + scoped locators
- **Secure creds:** load from `.env` (no hard-coded passwords)
- **Debug-friendly:** VS Code launch config, Playwright Inspector, `PWDEBUG`
- **CI-ready:** sample GitHub Actions workflow
- **Windows-friendly:** notes for PowerShell + CRLF/LF line endings

---

## 🚀 Quick Start

### 1) Install dependencies
```bash
# Node 18+ recommended
npm ci  # or: npm install

# Install Playwright browsers
npx playwright install
```

### 2) Configure credentials
Create a **.env** file in the project root (do NOT commit this file):
```ini
STANDARD_USERNAME=standard_user
LOCKED_OUT_USER_USERNAME=locked_out_user
PROBLEM_USER_USERNAME=problem_user
ERROR_USER_USERNAME=error_user
PASSWORD=secret_sauce
```

### 3) Run tests
```bash
# All tests (headless)
npx playwright test

# Headed browser
npx playwright test --headed

# Single spec
npx playwright test tests/specs/checkout.spec.ts --headed

# View HTML report
npx playwright show-report
```

> **Windows PowerShell tip:** environment variables are set with `$env:VAR="value"` (not `VAR=value`).

---

## 🧱 Project Structure
```
.
├─ tests/
│  ├─ pages/
│  │  ├─ login-page.ts
│  │  ├─ product-page.ts        # ProductPage + ProductCard
│  │  ├─ app-header.ts
│  │  ├─ cart-page.ts
│  │  └─ checkout.ts            # CheckoutStepOnePage / StepTwoPage / Complete
│  └─ specs/
│     ├─ standard_user.spec.ts
│     ├─ error_user.spec.ts
│     └─ checkout.spec.ts
├─ playwright.config.ts
├─ package.json
└─ .env                         # not committed
```

---

## 🧩 Page Object Usage

### Login
```ts
await loginPage.goto();
await loginPage.login(process.env.STANDARD_USERNAME, process.env.PASSWORD);
// or: await loginPage.login(); // if USERNAME/PASSWORD set in .env as USERNAME/PASSWORD
```

### Product (list & cart)
```ts
// List-scoped product card
const card = new ProductCard(page, 'Sauce Labs Backpack');
await card.addToCart();

// Cart-scoped product card
const cartCard = ProductCard.inCart(page, 'Sauce Labs Backpack');
await expect(cartCard.description).toContainText('sleek, streamlined Sly Pack');
```

### Header (cart icon)
```ts
await header.expectCartCount(1);
await header.openCart();
```

### Checkout overview math
```ts
const sumPrices = await overview.sumOfItemPrices();
const { itemTotal, tax, total } = await overview.getUiTotals();
expect(itemTotal).toBeCloseTo(sumPrices, 2);
expect(total).toBeCloseTo(itemTotal + tax, 2);
```

---

## ⚙️ VS Code Debugging

Create **.vscode/launch.json**:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Playwright Tests",
      "program": "${workspaceFolder}/node_modules/@playwright/test/cli.js",
      "args": ["test", "--headed"],
      "cwd": "${workspaceFolder}",
      "console": "integratedTerminal",
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```

- Start with **F5**. Set breakpoints or use `debugger;` in tests.
- Inspector without launch.json:
  ```bash
  # Pauses before the first action and opens Playwright Inspector
  PWDEBUG=1 npx playwright test --headed
  ```
- Pause at a line:
  ```ts
  await page.pause();
  ```

---

## 🤖 GitHub Actions (CI)

`.github/workflows/playwright.yml`
```yaml
name: Playwright Tests
on:
  push: { branches: [ main ] }
  pull_request: { branches: [ main ] }

jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }

      - name: Install deps
        run: npm ci

      - name: Install Playwright Browsers
        run: npx playwright install --with-deps

      - name: Run tests
        env:
          STANDARD_USERNAME: ${{ secrets.STANDARD_USERNAME }}
          PASSWORD: ${{ secrets.APP_PASSWORD }}
        run: npx playwright test

      - name: Upload HTML report
        if: always()
        uses: actions/upload-artifact@v4
        with: { name: playwright-report, path: playwright-report, retention-days: 7 }
```

> Store credentials as **repository secrets** (Settings → Secrets and variables → Actions).

---

## 📝 npm Scripts (optional)
Add to **package.json**:
```json
{
  "scripts": {
    "test": "playwright test",
    "test:headed": "playwright test --headed",
    "report": "playwright show-report"
  }
}
```

---

## 🐞 Troubleshooting

**“npm is not recognized” (Windows)**  
Install Node LTS (`winget install OpenJS.NodeJS.LTS`). Restart VS Code. Verify with `node -v`, `npm -v`.

**Inspector never appears**  
Use `PWDEBUG=1 npx playwright test --headed` or add `await page.pause()`; check for a minimized “Playwright Inspector” window.

**Strict mode violation (multiple elements)**  
Use POMs that scope locators (`ProductCard` for list; `ProductCard.inCart` for cart). Avoid unscoped `.inventory_item_name` on the list page.

**Locked-out error not found**  
Ensure you’re logging in with `locked_out_user`. Then assert:
```ts
await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out.');
```

**LF/CRLF warnings on Windows**  
Add **.gitattributes** to normalize line endings:
```
* text=auto
*.ts   text eol=lf
*.tsx  text eol=lf
*.js   text eol=lf
*.jsx  text eol=lf
*.json text eol=lf
*.yml  text eol=lf
*.yaml text eol=lf
*.md   text eol=lf
*.ps1  text eol=crlf
```
Then run `git add --renormalize .` once.

---

## 📄 License
MIT (or your preferred license).
