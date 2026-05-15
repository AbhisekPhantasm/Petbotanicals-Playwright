const { chromium } = require('@playwright/test');

async function findButton() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/', { waitUntil: 'networkidle' });
  
  const textMatches = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('*'))
      .filter(el => el.innerText && el.innerText.toLowerCase().includes('find out'))
      .map(el => ({ text: el.innerText.trim(), tag: el.tagName }));
  });

  console.log(JSON.stringify(textMatches, null, 2));
  await browser.close();
}

findButton();
