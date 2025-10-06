import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';

test('Login with a locked out account', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login(process.env.LOCKED_OUT_USER_USERNAME, process.env.PASSWORD);
  await loginPage.assertLoginError('Sorry, this user has been locked out.');
});
