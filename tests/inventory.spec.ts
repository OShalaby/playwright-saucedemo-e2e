import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { STANDARD_USER } from '../fixtures/users';

const PRODUCT = 'Sauce Labs Backpack';

test.describe('Inventory', () => {
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(STANDARD_USER.username, STANDARD_USER.password);

    inventoryPage = new InventoryPage(page);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('displays all 6 products', async () => {
    await expect(inventoryPage.inventoryItems).toHaveCount(6);
    expect(await inventoryPage.productCount()).toBe(6);
  });

  test('sorting by "Price (low to high)" orders prices ascending', async () => {
    await inventoryPage.sortBy('Price (low to high)');

    const prices = await inventoryPage.getProductPrices();
    expect(prices.length).toBe(6);

    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('sorting by "Name (Z to A)" orders names descending', async () => {
    await inventoryPage.sortBy('Name (Z to A)');

    const names = await inventoryPage.getProductNames();
    expect(names.length).toBe(6);

    const sorted = [...names].sort((a, b) => b.localeCompare(a));
    expect(names).toEqual(sorted);
  });

  test('adding a product shows cart badge with count 1, removing clears it', async () => {
    expect(await inventoryPage.getCartBadgeCount()).toBe(0);

    await inventoryPage.addItemToCart(PRODUCT);
    await expect(inventoryPage.cartBadge).toHaveText('1');
    expect(await inventoryPage.getCartBadgeCount()).toBe(1);

    await inventoryPage.removeItemFromCart(PRODUCT);
    await expect(inventoryPage.cartBadge).toHaveCount(0);
    expect(await inventoryPage.getCartBadgeCount()).toBe(0);
  });
});
