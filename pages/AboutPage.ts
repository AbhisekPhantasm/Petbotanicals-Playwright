import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class AboutPage extends BasePage {
  readonly heading: Locator;
  readonly contentSections: Locator;
  readonly missionSection: Locator;
  readonly footer: Locator;
  readonly navLinks: Locator;
  readonly pageImages: Locator;
  readonly shopNowBtn: Locator;
  readonly pageBody: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.locator('h1, h2, h3, .page-title').first();
    this.contentSections = page.locator('.page-content section, section, .about-section, .container').first();
    this.missionSection = page.locator('p, div').filter({ hasText: /mission|commitment|quality|premium|pet/i }).first();
    this.footer = page.locator('footer');
    this.navLinks = page.locator('header nav a');
    this.pageImages = page.locator('img');
    this.shopNowBtn = page.locator('a:has-text("Shop"), a[href*="shop"], button:has-text("Shop")').first();
    this.pageBody = page.locator('body');
  }

  /**
   * Validate About Us page heading and content.
   */
  async validateAboutPage() {
    this.logInfo('Validating About Us page...');
    // Ensure we're on the About page, navigate directly if needed
    const url = this.page.url();
    if (!url.includes('about')) {
      await this.page.goto('/page-about', { waitUntil: 'load' });
    }
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForLoadState('networkidle').catch(() => {});
    
    // Wait for any hidden elements to become visible or find alternative visible headings
    try {
      await this.heading.waitFor({ state: 'visible', timeout: 15000 });
    } catch (error) {
      this.logInfo('First heading is hidden, searching for visible headings...');
      const visibleHeading = this.page.locator('h1:visible, h2:visible, h3:visible, .page-title:visible').first();
      await visibleHeading.waitFor({ state: 'visible', timeout: 10000 });
      await expect(visibleHeading).toBeVisible();
    }
    
    this.logSuccess('About Us heading found ✅');
    
    // Ensure the page is fully loaded by scrolling and waiting for images
    await this.scrollToBottom();
    await this.page.waitForTimeout(1000);
    await this.scrollToTop();
    await this.page.waitForTimeout(1000);
    
    // Final wait for any lazy-loaded content
    await this.page.waitForLoadState('networkidle').catch(() => {});
    
    this.logInfo('Taking high-quality About Us screenshot...');
    await this.takeScreenshot('about_us_final_fullpage');
    
    // Also take a focused screenshot of the mission/boxes section if found
    const missionSection = this.page.locator('.about-mission, .mission-section, .mission-boxes, [class*="mission"]').first();
    if (await missionSection.isVisible()) {
      await missionSection.scrollIntoViewIfNeeded();
      await this.page.waitForTimeout(500);
      const missionPath = `screenshots/about_us_mission_boxes_${Date.now()}.png`;
      await missionSection.screenshot({ path: missionPath });
      this.logSuccess('Mission boxes screenshot saved ✅');
    }
  }

  /**
   * Validate the page URL contains 'about'.
   */
  async validateAboutUrl() {
    this.logInfo('Validating About Us URL...');
    await this.page.waitForURL(/about/i, { timeout: 15000 }).catch(() => {});
    const url = this.page.url();
    this.logInfo(`Current URL: ${url}`);
    // Pet's Botanicals uses /page-about or /about path
    const hasAbout = url.includes('about');
    expect(hasAbout).toBeTruthy();
    this.logSuccess('About Us URL is correct ✅');
  }

  /**
   * Validate page content sections are visible.
   */
  async validateContent() {
    this.logInfo('Validating About Us content...');
    await this.missionSection.waitFor({ timeout: 10000 });
    this.logSuccess('About Us content section found ✅');
    await this.takeScreenshot('about_us_content');
  }

  /**
   * Validate footer is visible on the About Us page.
   */
  async validateFooter() {
    this.logInfo('Validating footer on About Us page...');
    await this.footer.scrollIntoViewIfNeeded();
    await expect(this.footer).toBeVisible();
    this.logSuccess('Footer is visible ✅');
    await this.takeScreenshot('about_us_footer');
  }

  /**
   * Validate the header nav links are visible.
   */
  async validateNavLinks() {
    this.logInfo('Validating navigation links on About Us page...');
    const count = await this.navLinks.count();
    expect(count).toBeGreaterThan(0);
    this.logSuccess(`Navigation links visible: ${count} ✅`);
  }

  /**
   * Validate at least one image is present on the page.
   */
  async validateImages() {
    this.logInfo('Validating images on About Us page...');
    // Wait for at least one image to be visible
    await this.pageImages.first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    const count = await this.pageImages.count();
    this.logInfo(`Images found on page: ${count}`);
    // A page should have at least a logo/brand image
    expect(count).toBeGreaterThanOrEqual(1);
    this.logSuccess(`Images found on page: ${count} ✅`);
    await this.takeScreenshot('about_us_images');
  }
}
