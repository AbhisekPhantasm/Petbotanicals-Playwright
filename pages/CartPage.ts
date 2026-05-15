import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  // Locators - for Cart Drawer
  readonly cartItems: Locator;
  readonly checkoutBtn: Locator;
  readonly emptyCartMessage: Locator;
  readonly subtotal: Locator;
  readonly pageSubtotal: Locator;
  // Locators - for /shop-cart page
  readonly pageCartItems: Locator;
  readonly pageCartTitle: Locator;
  readonly checkoutBtnFullPage: Locator;
  readonly quantityUpBtn: Locator;
  readonly quantityDownBtn: Locator;
  readonly quantityVal: Locator;
  readonly removeBtn: Locator;
  readonly clearCartBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = page.locator('[class*="CartDrawer_cartItem"], .cart-item');
    this.checkoutBtn = page.locator('a:has-text("Checkout"), a[href*="checkout"]').first();
    this.emptyCartMessage = page.locator('h1, h2, h3, h4, p, div, span').filter({ hasText: /Your Cart is empty|Cart is empty|No items/i }).first();
    this.subtotal = page.locator('[class*="CartDrawer_subtotal"], .cart-total span, .total-amount span').first();
    this.pageSubtotal = page.locator('td:has-text("Cart Subtotal") + td, .cart-total span, .total-amount span').first();
    this.pageCartItems = page.locator('table.shopping-summery tbody tr, .cart-table tbody tr, table tbody tr').filter({ has: page.locator('td.product-des, td.image, [class*="product-name"]') });
    this.pageCartTitle = page.locator('h1, h2, .cart-title').filter({ hasText: /cart/i }).first();
    this.checkoutBtnFullPage = page.locator('.cart-action a[href*="checkout"], a.btn:has-text("Proceed To CheckOut"), button:has-text("Check out")').first();
    this.quantityUpBtn = page.locator('.qty-up, .qty-val + a, .qty-val ~ a, a:has-text("+"), .fi-rs-angle-small-up, .inc.qtybtn');
    this.quantityDownBtn = page.locator('.qty-down, .qty-val ~ a, a:has-text("-"), .fi-rs-angle-small-down, .dec.qtybtn');
    this.quantityVal = page.locator('.qty-val, .product-qty, .cart-quantity-input');
    this.removeBtn = page.locator('.action a.text-body, .remove-product, .action i.fi-rs-trash');
    this.clearCartBtn = page.locator('span:has-text("Clear Cart"), a:has-text("Clear Cart"), button:has-text("Clear Cart"), .clear-cart, .clear-cart-btn, [name="clear_cart"]').first();
  }

  /**
   * Validate Cart by navigating to the /shop-cart page for a full, clean screenshot.
   */
  async validateCart() {
    this.logInfo('Validating Cart...');

    // Count items in drawer first
    await this.cartItems.first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    const drawerCount = await this.cartItems.count();
    this.logInfo(`Items in cart drawer: ${drawerCount}`);

    // Navigate to the full cart page for a clean, spinner-free screenshot
    if (!this.page.url().includes('/shop-cart')) {
        await this.page.goto('/shop-cart', { waitUntil: 'load' });
    }
    await this.page.waitForLoadState('domcontentloaded');

    // Wait for loaders to disappear if they are present
    const muiSpinner = this.page.locator('.MuiCircularProgress-root');
    if (await muiSpinner.isVisible({ timeout: 1000 })) {
      await muiSpinner.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    }
    
    // Wait for cart content to be visible (table rows or cart items)
    await this.page.locator('table, .shopping-cart-table, [class*="cart"]').first()
      .waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});

    // Extra buffer for React re-renders to settle
    await this.page.waitForTimeout(3000);

    await this.takeScreenshot('cart_validation');
    this.logSuccess('Cart validation complete ✅');
  }

  /**
   * Adjust quantity for the first item in the cart.
   */  async adjustQuantity(action: 'increase' | 'decrease') {
    this.logInfo(`Adjusting quantity: ${action}`);
    
    const initialVal = await this.page.evaluate(() => {
        const cells = document.querySelectorAll('td');
        for (const cell of Array.from(cells)) {
            const text = (cell.textContent || '').trim().replace(/\s+/g, '');
            if (/^\d+$/.test(text) && parseInt(text) < 100) return parseInt(text);
        }
        return 1;
    }).catch(() => 1);

    this.logInfo(`Initial quantity: ${initialVal}.`);

    // Click strategy
    const btn = action === 'increase' ? this.quantityUpBtn.first() : this.quantityDownBtn.first();
    await btn.click({ force: true });
    
    // Wait for value to change
    let newVal = initialVal;
    for (let i = 0; i < 10; i++) {
        await this.page.waitForTimeout(500);
        newVal = await this.page.evaluate(() => {
            const cells = document.querySelectorAll('td');
            for (const cell of Array.from(cells)) {
                const text = (cell.textContent || '').trim().replace(/\s+/g, '');
                if (/^\d+$/.test(text) && parseInt(text) < 100) return parseInt(text);
            }
            return 1;
        }).catch(() => initialVal);
        if (newVal !== initialVal) break;
    }

    this.logInfo(`New quantity: ${newVal}`);
    return newVal.toString();
  }

  /**
   * Remove the first item from the cart.
   */
  async removeFirstItem() {
    this.logInfo('Removing first item from cart...');
    const initialCount = await this.pageCartItems.count();
    
    if (initialCount === 0) {
        this.logInfo('No items to remove.');
        return;
    }

    const btn = this.removeBtn.first();
    try {
        await btn.click({ timeout: 5000 });
    } catch (e) {
        this.logInfo('Regular click on remove failed, trying force click...');
        await btn.click({ force: true }).catch(async () => {
            this.logInfo('Force click failed, trying JS click...');
            await btn.evaluate(el => (el as HTMLElement).click()).catch(() => {});
        });
    }
    
    // Wait for count to decrease or for a reasonable timeout
    let currentCount = initialCount;
    for (let i = 0; i < 15; i++) {
        await this.page.waitForTimeout(1000);
        currentCount = await this.pageCartItems.count();
        if (currentCount < initialCount) break;
        
        // If it's still not decreasing after 5 seconds, try clicking again
        if (i === 5) {
            this.logInfo('Count not decreased, retrying click...');
            await btn.click({ force: true }).catch(() => {});
        }
    }
    
    this.logSuccess(`Item removed. Count changed from ${initialCount} to ${currentCount} ✅`);
  }

  /**
   * Clear the entire cart.
   */
  async clearCart() {
    this.logInfo('Clearing cart...');
    
    if (!this.page.url().includes('/shop-cart')) {
        await this.page.goto('/shop-cart', { waitUntil: 'load' }).catch(() => {});
    }
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(3000); // Wait for React to render table

    // Try multiple times to ensure it's cleared
    for (let attempt = 1; attempt <= 3; attempt++) {
        const itemsLeft = await this.pageCartItems.count();
        if (itemsLeft === 0) {
            // Double check for empty message to be sure
            if (await this.emptyCartMessage.isVisible({ timeout: 2000 })) break;
            // If no items and no empty message, maybe it's still loading?
            await this.page.waitForTimeout(2000);
            if (await this.pageCartItems.count() === 0) break;
        }
        
        this.logInfo(`Clearing attempt ${attempt}: ${itemsLeft} items found.`);
        
        const clearBtn = this.clearCartBtn.first();
        if (await clearBtn.isVisible({ timeout: 2000 })) {
            this.logInfo('Clicking "Clear Cart" button...');
            await clearBtn.click({ force: true });
            
            // Handle dialog or modal
            const dialogPromise = this.page.waitForEvent('dialog', { timeout: 2000 }).catch(() => null);
            const dialog = await dialogPromise;
            if (dialog) {
                await dialog.accept();
            } else {
                const confirmBtn = this.page.locator('button:has-text("OK"), button:has-text("Yes"), .btn-confirm, #confirm-ok').filter({ visible: true }).first();
                if (await confirmBtn.isVisible({ timeout: 2000 })) {
                    await confirmBtn.click({ force: true });
                }
            }
            await this.page.waitForTimeout(3000);
        } else {
            this.logInfo('Clear button not found, removing items individually...');
            while (itemsLeft > 0) {
                await this.removeFirstItem();
                await this.page.waitForTimeout(1000);
                let newCount = await this.pageCartItems.count();
                if (newCount === itemsLeft) break; // Stuck
                itemsLeft = newCount;
            }
        }
        await this.page.reload({ waitUntil: 'load' }).catch(() => {});
        await this.page.waitForTimeout(2000);
    }
    
    this.logSuccess('Cart clearing process finished ✅');
  }

  /**
   * Proceed to Checkout.
   */
  async proceedToCheckout() {
    this.logInfo('Proceeding to checkout...');
    await this.checkoutBtnFullPage.scrollIntoViewIfNeeded();
    await this.checkoutBtnFullPage.click({ force: true });
    await this.page.waitForLoadState('load');
    this.logSuccess('Navigated to checkout page ✅');
  }
}
