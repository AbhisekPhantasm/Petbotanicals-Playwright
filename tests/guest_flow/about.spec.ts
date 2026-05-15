import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { AboutPage } from '../../pages/AboutPage';

test.describe('Guest Flow: About Us Module', () => {
  let homePage: HomePage;
  let aboutPage: AboutPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    aboutPage = new AboutPage(page);
    await homePage.navigateTo('/');
    await homePage.closeModal();
    // Navigate directly to About page to avoid nav link timing issues
    await page.goto('/page-about', { waitUntil: 'load' });
    // Close any modal that may appear on the About page
    await homePage.closeModal();
  });

  test('Complete About Us page validation', async () => {
    // Validate About Us heading is visible
    await aboutPage.validateAboutPage();
    console.log('✅ About Us heading validated');
    
    // Validate About Us page URL
    await aboutPage.validateAboutUrl();
    console.log('✅ About Us URL validated');
    
    // Validate page content / mission section
    await aboutPage.validateContent();
    console.log('✅ About Us content validated');
    
    // Validate footer is visible on About page
    await aboutPage.validateFooter();
    console.log('✅ About Us footer validated');
    
    // Validate navigation links are visible on About page
    await aboutPage.validateNavLinks();
    console.log('✅ About Us navigation links validated');
    
    // Validate images are present on About page
    await aboutPage.validateImages();
    console.log('✅ About Us images validated');
  });
});
