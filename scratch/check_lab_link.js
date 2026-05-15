const { chromium } = require('@playwright/test');

async function checkLabLink() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/page-contact', { waitUntil: 'networkidle' });
  
  const link = await page.evaluate(() => {
    const a = Array.from(document.querySelectorAll('a')).find(el => el.innerText.toLowerCase().includes('lab'));
    return a ? { text: a.innerText, href: a.href, target: a.target } : null;
  });

  console.log(JSON.stringify(link, null, 2));
  await browser.close();
}

checkLabLink();
