const { chromium } = require('@playwright/test');

async function inspectProductPage() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Go to a known product page
  await page.goto('https://petsbotanicals.com/products/rapid-water-soluble-250mg-8?v=4279', { waitUntil: 'domcontentloaded' });
  
  // Close modal
  try {
    const yesBtn = page.locator('button:has-text("YES")').first();
    if (await yesBtn.isVisible({ timeout: 5000 })) {
      await yesBtn.click();
    }
  } catch (e) {}

  await page.waitForTimeout(5000);

  const data = await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button')).map(b => ({
      text: b.innerText.trim(),
      classes: b.className,
      id: b.id
    }));
    
    return {
      url: window.location.href,
      buttons,
      html: document.body.innerHTML.substring(0, 1000)
    };
  });

  console.log(JSON.stringify(data, null, 2));
  await browser.close();
}

inspectProductPage();
