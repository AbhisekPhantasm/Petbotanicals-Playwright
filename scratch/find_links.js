const { chromium } = require('@playwright/test');

async function findLinks() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/page-contact', { waitUntil: 'domcontentloaded' });
  
  const links = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a'))
      .map(a => ({ text: a.innerText.trim(), href: a.href }))
      .filter(l => l.text.toLowerCase().includes('shipping') || l.text.toLowerCase().includes('return') || l.text.toLowerCase().includes('lab'));
  });

  console.log(JSON.stringify(links, null, 2));
  await browser.close();
}

findLinks();
