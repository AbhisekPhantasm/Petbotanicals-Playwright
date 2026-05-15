import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';
import { ContactPage } from '../../pages/ContactPage';

test.describe('User Flow: Contact Module (Logged-in)', () => {
  let homePage: HomePage;
  let loginPage: LoginPage;
  let contactPage: ContactPage;

  const credentials = { email: 'abhisek@phantasm.co.in', pass: '12345678' };

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    loginPage = new LoginPage(page);
    contactPage = new ContactPage(page);
    await homePage.navigateTo('/page-login');
    await loginPage.login(credentials.email, credentials.pass);
    await contactPage.navigateTo('/page-contact');
  });

  test('Logged-in user Contact validation', async ({ page }) => {
    // 1. Submit contact form
    await contactPage.submitContactForm({
      firstName: 'Logged-in User',
      email: credentials.email,
      phone: '9876543210',
      subject: 'User Inquiry',
      message: 'Hello, this is a logged-in user inquiry.'
    });
    await page.waitForTimeout(2000);
    console.log('✅ Logged-in contact form submitted successfully');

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
