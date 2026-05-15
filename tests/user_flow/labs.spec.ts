import { test } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';
import { LabsPage } from '../../pages/LabsPage';

test.describe('User Flow: Labs Page Module (Logged-in)', () => {
  let homePage: HomePage;
  let loginPage: LoginPage;
  let labsPage: LabsPage;

  const credentials = { email: 'abhisek@phantasm.co.in', pass: '12345678' };

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    loginPage = new LoginPage(page);
    labsPage = new LabsPage(page);

    // Login first
    await homePage.navigateTo('/page-login');
    await loginPage.login(credentials.email, credentials.pass);
    await homePage.closeModal();

    // Navigate directly to the Labs page
    await labsPage.goToLabsPage();

    // Close any modal that may appear
    await homePage.closeModal();
  });

  test('User: Labs page scroll top-to-bottom validation (Logged-in)', async () => {
    test.slow();
    test.setTimeout(600000);

    // 1. Validate URL contains "labs"
    await labsPage.validateLabsUrl();
    console.log('✅ [Logged-in] Labs URL validated');

    // 2. Validate heading is visible
    await labsPage.validateLabsHeading();
    console.log('✅ [Logged-in] Labs heading validated');

    // 3. Validate page content section exists
    await labsPage.validateLabsContent();
    console.log('✅ [Logged-in] Labs content validated');

    // 4. Validate navigation links
    await labsPage.validateNavLinks();
    console.log('✅ [Logged-in] Labs nav links validated');

    // 5. Validate images present
    await labsPage.validateImages();
    console.log('✅ [Logged-in] Labs images validated');

    // 6. Perform full scroll: top → bottom → top with screenshots
    await labsPage.scrollTopToBottom();
    console.log('✅ [Logged-in] Labs page scroll top-to-bottom completed');

    // 7. Click and validate Lab Report links (PDFs) - Limited to 5 for speed
    await labsPage.clickAllLabLinks(5);
    console.log('✅ [Logged-in] Lab Report links validated (limited to 5)');

    // 8. Validate footer is visible at the bottom
    await labsPage.validateFooter();
    console.log('✅ [Logged-in] Labs footer validated');
  });
});
