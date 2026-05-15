import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class BlogPage extends BasePage {
  // Locators
  readonly blogGrid: Locator;
  readonly blogArticles: Locator;
  readonly viewDetailsBtns: Locator;
  readonly backBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.blogGrid = page.locator('.blog-sections, .post-list, .blog-listing').first();
    this.blogArticles = page.locator('article, .post-item, .blog-post, .blog-item');
    
    // Updated locator for all View Details buttons
    this.viewDetailsBtns = page.locator('div:has-text("View Details"), a:has-text("View Details"), .btn-view-details');
    
    // Back button on article details page
    this.backBtn = page.locator('button:has-text("Back"), .btn-back, a:has-text("Back")').first();
  }

  /**
   * Validate the blog sections page.
   */
  async validateBlogSections() {
    this.logInfo('Validating Blog Sections page...');
    await this.page.waitForTimeout(2000);
    const count = await this.blogArticles.count();
    this.logInfo(`Total blog articles detected: ${count}`);
    await this.takeScreenshot('blog_sections_top');
    await this.scrollToBottom();
    await this.takeScreenshot('blog_sections_bottom');
    await this.scrollToTop();
    return count;
  }

  /**
   * Click on View Details of an article by index.
   * @param index The index of the article to open
   */
  async openArticleByIndex(index: number) {
    const btn = this.viewDetailsBtns.nth(index);
    const article = this.blogArticles.nth(index);
    
    await article.scrollIntoViewIfNeeded();
    const title = await article.innerText().then(t => t.split('\n')[0].substring(0, 50)).catch(() => `Article ${index}`);
    this.logInfo(`Opening article #${index + 1}: ${title}...`);
    
    await this.closeModal();
    
    try {
        await btn.waitFor({ state: 'visible', timeout: 5000 });
        await btn.click({ timeout: 5000 });
    } catch (e) {
        this.logInfo(`Standard click failed for article ${index}, trying force click...`);
        await btn.click({ force: true }).catch(async () => {
            await btn.evaluate(el => (el as HTMLElement).click());
        });
    }
    
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Validate the blog article details page with scrolling.
   */
  async validateArticleDetails(index: number) {
    this.logInfo(`Validating details for article #${index + 1}...`);
    // Take a screenshot of the details
    await this.takeScreenshot(`article_${index + 1}_details`);
    await this.scrollToBottom();
    await this.scrollToTop();
  }

  /**
   * Click the Back button to return to the blog listing.
   */
  async goBackToListing() {
    await this.backBtn.scrollIntoViewIfNeeded();
    await this.backBtn.click();
    await this.page.waitForLoadState('networkidle');
  }
}
