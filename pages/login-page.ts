import { Page, expect } from '@playwright/test';
import dotenv from 'dotenv';

// Load environment variables from .env file at runtime
dotenv.config();

export class LoginPage {
  readonly page: Page;
  readonly usernameInput;
  readonly passwordInput;
  readonly loginButton;
  readonly errorMessage;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('#user-name');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorMessage = page.locator('[data-test="error"]');
  }

  async goto() {
    await this.page.goto('https://www.saucedemo.com/');
  }

  async login(username?: string, password?: string) {
    // pull from env
    const user = username ?? process.env.USERNAME;
    const pass = password ?? process.env.PASSWORD;

    if (!user || !pass) {
      throw new Error('You are missing USERNAME/PASSWORD environment variables.');
    }

    await this.usernameInput.fill(user);
    await this.passwordInput.fill(pass);
    await this.loginButton.click();
  }

  async assertLoginError(expectedText: string) {
    await expect(this.errorMessage).toContainText(expectedText);
  }
}