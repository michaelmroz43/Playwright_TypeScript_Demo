import { Page, Locator, expect } from '@playwright/test';

export class CheckoutStepOnePage {
  readonly page: Page;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstName = page.locator('[data-test="firstName"]');
    this.lastName = page.locator('[data-test="lastName"]');
    this.postalCode = page.locator('[data-test="postalCode"]');
    this.continueBtn = page.getByRole('button', { name: 'Continue' });
  }

  async fillAndContinue(first: string, last: string, zip: string) {
    await this.firstName.fill(first);
    await this.lastName.fill(last);
    await this.postalCode.fill(zip);
    await this.continueBtn.click();
  }
}

export class CheckoutStepTwoPage {
  readonly page: Page;
  readonly items: Locator;
  readonly itemTotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.items = page.locator('.cart_item');
    this.itemTotalLabel = page.locator('.summary_subtotal_label');
    this.taxLabel = page.locator('.summary_tax_label');
    this.totalLabel = page.locator('.summary_total_label');
  }

  private toNumber(txt: string) {
    return parseFloat(txt.replace(/[^\d.]/g, ''));
  }

  private rowByName(name: string) {
    const nameCell = this.page.locator('.inventory_item_name', { hasText: name });
    return this.page.locator('.cart_item', { has: nameCell });
  }

  async expectItem(name: string, descSnippet?: string) {
    const row = this.rowByName(name);
    await expect(row.locator('.inventory_item_name')).toHaveText(name);
    if (descSnippet) {
      await expect(row.locator('.inventory_item_desc')).toContainText(descSnippet);
    }
  }

  async sumOfItemPrices(): Promise<number> {
    const texts = await this.items.locator('.inventory_item_price').allInnerTexts();
    return texts.map(t => this.toNumber(t)).reduce((a, b) => a + b, 0);
  }

  async getUiTotals() {
    const itemTotal = this.toNumber(await this.itemTotalLabel.innerText());
    const tax = this.toNumber(await this.taxLabel.innerText());
    const total = this.toNumber(await this.totalLabel.innerText());
    return { itemTotal, tax, total };
  }

  async finish() {
    await this.page.getByRole('button', { name: 'Finish' }).click();
  }
}

export class CheckoutCompletePage {
  readonly page: Page;
  constructor(page: Page) { this.page = page; }

  async expectThankYou() {
    await expect(this.page.getByText('Thank you for your order!')).toBeVisible();
  }
}