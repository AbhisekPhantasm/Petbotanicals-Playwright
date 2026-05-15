const { chromium } = require('@playwright/test');

async function inspectCartDrawer() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  await page.goto('https://petsbotanicals.com/products/rapid-water-soluble-250mg-8?v=4279', { waitUntil: 'domcontentloaded' });
  
  // Close modal
  try {
    const yesBtn = page.locator('button:has-text("YES")').first();
    if (await yesBtn.isVisible({ timeout: 5000 })) {
      await yesBtn.click();
    }
  } catch (e) {}

  await page.waitForTimeout(3000);

  // Click Add to Cart
  const addBtn = page.locator('.button-add-to-cart').first();
  await addBtn.click();
  
  await page.waitForTimeout(5000);

  const data = await page.evaluate(() => {
    const body = document.body.innerHTML;
    // Look for classes like "cart", "drawer", "sidebar"
    const visibleElements = Array.from(document.querySelectorAll('div, section, aside'))
      .filter(el => {
        const style = window.getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity) > 0;
      })
      .map(el => ({
        tag: el.tagName,
        classes: el.className,
        id: el.id,
        text: el.innerText.substring(0, 50).trim()
      }))
      .filter(el => el.classes.toLowerCase().includes('cart') || el.id.toLowerCase().includes('cart'));
    
    return {
      url: window.location.href,
      visibleCartElements: visibleElements
    };
  });

  console.log(JSON.stringify(data, null, 2));
  await browser.close();
}

inspectCartDrawer();
