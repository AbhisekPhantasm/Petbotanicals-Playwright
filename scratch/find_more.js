const { chromium } = require('@playwright/test');

async function findMore() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/', { waitUntil: 'load' });
  
  await page.waitForTimeout(5000);

  const html = await page.evaluate(() => {
    const a = Array.from(document.querySelectorAll('a')).find(el => el.innerText.includes('Read More') || el.innerText.includes('Find Out Why'));
    return a ? a.outerHTML : 'Not found';
  });

  console.log(html);
  await browser.close();
}

findMore();
