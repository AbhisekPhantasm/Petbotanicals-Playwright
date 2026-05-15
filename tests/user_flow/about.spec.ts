import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';
import { AboutPage } from '../../pages/AboutPage';

test.describe('User Flow: About Us Module (Logged-in)', () => {
  let homePage: HomePage;
  let loginPage: LoginPage;
  let aboutPage: AboutPage;

  const credentials = { email: 'abhisek@phantasm.co.in', pass: '12345678' };

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    loginPage = new LoginPage(page);
    aboutPage = new AboutPage(page);
    await homePage.navigateTo('/page-login');
    await loginPage.login(credentials.email, credentials.pass);
    await homePage.closeModal();
    // Navigate directly to About page
    await page.goto('/page-about', { waitUntil: 'load' });
    // Close any modal that may appear on the About page
    await homePage.closeModal();
  });

  test('Complete About Us page validation (Logged-in)', async () => {
    // Validate About Us heading is visible
    await aboutPage.validateAboutPage();
    console.log('✅ Logged-in about page heading validated');
    
    // Validate About Us page URL
    await aboutPage.validateAboutUrl();
    console.log('✅ Logged-in About Us URL validated');
    
    // Validate page content / mission section
    await aboutPage.validateContent();
    console.log('✅ Logged-in About Us content validated');
    
    // Validate footer is visible on About page
    await aboutPage.validateFooter();
    console.log('✅ Logged-in About Us footer validated');
    
    // Validate navigation links are visible on About page
    await aboutPage.validateNavLinks();
    console.log('✅ Logged-in About Us navigation links validated');
    
    // Validate images are present on About page
    await aboutPage.validateImages();
    console.log('✅ Logged-in About Us images validated');
  });
});
