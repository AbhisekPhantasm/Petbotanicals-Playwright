import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';

test.describe('User Flow: Home Page Verification (Logged-in)', () => {
  const credentials = { email: 'abhisek@phantasm.co.in', pass: '12345678' };

  test('Home Page Scroll and Multiple Button Validation (Logged-in)', async ({ page }) => {
    const homePage = new HomePage(page);
    const loginPage = new LoginPage(page);

    // 1. Navigate to login and authenticate
    await homePage.navigateTo('/page-login');
    await loginPage.login(credentials.email, credentials.pass);
    
    // 2. Navigate back to Home
    await homePage.navigateTo('/');
    await homePage.closeModal();

    // 3. Capture screenshot at the top
    await homePage.takeScreenshot('user_home_top');
    console.log('✅ Logged-in Top screenshot captured');

    // 4. Scroll to the bottom and back to top
    await homePage.scrollToBottom();
    await homePage.takeScreenshot('user_home_bottom');
    console.log('✅ Logged-in Bottom screenshot captured');
    await homePage.scrollToTop();

    // 5. Click and validate all "Read More" or "Find Out Why" buttons
    const count = await homePage.readMoreBtns.count();
    console.log(`ℹ️ Found ${count} buttons matching "Read More" or "Find Out Why"`);

    for (let i = 0; i < count; i++) {
        const btn = homePage.readMoreBtns.nth(i);
        const text = await btn.innerText();
        console.log(`ℹ️ Validating button ${i}: "${text.trim()}"`);
        
        await homePage.clickAndValidateButton(i);
        console.log(`✅ Flow for "${text.trim()}" completed successfully (Logged-in)`);
        
        // After navigating back, ensure we are ready for the next one
        await homePage.closeModal();
        await homePage.scrollToTop();
    }
    
    // 6. Final check
    await expect(homePage.logo).toBeVisible();
    await expect(homePage.footer).toBeVisible();
    console.log('✅ Logged-in Home page validation completed');
  });
});
