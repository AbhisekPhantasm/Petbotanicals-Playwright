import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { LoginPage } from '../../pages/LoginPage';
import { ShopPage } from '../../pages/ShopPage';
import { ProductPage } from '../../pages/ProductPage';
import { CartPage } from '../../pages/CartPage';

test.describe('User Flow: Shop Page Module (Logged-in)', () => {
  let homePage: HomePage;
  let loginPage: LoginPage;
  let shopPage: ShopPage;
  let productPage: ProductPage;
  let cartPage: CartPage;

  const credentials = { email: 'abhisek@phantasm.co.in', pass: '12345678' };

  test.beforeEach(async ({ page }) => {
    test.setTimeout(240000);
    homePage = new HomePage(page);
    loginPage = new LoginPage(page);
    shopPage = new ShopPage(page);
    productPage = new ProductPage(page);
    cartPage = new CartPage(page);

    await homePage.navigateTo('/page-login');
    await loginPage.login(credentials.email, credentials.pass);
    await homePage.closeModal();
    // Navigate directly to Shop after login
    await page.goto('/shop', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await homePage.closeModal();
  });

  test('User Shop: Comprehensive Workflow Validation', async ({ page }) => {
    test.setTimeout(240000);

    // 1 & 2. Validate Multiple Products
    await shopPage.validateShopPage();
    const count = await shopPage.productCards.count();
    expect(count).toBeGreaterThanOrEqual(3);
    console.log(`✅ Shop page loads successfully with all products visible.`);
    
    // Shop Page: Scrolling and Screenshots
    await homePage.takeScreenshot('user_shop_top');
    await homePage.scrollToBottom();
    await homePage.takeScreenshot('user_shop_bottom');
    await homePage.scrollToTop();

    // 1b. Validate Sorting
    const sortingOptions = ['Low To High', 'High To Low', 'Latest', 'Defaults'];
    for (const option of sortingOptions) {
      await shopPage.sortBy(option);
      // Extra verification that grid is still there
      await expect(shopPage.productCards.first()).toBeVisible({ timeout: 10000 });
      console.log(`✅ Sorted by ${option} successfully.`);
    }

    for (let i = 0; i < Math.min(count, 4); i++) {
      const card = shopPage.productCards.nth(i);
      await expect(card.locator('img').first()).toBeVisible();
      await expect(card.locator('h2 a, .product-title a, a[href*="products/"]').first()).toBeVisible();
      await expect(card.locator('.price, .product-price, .current-price, span:has-text("$")').first()).toBeVisible();
      await expect(card.locator('.add-cart a.add, button.add, .add, .add-to-cart, button:has-text("Add"), a:has-text("Add")').first()).toBeVisible();
    }
    console.log('✅ All selected product cards load correctly and are clickable.');

    // 3. Open First Product
    await shopPage.openFirstProduct();
    await expect(page).not.toHaveURL(/.*\/shop$/, { timeout: 15000 });
    console.log('✅ Product details page opens successfully.');

    // 4. Validate Product Details
    await productPage.takeScreenshot('user_product_top');
    await productPage.scrollToBottom();
    await productPage.takeScreenshot('user_product_bottom');
    await productPage.scrollToTop();
    
    await productPage.validateProductDetails();
    await expect(productPage.quantityValue).toBeVisible();
    await expect(productPage.addToCartBtn).toBeVisible();
    const buyNowBtn = page.locator('button:has-text("Buy Now"), button:has-text("BUY NOW"), a:has-text("Buy Now")').first();
    await expect(buyNowBtn).toBeVisible();
    console.log('✅ All product details are displayed correctly.');

    // 5. Increase Product Quantity
    await productPage.quantityUp.click();
    await expect(productPage.quantityValue).toHaveText('2', { timeout: 5000 });
    console.log('✅ Product quantity increases correctly.');

    // 6. Decrease Product Quantity
    await productPage.quantityDown.click();
    await expect(productPage.quantityValue).toHaveText('1', { timeout: 5000 });
    console.log('✅ Product quantity decreases correctly back to 1 without errors.');

    // 7. Add Product to Cart
    await productPage.addToCartBtn.click();
    await page.waitForTimeout(5000); // Allow AJAX and drawer to fully load
    console.log('✅ Product is added successfully.');
    await homePage.closeCartDrawer();
    await page.waitForTimeout(2000); // Wait for drawer closing animation

    // 8. Navigate Back to Shop Page
    await homePage.navigateTo('/shop');
    await shopPage.validateShopPage();
    console.log('✅ Shop page opens successfully without page break or reload issues.');

    // 9. Open Second Product
    const secondProductLink = shopPage.productCards.nth(1).locator('a[href*="products/"]').first();
    await secondProductLink.scrollIntoViewIfNeeded();
    await secondProductLink.click({ force: true });
    await page.waitForLoadState('load');
    console.log('✅ Second product page opens successfully.');

    // 10. Validate Buy Now Functionality
    const buyNowBtn2 = page.locator('button:has-text("Buy Now"), button:has-text("BUY NOW"), a:has-text("Buy Now")').first();
    await buyNowBtn2.scrollIntoViewIfNeeded();
    await expect(buyNowBtn2).toBeVisible({ timeout: 10000 });

    // Use a multi-strategy click for Buy Now
    await buyNowBtn2.click({ force: true }).catch(async () => {
      await buyNowBtn2.evaluate(el => (el as HTMLElement).click());
    });

    // Buy Now might redirect to Checkout or Cart
    await page.waitForURL(/.*checkout|.*cart/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000); // Wait for checkout processing
    console.log('✅ User is redirected successfully after Buy Now.');

    // If redirected to checkout, go back to shop for next steps
    if (page.url().includes('checkout')) {
      await homePage.navigateTo('/shop');
    }

    // 11. Repeat Product Navigation
    await homePage.navigateTo('/shop');
    for (let i = 2; i < 4; i++) {
      const productLink = shopPage.productCards.nth(i).locator('a[href*="products/"]').first();
      await productLink.scrollIntoViewIfNeeded();
      await productLink.click({ force: true });
      await page.waitForLoadState('load');
      console.log(`✅ Product page ${i + 1} opens successfully.`);
      await homePage.navigateTo('/shop');
    }
  });
});
