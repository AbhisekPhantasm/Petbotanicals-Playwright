const { chromium } = require('@playwright/test');

async function debugCart() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/products/rapid-water-soluble-250mg-8?v=4279', { waitUntil: 'load' });
  
  await page.click('button:has-text("Add to cart")');
  await page.waitForTimeout(3000);
  
  const drawerHTML = await page.evaluate(() => {
    const el = document.querySelector('[class*="CartDrawer_detailsContainer"]');
    if (!el) return 'Drawer details not found';
    let parent = el;
    while (parent && !parent.className.includes('MuiDrawer-paper')) {
        parent = parent.parentElement;
    }
    return parent ? parent.innerHTML : 'MuiDrawer-paper not found';
  });

  console.log(drawerHTML.substring(0, 5000));
  await browser.close();
}

debugCart();
