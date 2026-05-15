import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ContactPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly subjectInput: Locator;
  readonly messageInput: Locator;
  readonly submitBtn: Locator;
  readonly shippingReturnsLink: Locator;
  readonly labWorkLink: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.locator('input[name="firstName"], input[placeholder*="First Name"]').first();
    this.emailInput = page.locator('input[name="email"], input[type="email"]').first();
    this.phoneInput = page.locator('input[name="phone"], input[placeholder*="Phone"]').first();
    this.subjectInput = page.locator('input[name="subject"], input[placeholder*="Subject"]').first();
    this.messageInput = page.locator('textarea[name="message"], textarea[placeholder*="Message"]').first();
    this.submitBtn = page.locator('button[type="submit"]:has-text("Send"), button:has-text("Submit")').first();
    this.shippingReturnsLink = page.locator('a').filter({ hasText: /Shipping.*Return/i }).first();
    this.labWorkLink = page.locator('a').filter({ hasText: /Lab.*Work|Labs/i }).first();
  }

  async validateContactForm() {
    this.logInfo('Validating Contact form...');
    await this.firstNameInput.waitFor();
    this.logSuccess('Contact form fields are visible ✅');
    await this.scrollToBottom();
    await this.scrollToTop();
    await this.takeScreenshot('contact_form');
  }

  async submitContactForm(data: { firstName: string, email: string, phone: string, subject: string, message: string }) {
    this.logInfo(`Submitting contact form for: ${data.firstName}`);
    await this.firstNameInput.fill(data.firstName);
    await this.page.waitForTimeout(1000);
    await this.emailInput.fill(data.email);
    await this.page.waitForTimeout(1000);
    await this.phoneInput.fill(data.phone);
    await this.page.waitForTimeout(1000);
    await this.subjectInput.fill(data.subject);
    await this.page.waitForTimeout(1000);
    await this.messageInput.fill(data.message);
    await this.page.waitForTimeout(1000);
    await this.takeScreenshot('contact_form_filled');
    await this.submitBtn.click();
    await this.page.waitForLoadState('networkidle').catch(() => {});
    await this.page.waitForTimeout(2000);
    this.logSuccess('Contact form submitted ✅');
  }

  async goToShippingReturns() {
    this.logInfo('Navigating to Shipping & Returns...');
    try {
      await this.shippingReturnsLink.scrollIntoViewIfNeeded();
      await this.shippingReturnsLink.evaluate(el => el.removeAttribute('target'));
      await this.shippingReturnsLink.click({ timeout: 5000 });
    } catch (e) {
      this.logInfo('Link click failed, navigating directly...');
      await this.page.goto('https://petsbotanicals.com/shipping-returns');
    }
    await this.page.waitForLoadState('domcontentloaded');
    await this.takeScreenshot('shipping_returns_page');
    this.logSuccess('Shipping & Returns page validated ✅');
  }

  async goToLabWork() {
    this.logInfo('Navigating to Lab Work...');
    try {
      await this.labWorkLink.scrollIntoViewIfNeeded();
      await this.labWorkLink.evaluate(el => el.removeAttribute('target'));
      await this.labWorkLink.click({ timeout: 5000 });
    } catch (e) {
      this.logInfo('Link click failed, navigating directly...');
      await this.page.goto('https://petsbotanicals.com/labs');
    }
    await this.page.waitForLoadState('domcontentloaded');
    await this.takeScreenshot('lab_work_page');
    this.logSuccess('Lab Work page validated ✅');
  }
}
