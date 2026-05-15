import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';

test.describe('Guest Flow: Home Page', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.navigateTo('/');
    await homePage.closeModal();
  });

  test('Home Page Scroll and Multiple Button Validation', async () => {
    // 1. Capture screenshot at the top
    await homePage.takeScreenshot('home_top');
    console.log('✅ Top screenshot captured');

    // 2. Scroll to the bottom and back to top
    await homePage.scrollToBottom();
    await homePage.takeScreenshot('home_bottom');
    console.log('✅ Bottom screenshot captured');
    await homePage.scrollToTop();

    // 3. Click and validate all "Read More" or "Find Out Why" buttons
    const count = await homePage.readMoreBtns.count();
    console.log(`ℹ️ Found ${count} buttons matching "Read More" or "Find Out Why"`);

    for (let i = 0; i < count; i++) {
        const btn = homePage.readMoreBtns.nth(i);
        const text = await btn.innerText();
        console.log(`ℹ️ Validating button ${i}: "${text.trim()}"`);
        
        await homePage.clickAndValidateButton(i);
        console.log(`✅ Flow for "${text.trim()}" completed successfully`);
        
        // After navigating back, ensure we are ready for the next one
        await homePage.closeModal();
        // Scroll back to top if needed to find the next button (though they should be visible)
        await homePage.scrollToTop();
    }
    
    // 4. Final check
    await expect(homePage.logo).toBeVisible();
    console.log('✅ Test completed successfully');
  });
});
