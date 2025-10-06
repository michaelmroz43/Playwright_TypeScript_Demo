import { Page, Locator, expect } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly items: Locator;

  constructor(page: Page) {
    this.page = page;
    this.items = page.locator('.cart_item');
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

  async getItemPrice(name: string): Promise<number> {
    const priceText = await this.rowByName(name).locator('.inventory_item_price').innerText();
    return parseFloat(priceText.replace(/[^\d.]/g, ''));
  }

  async checkout() {
    await this.page.getByRole('button', { name: 'Checkout' }).click();
  }
}