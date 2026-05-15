const { chromium } = require('@playwright/test');

async function checkReadMore() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/', { waitUntil: 'networkidle' });
  
  const loc = page.locator('a:has-text("Read More")');
  const count = await loc.count();
  console.log('Count:', count);
  if (count > 0) {
    for (let i = 0; i < count; i++) {
      console.log('Link', i, await loc.nth(i).getAttribute('href'));
    }
  }
  await browser.close();
}

checkReadMore();
