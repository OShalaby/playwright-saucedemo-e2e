import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutStepOnePage } from '../pages/CheckoutStepOnePage';
import { CheckoutStepTwoPage } from '../pages/CheckoutStepTwoPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';
import { STANDARD_USER } from '../fixtures/users';

const PRODUCT = 'Sauce Labs Backpack';

test.describe('Checkout', () => {
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;
  let stepOne: CheckoutStepOnePage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(STANDARD_USER.username, STANDARD_USER.password);

    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    stepOne = new CheckoutStepOnePage(page);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('completes the full happy-path checkout with correct totals math', async ({ page }) => {
    await inventoryPage.addItemToCart(PRODUCT);
    await inventoryPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(1);

    await cartPage.checkout();
    await expect(stepOne.title).toHaveText('Checkout: Your Information');

    await stepOne.fillInformation('Omar', 'Shalaby', 'SW1A 1AA');
    await stepOne.continue();

    const stepTwo = new CheckoutStepTwoPage(page);
    await expect(stepTwo.title).toHaveText('Checkout: Overview');
    await expect(stepTwo.summaryItems).toHaveCount(1);

    const itemTotal = await stepTwo.getItemTotal();
    const tax = await stepTwo.getTax();
    const total = await stepTwo.getTotal();

    expect(itemTotal).toBeGreaterThan(0);
    expect(tax).toBeGreaterThan(0);
    // Item total + tax should equal the grand total (allow float rounding).
    expect(total).toBeCloseTo(itemTotal + tax, 2);

    await stepTwo.finish();

    const completePage = new CheckoutCompletePage(page);
    await expect(page).toHaveURL(/.*\/checkout-complete\.html/);
    await expect(completePage.confirmationHeader).toBeVisible();
    expect(await completePage.getConfirmationHeader()).toBe('Thank you for your order!');
  });

  test('missing first name blocks checkout with a validation error', async () => {
    await inventoryPage.addItemToCart(PRODUCT);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await expect(stepOne.title).toHaveText('Checkout: Your Information');

    await stepOne.fillInformation('', 'Shalaby', 'SW1A 1AA');
    await stepOne.continue();

    await expect(stepOne.errorMessage).toBeVisible();
    await expect(stepOne.errorMessage).toHaveText('Error: First Name is required');
    // Validation failure must keep the user on step one.
    await expect(stepOne.title).toHaveText('Checkout: Your Information');
  });
});
