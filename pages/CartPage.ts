import { type Page, type Locator } from '@playwright/test';

/**
 * Page Object for the SauceDemo cart page.
 */
export class CartPage {
  readonly page: Page;
  readonly title: Locator;
  readonly cartItems: Locator;
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('[data-test="title"]');
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
  }

  /** Number of line items currently in the cart. */
  async itemCount(): Promise<number> {
    return this.cartItems.count();
  }

  /** Ordered list of product names present in the cart. */
  async getItemNames(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  /** Remove a line item from the cart by its display name. */
  async removeItem(productName: string): Promise<void> {
    const slug = productName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    await this.page.locator(`[data-test="remove-${slug}"]`).click();
  }

  /** Proceed to checkout step one. */
  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }

  /** Return to the inventory page. */
  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }
}
