import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { ShopPage } from '../../pages/ShopPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';

test.describe('Guest Flow: Checkout Module', () => {
  let homePage: HomePage;
  let shopPage: ShopPage;
  let cartPage: CartPage;
  let checkoutPage: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    shopPage = new ShopPage(page);
    cartPage = new CartPage(page);
    checkoutPage = new CheckoutPage(page);
    // Start from homepage
    await homePage.navigateTo('/');
    await homePage.closeModal();
  });

  test('Guest: Add product and proceed to checkout', async () => {
    test.setTimeout(120000); // Checkout takes a long time
    // Step 1: Browse and add product
    await homePage.goToShop();
    await shopPage.addFirstProductToCart();
    console.log('ℹ️ Product added to cart');

    // Step 2: Go to Cart page directly
    await cartPage.page.goto('/shop-cart', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await cartPage.page.waitForTimeout(2000);

    // Step 3: Proceed to checkout
    await cartPage.proceedToCheckout();
    console.log('ℹ️ Navigated to checkout page');

    // Step 4: Fill guest shipping details
    await checkoutPage.fillGuestDetails({
      first: 'Guest',
      last: 'User',
      email: 'guest@example.com',
      addr: '123 Main Street',
      apartment: 'Apt 4B',
      city: 'New York',
      state: 'New York',
      zip: '10001',
      phone: '5551234567'
    });
    console.log('✅ Checkout form filled successfully.');

    // Step 5: Toggle Shipping/Billing Checkbox
    await checkoutPage.toggleShippingAsBilling();
    console.log('✅ Shipping/Billing checkbox toggled.');

    // Step 6: Apply Coupon
    await checkoutPage.applyCoupon('OFFER20');
    console.log('✅ Coupon applied.');

    // Step 7: Fill Payment Details
    await checkoutPage.fillPaymentDetails({
      number: '4242424242424242',
      expiry: '12/25',
      cvc: '123',
      zip: '10001'
    });
    console.log('✅ Payment details filled.');

    // Step 8: Place Order
    await checkoutPage.placeOrder();
    console.log('✅ Order placed successfully.');

    // Validate individual checkout fields are present
    await expect(checkoutPage.firstName).toBeVisible();
    await expect(checkoutPage.lastName).toBeVisible();
    await expect(checkoutPage.address).toBeVisible();
    await expect(checkoutPage.city).toBeVisible();
    await expect(checkoutPage.phone).toBeVisible();
    console.log('✅ All checkout fields are visible for guest');
    await checkoutPage.takeScreenshot('guest_checkout_fields');
  });
});
