const { chromium } = require('@playwright/test');

async function inspectShop() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/shop', { waitUntil: 'domcontentloaded' });
  
  // Close modal if exists
  try {
    const yesBtn = page.locator('button:has-text("YES")').first();
    if (await yesBtn.isVisible({ timeout: 5000 })) {
      await yesBtn.click();
    }
  } catch (e) {}

  await page.waitForTimeout(3000);

  const data = await page.evaluate(() => {
    const bodyClass = document.body.className;
    const mainContent = document.querySelector('main, #main, .main');
    const firstProduct = document.querySelector('.product-item, .product-cart-wrap, .card-product');
    
    return {
      url: window.location.href,
      bodyClass,
      mainContentClasses: mainContent ? mainContent.className : 'not found',
      firstProductClasses: firstProduct ? firstProduct.className : 'not found',
      htmlSnippet: document.body.innerHTML.substring(0, 1000)
    };
  });

  console.log(JSON.stringify(data, null, 2));
  await browser.close();
}

inspectShop();
