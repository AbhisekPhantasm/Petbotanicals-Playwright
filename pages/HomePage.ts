import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  // Locators
  readonly logo: Locator;
  readonly searchInput: Locator;
  readonly cartIcon: Locator;
  readonly loginLink: Locator;
  readonly shopNavLink: Locator;
  readonly aboutNavLink: Locator;
  readonly blogNavLink: Locator;
  readonly heroBanner: Locator;
  readonly featuredProducts: Locator;
  readonly footer: Locator;
  readonly readMoreBtns: Locator;

  constructor(page: Page) {
    super(page);
    this.logo = page.locator('.logo img, a[href="/"] img, img[alt*="logo"]').first();
    this.searchInput = page.getByPlaceholder(/search/i).first();
    this.cartIcon = page.locator('.CartDrawer_miniCartIcon__JI_k5, .mini-cart-icon').first();
    this.loginLink = page.locator('a[href*="login"]').first();
    this.shopNavLink = page.locator('header nav a[href*="shop"]').first();
    this.aboutNavLink = page.locator('header nav a[href*="about"]').first();
    this.blogNavLink = page.locator('header nav a[href*="blog"]').first();
    this.heroBanner = page.locator('.hero-slider-1, .home-slider, .hero-banner').first(); 
    this.featuredProducts = page.locator('.product-item, .featured-product, [class*="product"]').first();
    this.footer = page.locator('footer');
    
    // More flexible locator for buttons
    this.readMoreBtns = page.locator('a, button').filter({ hasText: /Read More|Find Out Why/i });
  }

  async validateHomePage(shouldScroll = true) {
    this.logInfo('Validating Homepage elements...');
    await this.page.locator('#preloader-active').waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
    await this.logo.waitFor();
    await this.shopNavLink.waitFor();
    this.logSuccess('Homepage elements are visible ✅');
    
    if (shouldScroll) {
      await this.scrollToBottom();
      await this.scrollToTop();
    }
    await this.takeScreenshot('homepage_validation');
  }

  async clickAndValidateButton(index: number) {
    const btn = this.readMoreBtns.nth(index);
    await btn.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    
    const btnText = await btn.innerText().catch(() => `Button ${index}`);
    this.logInfo(`Clicking button: "${btnText.trim()}" at index ${index}...`);
    
    await btn.scrollIntoViewIfNeeded().catch(() => {});
    await this.takeScreenshot(`before_click_${index}`);
    
    await btn.click({ force: true });
    await this.page.waitForLoadState('load');
    await this.page.waitForTimeout(3000); // Buffer for page load
    this.logInfo('Navigated to: ' + this.page.url());
    
    // Scroll the new page
    await this.scrollToBottom();
    await this.scrollToTop();
    
    await this.takeScreenshot(`after_click_${index}`);
    await this.page.goBack();
    await this.page.waitForLoadState('load');
    this.logSuccess(`Successfully validated button "${btnText.trim()}" and returned to Home ✅`);
  }

  async goToShop() {
    this.logInfo('Navigating to Shop page...');
    try {
      await this.page.goto('/shop', { waitUntil: 'domcontentloaded', timeout: 45000 });
    } catch (e) {
      await this.page.goto('/shop', { waitUntil: 'commit', timeout: 30000 });
    }
    await this.closeModal();
    this.logSuccess('Navigated to Shop page ✅');
  }
}
