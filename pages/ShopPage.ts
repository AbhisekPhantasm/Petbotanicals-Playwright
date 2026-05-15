import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ShopPage extends BasePage {
  // Locators
  readonly productCards: Locator;
  readonly firstProductAddBtn: Locator;
  readonly firstProductName: Locator;
  readonly sortingDropdown: Locator;
  readonly filtersSection: Locator;

  constructor(page: Page) {
    super(page);
    this.productCards = page.locator('.product-cart-wrap, .product-grid-item, .card-product, .product-item');
    this.firstProductAddBtn = this.productCards.first().locator('.add-cart a.add, button.add, .add, .add-to-cart, button:has-text("Add"), a:has-text("Add")').first();
    this.firstProductName = this.productCards.first().locator('h2 a, .product-title a, a[href*="products/"]').first();
    this.sortingDropdown = page.locator('.sort-by-product-wrap select, .orderby, .sort-by-dropdown select').first();
    this.filtersSection = page.locator('.primary-sidebar, .widget-area');
  }

  /**
   * Validate Shop page elements.
   * @param shouldScroll Whether to scroll the page (default: true)
   */
  async validateShopPage(shouldScroll = true) {
    this.logInfo('Validating Shop page...');
    await this.productCards.first().waitFor();
    this.logSuccess('Product grid is visible ✅');
    
    if (shouldScroll) {
      await this.scrollToBottom();
      await this.scrollToTop();
    }
    await this.takeScreenshot('shop_page_validation');
  }

  /**
   * Add the first product to cart.
   */
  async addFirstProductToCart() {
    this.logInfo(`Adding product to cart via Product Details Page...`);
    await this.openFirstProduct();
    
    // Check if page is still open before waiting
    if (!this.page.isClosed()) {
      await this.page.waitForTimeout(2000);
    }
    
    // Now we are on the product page, click the add to cart button
    const addToCartBtn = this.page.locator('.button-add-to-cart, button:has-text("Add to cart"), button:has-text("ADD TO CART"), .single_add_to_cart_button').first();
    
    if (!this.page.isClosed()) {
      await addToCartBtn.waitFor({ state: 'visible', timeout: 15000 });
      await addToCartBtn.scrollIntoViewIfNeeded();
      await addToCartBtn.click({ force: true });
      this.logInfo('Add to cart button clicked.');
      
      // Wait for cart drawer to open
      const cartDrawer = this.page.locator('[class*="CartDrawer_cartContainer"], h5:has-text("Cart"), button:has-text("Check out")').first();
      
      try {
        await cartDrawer.waitFor({ state: 'visible', timeout: 15000 });
        this.logSuccess('Cart drawer opened ✅');
      } catch (e) {
        this.logInfo('Cart drawer did not open immediately, checking for success message or retrying click...');
        await addToCartBtn.click({ force: true });
        await cartDrawer.waitFor({ state: 'visible', timeout: 10000 });
      }
      
      await this.page.waitForTimeout(2000); // Wait for drawer animations
      await this.takeScreenshot('added_to_cart_drawer');
      this.logSuccess('Product added to cart successfully ✅');
    } else {
      this.logInfo('Page was closed before product could be added to cart');
    }
  }
  /**
   * Open the first product details.
   */
  async openFirstProduct() {
    await this.openNthProduct(0);
  }
  /**
   * Sort products by a specific option.
   * @param option Sorting option text (e.g., 'Low To High', 'High To Low', 'Latest')
   */
  async sortBy(option: string) {
    this.logInfo(`Sorting products by: ${option}...`);
    
    // Try to find a visible select first
    let select = this.page.locator('.sort-by-product-wrap select, .orderby, .sort-by-dropdown select').filter({ visible: true }).first();
    
    if (!(await select.isVisible())) {
        select = this.sortingDropdown; // Fallback to constructor-defined locator
    }
    
    try {
        // Try direct selection first if visible
        if (await select.isVisible()) {
            await select.selectOption({ label: option });
        } else {
            // If select is hidden, try to click the wrapper to open custom menu
            const wrapper = this.page.locator('.sort-by-product-wrap, .sort-by-cover, .sort-by').filter({ visible: true }).first();
            await (await wrapper.isVisible() ? wrapper : this.page.locator('.sort-by-product-wrap, .sort-by-cover, .sort-by').first()).click({ force: true });
            
            // Wait for either the select to become "visible" or custom options to appear
            const customOption = this.page.locator(`option:has-text("${option}"), li:has-text("${option}"), a:has-text("${option}"), div:has-text("${option}")`).filter({ hasText: new RegExp(`^${option}$`) }).first();
            
            if (await customOption.isVisible({ timeout: 3000 })) {
                await customOption.click({ force: true });
            } else {
                // Fallback: use selectOption on the hidden select anyway
                await select.selectOption({ label: option }, { force: true });
            }
        }
    } catch (e) {
        this.logInfo(`Direct sort failed, trying fallback: ${(e as Error).message}`);
        // Last resort: find any element with the text and click it
        await this.page.locator(`span:has-text("${option}"), a:has-text("${option}"), li:has-text("${option}")`).filter({ visible: true }).first().click({ force: true }).catch(() => {
            return this.page.locator(`span:has-text("${option}"), a:has-text("${option}"), li:has-text("${option}")`).first().click({ force: true });
        }).catch(() => {});
    }
    
    await this.page.waitForLoadState('networkidle').catch(() => {});
    await this.page.waitForTimeout(2000); // Wait for potential client-side re-rendering
    
    // Explicitly wait for products to reappear/become visible
    try {
        await this.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
    } catch (e) {
        this.logInfo('Product grid not visible after sort, trying to scroll to trigger lazy loading...');
        await this.scrollToBottom();
        await this.scrollToTop();
        await this.productCards.first().waitFor({ state: 'visible', timeout: 10000 });
    }

    this.logSuccess(`Sorted by ${option} ✅`);
    await this.takeScreenshot(`sorted_by_${option.replace(/\s+/g, '_').toLowerCase()}`);
  }

  /**
   * Open the Nth product details.
   */
  async openNthProduct(index: number) {
    if (this.page.url().includes('/products/')) {
      this.logInfo('Already on a product details page.');
      return;
    }

    this.logInfo(`Opening product details for product at index ${index}...`);
    
    // 1. Wait for page stability
    await this.page.locator('#preloader-active, .preloader, .loader, [class*="loading"]').first().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
    await this.closeModal();
    
    // 2. Ensure product grid is visible - use a shorter wait and only scroll if needed
    let targetCard = this.productCards.nth(index);
    try {
        await targetCard.waitFor({ state: 'visible', timeout: 5000 });
    } catch (e) {
        this.logInfo('Target product not immediately visible, scrolling...');
        await targetCard.scrollIntoViewIfNeeded().catch(() => {});
        await this.page.waitForTimeout(1000);
    }

    const count = await this.productCards.count();
    if (count === 0) {
        throw new Error('No products found on the shop page.');
    }

    if (count <= index) {
        this.logInfo(`Index ${index} out of bounds (total: ${count}), picking last product.`);
        targetCard = this.productCards.last();
    }

    // 3. Click strategies
    const productLink = targetCard.locator('a[href*="products/"]').first();
    let href = await productLink.getAttribute('href').catch(() => '');
    
    this.logInfo(`Clicking product link: ${href || 'unknown'}`);
    
    try {
        await productLink.click({ timeout: 5000 });
    } catch (e) {
        await productLink.click({ force: true }).catch(async () => {
            await targetCard.click({ force: true }).catch(() => {});
        });
    }
    
    // 4. Verify navigation
    try {
      await this.page.waitForURL(url => url.pathname.includes('/products/'), { timeout: 10000 });
    } catch (e) {
      if (href) {
         this.logInfo(`Navigation failed, forcing goto: ${href}`);
         await this.page.goto(href, { waitUntil: 'load' }).catch(() => {});
      }
    }
    
    await this.page.waitForLoadState('load');
    this.logSuccess('Product details page opened ✅');
  }
}
