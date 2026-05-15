const { chromium } = require('@playwright/test');

async function debugHome() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/', { waitUntil: 'load' });
  
  await page.waitForTimeout(5000);

  const data = await page.evaluate(() => {
    return {
      title: document.title,
      bodyText: document.body.innerText.substring(0, 1000),
      links: Array.from(document.querySelectorAll('a')).map(a => a.innerText.trim()).filter(t => t.length > 0)
    };
  });

  console.log(JSON.stringify(data, null, 2));
  await browser.close();
}

debugHome();
