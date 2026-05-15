const { chromium } = require('@playwright/test');

async function getAllLinks() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/page-contact', { waitUntil: 'networkidle' });
  
  await page.waitForTimeout(5000);

  const links = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a')).map(a => ({
      text: a.innerText.trim(),
      href: a.href
    })).filter(l => l.text.length > 0);
  });

  console.log(JSON.stringify(links, null, 2));
  await browser.close();
}

getAllLinks();
