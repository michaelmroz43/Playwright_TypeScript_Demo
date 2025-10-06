import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { Header } from '../pages/header-page';
import { ProductCard } from '../pages/product-page';
import { CartPage } from '../pages/cart-page';
import { CheckoutStepOnePage, CheckoutStepTwoPage, CheckoutCompletePage } from '../pages/checkout-page';

test('Login with a standard user account', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login(process.env.STANDARD_USERNAME, process.env.PASSWORD);
  await expect(page).toHaveTitle(/Swag Labs/);
});

test('Add Item to Cart', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const header = new Header(page);

  const productName = 'Sauce Labs Backpack';
  const expectedDescriptionSnippet = 'sleek, streamlined Sly Pack';

  await loginPage.goto();
  await loginPage.login(process.env.STANDARD_USERNAME, process.env.PASSWORD);
  await expect(page).toHaveTitle(/Swag Labs/);

  // List-scoped product card
  const card = new ProductCard(page, productName);
  await expect(card.title).toHaveText(productName);
  await card.addToCart();

  await header.expectCartCount(1);
  await header.openCart();

  // Cart
  const cartCard = ProductCard.inCart(page, productName);
  await expect(cartCard.title).toHaveText(productName);
  await expect(cartCard.description).toContainText(expectedDescriptionSnippet);
});

test('Checkout with Items in Cart', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const header = new Header(page);

  const productName = 'Sauce Labs Backpack';
  const expectedDescriptionSnippet = 'sleek, streamlined Sly Pack';

  await loginPage.goto();
  await loginPage.login(process.env.STANDARD_USERNAME, process.env.PASSWORD);
  await expect(page).toHaveTitle(/Swag Labs/);

  // Add from inventory list
  const card = new ProductCard(page, productName);
  await expect(card.title).toHaveText(productName);
  await card.addToCart();

  await header.expectCartCount(1);
  await header.openCart();

  // Cart page verification
  const cart = new CartPage(page);
  await cart.expectItem(productName, expectedDescriptionSnippet);
  const expectedItemTotal = await cart.getItemPrice(productName);

  await cart.checkout();

  // Checkout step one → info
  const info = new CheckoutStepOnePage(page);
  await info.fillAndContinue('Indycar', 'Racing', '60601');

  // Checkout step two → overview + totals math
  const overview = new CheckoutStepTwoPage(page);
  await overview.expectItem(productName, expectedDescriptionSnippet);

  const sumPrices = await overview.sumOfItemPrices();
  const { itemTotal, tax, total } = await overview.getUiTotals();

  expect(itemTotal).toBeCloseTo(sumPrices, 2);
  expect(total).toBeCloseTo(itemTotal + tax, 2);

  await overview.finish();

  // Complete page
  const done = new CheckoutCompletePage(page);
  await done.expectThankYou();
});