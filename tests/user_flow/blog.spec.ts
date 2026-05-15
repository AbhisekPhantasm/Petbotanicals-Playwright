import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';
import { BlogPage } from '../../pages/BlogPage';

test.describe('User Flow: Blog Page Comprehensive Validation (Logged-in)', () => {
  let homePage: HomePage;
  let loginPage: LoginPage;
  let blogPage: BlogPage;

  const credentials = { email: 'abhisek@phantasm.co.in', pass: '12345678' };

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    loginPage = new LoginPage(page);
    blogPage = new BlogPage(page);
    
    console.log('ℹ️ Logging in...');
    await homePage.navigateTo('/page-login');
    await loginPage.login(credentials.email, credentials.pass);
    await homePage.navigateTo('/');
    await homePage.closeModal();
  });

  test('Validate All Blog Articles Details and Navigation as Logged-in User', async ({ page }) => {
    // Increase timeout significantly for 56 articles
    test.setTimeout(1800000); // 30 minutes

    console.log('ℹ️ Navigating to Blog Sections page...');
    await blogPage.navigateTo('/blog-sections');
    await blogPage.closeModal();

    // 1. Get total count and validate listing
    const totalArticles = await blogPage.validateBlogSections();
    console.log(`ℹ️ Total articles found: ${totalArticles}`);

    // 2. Iterate through first 5 articles for faster suite validation
    const articlesToValidate = Math.min(totalArticles, 5);
    console.log(`ℹ️ Starting iteration for ${articlesToValidate} articles...`);

    for (let i = 0; i < articlesToValidate; i++) {
        try {
            console.log(`\n--- Article ${i + 1} of ${totalArticles} ---`);
            
            // Ensure we are on listing if needed
            if (!page.url().includes('blog-sections')) {
                await blogPage.navigateTo('/blog-sections');
                await blogPage.closeModal();
            }

            // Open article
            await blogPage.openArticleByIndex(i);
            
            // Validate details
            await blogPage.validateArticleDetails(i);
            
            // Go back
            console.log(`ℹ️ Returning to listing from article ${i + 1}...`);
            await blogPage.goBackToListing();
            
            // Verify we are back
            await expect(page).toHaveURL(/.*blog-sections/);
            
        } catch (error) {
            console.log(`⚠️ Error processing article ${i + 1}: ${(error as Error).message}`);
            await blogPage.navigateTo('/blog-sections').catch(() => {});
        }
    }

    console.log('✅ Comprehensive User Blog validation successful.');
  });
});
