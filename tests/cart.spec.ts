import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { STANDARD_USER } from '../fixtures/users';

const PRODUCT_ONE = 'Sauce Labs Backpack';
const PRODUCT_TWO = 'Sauce Labs Bike Light';

test.describe('Cart', () => {
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(STANDARD_USER.username, STANDARD_USER.password);

    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('two added products both appear in the cart', async () => {
    await inventoryPage.addItemToCart(PRODUCT_ONE);
    await inventoryPage.addItemToCart(PRODUCT_TWO);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.openCart();
    await expect(cartPage.title).toHaveText('Your Cart');
    await expect(cartPage.cartItems).toHaveCount(2);

    const names = await cartPage.getItemNames();
    expect(names).toContain(PRODUCT_ONE);
    expect(names).toContain(PRODUCT_TWO);
  });

  test('removing one item leaves the other in the cart', async () => {
    await inventoryPage.addItemToCart(PRODUCT_ONE);
    await inventoryPage.addItemToCart(PRODUCT_TWO);
    await inventoryPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(2);

    await cartPage.removeItem(PRODUCT_ONE);
    await expect(cartPage.cartItems).toHaveCount(1);

    const names = await cartPage.getItemNames();
    expect(names).toEqual([PRODUCT_TWO]);
  });

  test('continue shopping returns to the inventory page', async ({ page }) => {
    await inventoryPage.addItemToCart(PRODUCT_ONE);
    await inventoryPage.openCart();
    await expect(cartPage.title).toHaveText('Your Cart');

    await cartPage.continueShopping();
    await expect(page).toHaveURL(/.*\/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    // The chosen item must still be in the cart after returning.
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});
