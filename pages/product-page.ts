import { Page, Locator } from '@playwright/test';

/** Product detail page: /inventory-item.html?id=# */
export class ProductPage {
  readonly page: Page;
  readonly title: Locator;
  readonly description: Locator;
  readonly addToCartButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('.inventory_details_name');
    this.description = page.locator('.inventory_details_desc');
    this.addToCartButton = page.getByRole('button', { name: /Add to cart|Remove/i });
  }

  async addToCart() {
    // Only click if it currently says "Add to cart"
    const label = (await this.addToCartButton.textContent()) ?? '';
    if (/add to cart/i.test(label)) {
      await this.addToCartButton.click();
    }
  }

  async removeFromCartIfPresent() {
    const label = (await this.addToCartButton.textContent()) ?? '';
    if (/remove/i.test(label)) {
      await this.addToCartButton.click();
    }
  }

  async getTitleText() { return this.title.innerText(); }
  async getDescriptionText() { return this.description.innerText(); }
}

// tests/pages/product-page.ts
type ProductScope = 'list' | 'cart';

export class ProductCard {
  readonly page: Page;
  readonly root: Locator;
  readonly title: Locator;
  readonly description: Locator;
  readonly addToCartButton: Locator | null;

  constructor(page: Page, productName: string, scope: ProductScope = 'list') {
    this.page = page;

    if (scope === 'list') {
      // Scope the card by the TITLE element (not the link role) to avoid matching the image link.
      const nameInCard = page.locator('.inventory_item_name', { hasText: productName });
      this.root = page.locator('.inventory_item', { has: nameInCard });

      // Title is the unique name element inside the card
      this.title = this.root.locator('.inventory_item_name');

      // The card's button toggles between "Add to cart" and "Remove"
      this.addToCartButton = this.root.getByRole('button', { name: /Add to cart|Remove/i });

    } else {
      // Cart row: use the same name/desc classes that exist in cart markup
      const nameInCart = page.locator('.inventory_item_name', { hasText: productName });
      this.root = page.locator('.cart_item', { has: nameInCart });

      this.title = this.root.locator('.inventory_item_name');
      this.addToCartButton = null; // not used in cart
    }

    // Shared description class across list and cart
    this.description = this.root.locator('.inventory_item_desc');
  }

  async addToCart() {
    if (!this.addToCartButton) {
      throw new Error('addToCart() called in cart scope; no add button present.');
    }
    await this.addToCartButton.click();
  }

  async getTitleText() { return this.title.innerText(); }
  async getDescriptionText() { return this.description.innerText(); }

  static inCart(page: Page, productName: string) {
    return new ProductCard(page, productName, 'cart');
  }
}
