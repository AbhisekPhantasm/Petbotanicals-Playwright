import { test } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';

test('User Login: Successful Validation', async ({ page }) => {
  const homePage = new HomePage(page);
  const loginPage = new LoginPage(page);
  
  const credentials = {
    email: 'abhisek@phantasm.co.in',
    pass: '12345678'
  };

  console.log('ℹ️ Starting single-flow login test...');

  // 1. Start from home to handle global modals (like Age Verification)
  await homePage.navigateTo('/');
  await homePage.closeModal();
  
  // 2. Navigate to Login page
  await homePage.navigateTo('/page-login');

  // 3. Perform Login with valid credentials
  await loginPage.login(credentials.email, credentials.pass);
  
  // 4. Validate Success redirection/indicator
  await loginPage.validateLoginSuccess();
  
  console.log('✅ User logged in successfully.');
});
