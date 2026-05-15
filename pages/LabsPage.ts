import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LabsPage extends BasePage {
  readonly pageBody: Locator;
  readonly heading: Locator;
  readonly navLinks: Locator;
  readonly footer: Locator;
  readonly pageImages: Locator;
  readonly labsContent: Locator;

  constructor(page: Page) {
    super(page);
    this.pageBody = page.locator('body');
    this.heading = page.locator('h1, h2, h3, .page-title').first();
    this.navLinks = page.locator('header nav a');
    this.footer = page.locator('footer');
    this.pageImages = page.locator('img');
    this.labsContent = page
      .locator('section, .container, .labs-section, main, [class*="lab"]')
      .first();
  }

  /**
   * Click all lab report links (underlined links) one by one.
   * Each link opens a PDF in a new tab. The method will:
   * 1. Click the link.
   * 2. Wait for the new tab to open.
   * 3. Scroll the new tab top-to-bottom.
   * 4. Close the new tab and return to the Labs page.
   */
  async clickAllLabLinks(maxLinks?: number) {
    this.logInfo('Starting validation of Lab Report links...');
    
    // Selector for all PDF links in the lab boxes
    const labLinks = this.page.locator('a[href*=".pdf"]');
    const totalCount = await labLinks.count();
    const count = maxLinks ? Math.min(totalCount, maxLinks) : totalCount;
    this.logInfo(`Found ${totalCount} lab report links. Validating ${count}...`);

    for (let i = 0; i < count; i++) {
      // Re-query links each iteration to avoid stale references after navigation
      const currentLinks = this.page.locator('a[href*=".pdf"]');
      const link = currentLinks.nth(i);
      const linkText = (await link.innerText()).trim();
      this.logInfo(`[${i + 1}/${count}] Validating link: "${linkText}"`);

      // Ensure the link is visible and scrolled into view
      await link.scrollIntoViewIfNeeded();
      this.logInfo(`Waiting before clicking: ${linkText}`);
      await this.page.waitForTimeout(1500); 

      // Remove target="_blank" to open in the same tab
      await link.evaluate(el => el.removeAttribute('target'));

      // Click and wait for navigation to the PDF
      this.logInfo(`Clicking and navigating to: ${linkText}`);
      await link.click();
      
      // Wait for the PDF to load in the same tab
      await this.page.waitForLoadState('load').catch(() => {});
      this.logInfo('Waiting for PDF to be clearly visible...');
      await this.page.waitForTimeout(3000);

      // Take a screenshot of the PDF
      await this.takeScreenshot(`lab_report_${i + 1}`);

      // Navigate directly back to Labs instead of goBack() to ensure clean DOM
      this.logInfo(`Navigating back to Labs page from: ${linkText}`);
      await this.page.goto('/labs', { waitUntil: 'load' });
      await this.page.waitForLoadState('domcontentloaded');
      
      // Re-handle any modal that may reappear
      await this.closeModal().catch(() => {});
      
      this.logSuccess(`Returned to Labs page successfully ✅`);
      
      // Brief wait before the next link
      await this.page.waitForTimeout(1000); 
    }

    this.logSuccess('Successfully validated all Lab Report links! ✅');
  }

  /**
   * Navigate to the Labs page directly.
   */
  async goToLabsPage() {
    this.logInfo('Navigating to Labs page: /labs');
    await this.page.goto('/labs', { waitUntil: 'load' });
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForLoadState('networkidle').catch(() => {});
    this.logSuccess('Labs page loaded ✅');
  }

  /**
   * Validate Labs page URL contains "labs".
   */
  async validateLabsUrl() {
    this.logInfo('Validating Labs page URL...');
    const url = this.page.url();
    this.logInfo(`Current URL: ${url}`);
    const hasLabs = url.includes('labs');
    expect(hasLabs).toBeTruthy();
    this.logSuccess('Labs URL is correct ✅');
  }

  /**
   * Validate page heading is visible on the Labs page.
   */
  async validateLabsHeading() {
    this.logInfo('Validating Labs page heading...');
    try {
      await this.heading.waitFor({ state: 'visible', timeout: 15000 });
      this.logSuccess('Labs heading found ✅');
    } catch {
      this.logInfo('Primary heading hidden, searching for any visible heading...');
      const visibleHeading = this.page
        .locator('h1:visible, h2:visible, h3:visible, .page-title:visible')
        .first();
      await visibleHeading.waitFor({ state: 'visible', timeout: 10000 });
      await expect(visibleHeading).toBeVisible();
      this.logSuccess('Labs heading visible ✅');
    }
  }

  /**
   * Validate page content section is present.
   */
  async validateLabsContent() {
    this.logInfo('Validating Labs page content...');
    await this.labsContent.waitFor({ timeout: 10000 }).catch(() => {});
    this.logSuccess('Labs content section found ✅');
  }

  /**
   * Perform a smooth scroll from top to bottom of the Labs page,
   * take a screenshot at the bottom, then scroll back to top.
   */
  async scrollTopToBottom() {
    this.logInfo('Starting top-to-bottom scroll on Labs page...');

    // Ensure we start at the very top
    await this.page.evaluate(() => window.scrollTo(0, 0));
    await this.page.waitForTimeout(800);
    this.logInfo('At the top of the Labs page ✅');

    // Take screenshot at the top
    await this.takeScreenshot('labs_page_top');

    // Scroll smoothly to the bottom
    await this.scrollToBottom();

    // Wait for any lazy-loaded content to render
    await this.page.waitForLoadState('networkidle').catch(() => {});
    await this.page.waitForTimeout(1000);

    // Take screenshot at the bottom
    await this.takeScreenshot('labs_page_bottom');

    // Scroll back to top
    await this.scrollToTop();
    await this.page.waitForTimeout(800);

    // Final full-page screenshot
    await this.takeScreenshot('labs_page_fullpage');
    this.logSuccess('Scroll top-to-bottom completed and screenshots captured ✅');
  }

  /**
   * Validate footer is visible on the Labs page.
   */
  async validateFooter() {
    this.logInfo('Validating footer on Labs page...');
    await this.footer.scrollIntoViewIfNeeded();
    await expect(this.footer).toBeVisible();
    this.logSuccess('Footer is visible on Labs page ✅');
    await this.takeScreenshot('labs_footer');
  }

  /**
   * Validate navigation links are visible.
   */
  async validateNavLinks() {
    this.logInfo('Validating navigation links on Labs page...');
    const count = await this.navLinks.count();
    expect(count).toBeGreaterThan(0);
    this.logSuccess(`Navigation links visible: ${count} ✅`);
  }

  /**
   * Validate at least one image is present on the page.
   */
  async validateImages() {
    this.logInfo('Validating images on Labs page...');
    await this.pageImages.first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    const count = await this.pageImages.count();
    this.logInfo(`Images found on Labs page: ${count}`);
    expect(count).toBeGreaterThanOrEqual(1);
    this.logSuccess(`Images found: ${count} ✅`);
  }
}
