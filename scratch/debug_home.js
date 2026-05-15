const { chromium } = require('@playwright/test');

async function debugHome() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('https://petsbotanicals.com/', { waitUntil: 'networkidle' });
  
  await page.waitForTimeout(5000);
  await page.screenshot({ path: 'scratch/home_debug.png', fullPage: true });

  const textMatches = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a, button'))
      .filter(el => el.innerText.toLowerCase().includes('find out') || el.innerText.toLowerCase().includes('why'))
      .map(el => ({ text: el.innerText.trim(), tag: el.tagName, href: el.href }));
  });

  console.log(JSON.stringify(textMatches, null, 2));
  await browser.close();
}

debugHome();
