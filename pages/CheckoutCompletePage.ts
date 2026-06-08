import { type Page, type Locator } from '@playwright/test';

/**
 * Page Object for the checkout complete / order confirmation page.
 */
export class CheckoutCompletePage {
  readonly page: Page;
  readonly confirmationHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.confirmationHeader = page.locator('[data-test="complete-header"]');
    this.completeText = page.locator('[data-test="complete-text"]');
    this.backHomeButton = page.locator('[data-test="back-to-products"]');
  }

  /** Read the confirmation header text (e.g. "Thank you for your order!"). */
  async getConfirmationHeader(): Promise<string> {
    return (await this.confirmationHeader.textContent())?.trim() ?? '';
  }
}
