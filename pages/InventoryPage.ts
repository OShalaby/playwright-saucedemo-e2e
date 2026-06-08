import { type Page, type Locator } from '@playwright/test';

/**
 * Page Object for the SauceDemo inventory (products) page.
 */
export class InventoryPage {
  readonly page: Page;
  readonly title: Locator;
  readonly sortDropdown: Locator;
  readonly inventoryItems: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('[data-test="title"]');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
  }

  /** Number of product cards currently rendered. */
  async productCount(): Promise<number> {
    return this.inventoryItems.count();
  }

  /** Ordered list of product display names. */
  async getProductNames(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  /** Ordered list of product prices as numbers (currency symbol stripped). */
  async getProductPrices(): Promise<number[]> {
    const raw = await this.itemPrices.allTextContents();
    return raw.map((price) => Number(price.replace('$', '').trim()));
  }

  /** Sort products by the visible option label (e.g. "Price (low to high)"). */
  async sortBy(optionLabel: string): Promise<void> {
    await this.sortDropdown.selectOption({ label: optionLabel });
  }

  /** Add a product to the cart by its display name. */
  async addItemToCart(productName: string): Promise<void> {
    await this.itemButton(productName, 'add').click();
  }

  /** Remove a product from the cart by its display name. */
  async removeItemFromCart(productName: string): Promise<void> {
    await this.itemButton(productName, 'remove').click();
  }

  /** Read the cart badge count; returns 0 when the badge is absent. */
  async getCartBadgeCount(): Promise<number> {
    if ((await this.cartBadge.count()) === 0) {
      return 0;
    }
    const text = (await this.cartBadge.textContent())?.trim() ?? '0';
    return Number(text);
  }

  /** Navigate to the cart page. */
  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  /**
   * Locate the add/remove button scoped to a specific product card. SauceDemo
   * exposes data-test ids derived from the slugified product name, e.g.
   * `add-to-cart-sauce-labs-backpack` / `remove-sauce-labs-backpack`.
   */
  private itemButton(productName: string, mode: 'add' | 'remove'): Locator {
    const slug = productName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const prefix = mode === 'add' ? 'add-to-cart' : 'remove';
    return this.page.locator(`[data-test="${prefix}-${slug}"]`);
  }
}
