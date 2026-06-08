import { type Page, type Locator } from '@playwright/test';

/**
 * Page Object for checkout step two (order summary / overview).
 */
export class CheckoutStepTwoPage {
  readonly page: Page;
  readonly title: Locator;
  readonly summaryItems: Locator;
  readonly itemTotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('[data-test="title"]');
    this.summaryItems = page.locator('[data-test="inventory-item"]');
    this.itemTotalLabel = page.locator('[data-test="subtotal-label"]');
    this.taxLabel = page.locator('[data-test="tax-label"]');
    this.totalLabel = page.locator('[data-test="total-label"]');
    this.finishButton = page.locator('[data-test="finish"]');
  }

  /** Item subtotal (pre-tax), parsed from the "Item total: $xx.xx" label. */
  async getItemTotal(): Promise<number> {
    return this.parseCurrency(this.itemTotalLabel);
  }

  /** Tax amount, parsed from the "Tax: $x.xx" label. */
  async getTax(): Promise<number> {
    return this.parseCurrency(this.taxLabel);
  }

  /** Grand total, parsed from the "Total: $xx.xx" label. */
  async getTotal(): Promise<number> {
    return this.parseCurrency(this.totalLabel);
  }

  /** Complete the order. */
  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  private async parseCurrency(label: Locator): Promise<number> {
    const text = (await label.textContent()) ?? '';
    const match = text.match(/\$([0-9]+(?:\.[0-9]+)?)/);
    return match ? Number(match[1]) : NaN;
  }
}
