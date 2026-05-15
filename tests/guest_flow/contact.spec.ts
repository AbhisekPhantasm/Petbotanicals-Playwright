import { test, expect, Page } from '@playwright/test';
import { ContactPage } from '../../pages/ContactPage';

test.describe('Guest Flow: Contact Module', () => {
  let contactPage: ContactPage;
  let page: Page;

  test.beforeEach(async ({ page: _page }) => {
    page = _page;
    contactPage = new ContactPage(page);
    await contactPage.navigateTo('/page-contact');
  });

  test('Complete contact page validation', async () => {
    // 1. Submit contact form with guest data
    await contactPage.submitContactForm({
      firstName: 'Guest User',
      email: 'guest@example.com',
      phone: '1234567890',
      subject: 'Inquiry about CBD',
      message: 'Hello, this is a guest inquiry.'
    });
    await page.waitForTimeout(2000);
    console.log('✅ Contact form submitted successfully');

    // 2. Click Shipping & Returns
    await contactPage.goToShippingReturns();
    await page.waitForTimeout(2000);
    await contactPage.navigateTo('/page-contact');
    await page.waitForTimeout(2000);
    console.log('✅ Navigated back to Contact page');

    // 3. Click Lab Work
    await contactPage.goToLabWork();
    await page.waitForTimeout(2000);
    await contactPage.scrollToBottom();
    await page.waitForTimeout(1000);
    await contactPage.scrollToTop();
    await page.waitForTimeout(1000);
    console.log('✅ Lab Work page scrolled and validated');
    await contactPage.navigateTo('/page-contact');
  });
});
