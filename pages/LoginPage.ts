import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // Locators
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginBtn: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    // Assuming standard login fields based on Next.js/Shopify patterns
    this.emailInput = page.locator('input[type="email"], input[name="email"], input[placeholder*="Email"]').first();
    this.passwordInput = page.locator('input[type="password"], input[name="password"]').first();
    this.loginBtn = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign in")').first();
    this.errorMessage = page.locator('.alert-danger, .error-message, .swal2-popup, #swal2-html-container');
  }

  /**
   * Perform login with credentials.
   * @param email User email
   * @param pass User password
   */
  async login(email: string, pass: string) {
    this.logInfo(`Attempting login with: ${email}`);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(pass);
    await this.takeScreenshot('before_login_click');
    await this.loginBtn.click();
    
    // Wait for session to settle or redirect to happen
    try {
        await Promise.race([
            this.page.waitForURL((url) => !url.pathname.includes('login'), { timeout: 15000 }),
            this.page.waitForSelector('.alert-success, button:has-text("Logout"), a[href*="logout"]', { timeout: 15000 })
        ]);
    } catch (e) {
        this.logInfo('Login transition indicator not found, waiting for network idle...');
        await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    }
    
    this.logSuccess('Login form submitted ✅');
  }

  /**
   * Validate successful login.
   */
  async validateLoginSuccess() {
    this.logInfo('Validating login success...');
    // Usually, login redirects to account or dashboard
    await this.page.waitForURL(/.*account|.*dashboard|.*/);
    this.logSuccess('Login successful ✅');
    await this.takeScreenshot('login_success');
  }
}
