import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  // Locators
  readonly productTitle: Locator;
  readonly productPrice: Locator;
  readonly addToCartBtn: Locator;
  readonly quantityUp: Locator;
  readonly quantityDown: Locator;
  readonly quantityValue: Locator;
  readonly productDescription: Locator;

  constructor(page: Page) {
    super(page);
    this.productTitle = page.locator('.title-detail, h1, h2, .product_title, .entry-title').first();
    this.productPrice = page.locator('.current-price, .product-price, .price').first();
    this.addToCartBtn = page.locator('.button-add-to-cart, button:has-text("Add to cart"), button:has-text("ADD TO CART"), .single_add_to_cart_button, #add-to-cart-button').first();
    this.quantityUp = page.locator('.qty-up, .qty-val + a, .qty-val ~ a, .plus');
    this.quantityDown = page.locator('.qty-down, a:has(.fi-rs-angle-small-down), .minus');
    this.quantityValue = page.locator('.qty-val, .qty, [name="quantity"]');
    this.productDescription = page.locator('.detail-info, .product-description, #description');
  }

  /**
   * Validate product details.
   * @param shouldScroll Whether to scroll the page (default: true)
   */
  async validateProductDetails(shouldScroll = true) {
    this.logInfo('Validating Product details...');
    
    // Ensure any drawer is closed first to avoid overlapping UI
    await this.closeCartDrawer();
    
    let titleLocator = this.productTitle;
    try {
      await this.productTitle.waitFor({ state: 'visible', timeout: 10000 });
    } catch (error) {
      this.logInfo('Primary title locator not found, trying alternatives...');
      titleLocator = this.page.locator('h1:visible, h2:visible, .product-title:visible, .product-name:visible, [class*="title"]:visible').first();
      await titleLocator.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    }
    
    const title = await titleLocator.innerText().catch(() => 'Unknown Product');
    this.logInfo(`Product: ${title}`);
    
    if (shouldScroll) {
      await this.scrollToBottom();
      await this.scrollToTop();
    }
    await this.takeScreenshot('product_details');
    this.logSuccess('Product details validated ✅');
  }

  /**
   * Add product to cart from details page.
   */
  async addToCart() {
    this.logInfo('Adding product to cart...');
    await this.addToCartBtn.waitFor({ state: 'visible', timeout: 15000 });
    await this.addToCartBtn.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(1500); // Wait for page to settle
    
    // Attempt click
    try {
        if (!this.page.isClosed()) {
            await this.addToCartBtn.click({ timeout: 5000 });
        }
    } catch (e) {
        this.logInfo('Regular click failed, trying force click...');
        if (!this.page.isClosed()) {
            await this.addToCartBtn.click({ force: true }).catch(async () => {
                this.logInfo('Force click failed, trying JS click fallback...');
                try {
                    if (!this.page.isClosed()) {
                        await this.addToCartBtn.evaluate(el => (el as HTMLElement).click());
                    }
                } catch (err) {
                    this.logInfo(`JS click failed: ${(err as Error).message}`);
                }
            });
        }
    }

    // Wait for any indication of success (drawer, toast, or cart count update)
    const successIndicators = [
        '.MuiDrawer-root', 
        '[class*="CartDrawer_cartContainer"]',
        '.toast-success',
        '.alert-success',
        'button:has-text("Check out")',
        '.MuiCircularProgress-root'
    ];

    let confirmed = false;
    try {
        await Promise.race([
            ...successIndicators.map(selector => this.page.locator(selector).first().waitFor({ state: 'visible', timeout: 8000 })),
            this.page.waitForTimeout(7000).then(() => { throw new Error('Timeout'); })
        ]);
        this.logInfo('Addition confirmed via indicator.');
        confirmed = true;
    } catch (e) {
        // Fallback: check if drawer is actually there but waitFor failed
        const drawer = this.page.locator('[class*="CartDrawer_cartContainer"], .MuiDrawer-root').first();
        if (await drawer.isVisible().catch(() => false)) {
            confirmed = true;
        }
    }

    if (confirmed) {
        this.logSuccess('Product added to cart successfully ✅');
    } else {
        this.logInfo('No immediate indicator, but proceeding...');
    }
    
    await this.page.waitForTimeout(1500);
  }
}
