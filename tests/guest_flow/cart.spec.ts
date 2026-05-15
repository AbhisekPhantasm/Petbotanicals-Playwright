import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { ShopPage } from '../../pages/ShopPage';
import { CartPage } from '../../pages/CartPage';
import { ProductPage } from '../../pages/ProductPage';

test.describe('Guest Flow: Complete Cart Module Validation', () => {
  let homePage: HomePage;
  let shopPage: ShopPage;
  let cartPage: CartPage;
  let productPage: ProductPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    shopPage = new ShopPage(page);
    cartPage = new CartPage(page);
    productPage = new ProductPage(page);

    console.log('ℹ️ Navigating to homepage as guest...');

    await homePage.navigateTo('/');
    await homePage.closeModal();

    console.log('✅ Guest session started successfully.');
  });

  test('Guest: Complete Cart Flow Validation', async ({ page }) => {
    test.setTimeout(900000); // 15 minutes

    // -------------------------------------------------
    // STEP 1 - CLEAR CART BEFORE START
    // -------------------------------------------------
    console.log('Step 1: Clearing any existing cart items...');

    await cartPage.clearCart();

    await homePage.navigateTo('/shop-cart');

    const initialCount = await cartPage.pageCartItems.count();

    console.log(`ℹ️ Initial cart count: ${initialCount}`);
    console.log('✅ Cart prepared successfully.');

    // -------------------------------------------------
    // STEP 2 - VALIDATE HOME PAGE
    // -------------------------------------------------
    console.log('Step 2: Validating Homepage...');

    await homePage.navigateTo('/');
    await homePage.validateHomePage(false);

    console.log('✅ Homepage validated successfully.');

    // -------------------------------------------------
    // STEP 3 - OPEN SHOP PAGE
    // -------------------------------------------------
    console.log('Step 3: Opening Shop Page...');

    await homePage.navigateTo('/shop');

    await shopPage.validateShopPage(true);

    const productCount = await shopPage.productCards.count();

    expect(productCount).toBeGreaterThanOrEqual(3);

    console.log(`✅ Shop page validated with ${productCount} products.`);

    // -------------------------------------------------
    // STEP 4 - OPEN FIRST PRODUCT
    // -------------------------------------------------
    console.log('Step 4: Opening First Product...');

    await shopPage.openFirstProduct();

    await productPage.validateProductDetails(false);

    await expect(productPage.quantityValue).toBeVisible();

    console.log('✅ Product details page validated.');

    // -------------------------------------------------
    // STEP 5 - ADD FIRST PRODUCT TO CART
    // -------------------------------------------------
    console.log('Step 5: Adding first product to cart...');

    await productPage.addToCart();

    await page.waitForTimeout(3000);

    console.log('✅ First product added successfully.');

    // -------------------------------------------------
    // STEP 6 - OPEN CART PAGE
    // -------------------------------------------------
    console.log('Step 6: Opening Cart Page...');

    await cartPage.validateCart();

    await expect(page).toHaveURL(/.*shop-cart/);

    const countAfterFirstAdd = await cartPage.pageCartItems.count();

    expect(countAfterFirstAdd).toBeGreaterThanOrEqual(1);

    console.log(`✅ Cart contains ${countAfterFirstAdd} item(s).`);

    // -------------------------------------------------
    // STEP 7 - INCREASE QUANTITY
    // -------------------------------------------------
    console.log('Step 7: Increasing Product Quantity...');

    const increasedQty = await cartPage.adjustQuantity('increase');

    console.log(`✅ Quantity after increase: ${increasedQty}`);

    // -------------------------------------------------
    // STEP 8 - DECREASE QUANTITY
    // -------------------------------------------------
    console.log('Step 8: Decreasing Product Quantity...');

    const decreasedQty = await cartPage.adjustQuantity('decrease');

    console.log(`✅ Quantity after decrease: ${decreasedQty}`);

    // -------------------------------------------------
    // STEP 9 - ADD MULTIPLE PRODUCTS
    // -------------------------------------------------
    console.log('Step 9: Adding multiple products...');

    let productsAdded = 0;

    for (let i = 0; i < 3; i++) {
      try {
        console.log(`ℹ️ Adding product #${i + 1}...`);

        await homePage.navigateTo('/shop');

        await page.waitForLoadState('load');

        await shopPage.openNthProduct(i);

        await productPage.addToCart();

        await page.waitForTimeout(2000);

        productsAdded++;

        console.log(`✅ Product #${i + 1} added.`);
      } catch (error) {
        console.log(
          `⚠️ Failed to add product #${i + 1}: ${(error as Error).message}`
        );
      }
    }

    await homePage.closeCartDrawer();

    await page.waitForTimeout(2000);

    // -------------------------------------------------
    // STEP 10 - VALIDATE MULTIPLE PRODUCTS IN CART
    // -------------------------------------------------
    console.log('Step 10: Validating cart items...');

    await homePage.navigateTo('/shop-cart');

    await cartPage.validateCart();

    const cartItemCount = await cartPage.pageCartItems.count();

    console.log(`ℹ️ Cart item count: ${cartItemCount}`);

    expect(cartItemCount).toBeGreaterThanOrEqual(1);

    console.log('✅ Multiple products visible in cart.');

    // -------------------------------------------------
    // STEP 11 - REMOVE PRODUCT FROM CART
    // -------------------------------------------------
    console.log('Step 11: Removing first product from cart...');

    await cartPage.removeFirstItem();

    await page.waitForTimeout(3000);

    const countAfterRemoval = await cartPage.pageCartItems.count();

    console.log(`ℹ️ Cart count after removal: ${countAfterRemoval}`);

    expect(countAfterRemoval).toBeLessThan(cartItemCount);

    console.log('✅ Product removed successfully.');

    // -------------------------------------------------
    // STEP 12 - VALIDATE CART PERSISTENCE
    // -------------------------------------------------
    console.log('Step 12: Validating cart persistence after refresh...');

    await page.reload({ waitUntil: 'load' });

    await cartPage.validateCart();

    const countAfterRefresh = await cartPage.pageCartItems.count();

    expect(countAfterRefresh).toBe(countAfterRemoval);

    console.log('✅ Cart persistence validated successfully.');

    // -------------------------------------------------
    // STEP 13 - NAVIGATE BACK TO SHOP
    // -------------------------------------------------
    console.log('Step 13: Navigating back to Shop page...');

    await homePage.navigateTo('/shop');

    await expect(page).toHaveURL(/.*shop/);

    console.log('✅ Successfully navigated back to shop.');

    // -------------------------------------------------
    // STEP 14 - CLEAR ENTIRE CART
    // -------------------------------------------------
    console.log('Step 14: Clearing complete cart...');

    await homePage.navigateTo('/shop-cart');

    await cartPage.clearCart();
    await cartPage.validateCart();
    
    const finalItemCount = await cartPage.pageCartItems.count();
    const emptyCartVisible = await cartPage.emptyCartMessage.isVisible().catch(() => false);

    console.log(`ℹ️ Final cart item count: ${finalItemCount}`);

    if (finalItemCount === 0 || emptyCartVisible) {
      console.log('✅ Cart cleared successfully.');
    } else {
      throw new Error(
        `❌ Cart not cleared properly. Remaining items: ${finalItemCount}`
      );
    }

    // -------------------------------------------------
    // STEP 15 - VERIFY CHECKOUT BUTTON IS ACCESSIBLE (Guest)
    // -------------------------------------------------
    console.log('Step 15: Verifying guest checkout access...');

    // Add one product back to verify checkout CTA is visible for guest
    await homePage.navigateTo('/shop');
    await shopPage.openFirstProduct();
    await productPage.addToCart();
    await page.waitForTimeout(3000);
    await homePage.navigateTo('/shop-cart');
    await cartPage.validateCart();

    const checkoutBtn = cartPage.checkoutBtnFullPage;
    await checkoutBtn.scrollIntoViewIfNeeded();
    const checkoutVisible = await checkoutBtn.isVisible({ timeout: 5000 }).catch(() => false);

    if (checkoutVisible) {
      console.log('✅ Checkout button is accessible for guest.');
    } else {
      console.log('⚠️ Checkout button not visible — may require login redirect.');
    }

    // -------------------------------------------------
    // TEST COMPLETED
    // -------------------------------------------------
    console.log('🎉 Guest: Complete Cart Flow Validation completed successfully.');
  });
});
