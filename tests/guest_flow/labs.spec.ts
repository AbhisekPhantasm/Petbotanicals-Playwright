import { test } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { LabsPage } from '../../pages/LabsPage';

test.describe('Guest Flow: Labs Page Module', () => {
  let homePage: HomePage;
  let labsPage: LabsPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    labsPage = new LabsPage(page);

    // Start from home and close any modal
    await homePage.navigateTo('/');
    await homePage.closeModal();

    // Navigate directly to the Labs page
    await labsPage.goToLabsPage();

    // Close any modal that may appear on the Labs page
    await homePage.closeModal();
  });

  test('Guest: Labs page scroll top-to-bottom validation', async () => {
    test.slow(); // Increases timeout by 3x, or we can set explicitly
    // Setting explicit timeout for this long test with delays
    test.setTimeout(600000); 
    
    // 1. Validate URL contains "labs"
    await labsPage.validateLabsUrl();
    console.log('✅ Labs URL validated');

    // 2. Validate heading is visible
    await labsPage.validateLabsHeading();
    console.log('✅ Labs heading validated');

    // 3. Validate page content section exists
    await labsPage.validateLabsContent();
    console.log('✅ Labs content validated');

    // 4. Validate navigation links
    await labsPage.validateNavLinks();
    console.log('✅ Labs nav links validated');

    // 5. Validate images present
    await labsPage.validateImages();
    console.log('✅ Labs images validated');

    // 6. Perform full scroll: top → bottom → top with screenshots
    await labsPage.scrollTopToBottom();
    console.log('✅ Labs page scroll top-to-bottom completed');

    // 7. Click and validate Lab Report links (PDFs) - Limited to 5 for speed
    await labsPage.clickAllLabLinks(5);
    console.log('✅ Lab Report links validated (limited to 5)');

    // 8. Validate footer is visible at the bottom
    await labsPage.validateFooter();
    console.log('✅ Labs footer validated');
  });
});
