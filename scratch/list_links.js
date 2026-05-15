const { chromium } = require('@playwright/test');

async function listLinks() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/', { waitUntil: 'networkidle' });
  
  const links = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a')).map(a => ({
      text: a.innerText,
      html: a.innerHTML,
      href: a.href
    })).filter(l => l.text.toLowerCase().includes('more') || l.text.toLowerCase().includes('find') || l.text.toLowerCase().includes('why'));
  });

  console.log(JSON.stringify(links, null, 2));
  await browser.close();
}

listLinks();
