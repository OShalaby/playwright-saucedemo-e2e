import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { STANDARD_USER, NEGATIVE_LOGIN_CASES } from '../fixtures/users';

test.describe('Login', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('standard_user logs in and lands on the inventory page', async ({ page }) => {
    await loginPage.login(STANDARD_USER.username, STANDARD_USER.password);

    const inventoryPage = new InventoryPage(page);
    await expect(page).toHaveURL(/.*\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.inventoryItems.first()).toBeVisible();
  });

  for (const scenario of NEGATIVE_LOGIN_CASES) {
    test(scenario.description, async ({ page }) => {
      await loginPage.login(scenario.username, scenario.password);

      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toHaveText(scenario.expectedError);
      // A rejected login must never leave the login screen.
      await expect(page).not.toHaveURL(/.*\/inventory\.html/);
    });
  }
});
