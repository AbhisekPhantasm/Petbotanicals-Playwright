const { chromium } = require('@playwright/test');

async function inspectHome() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/', { waitUntil: 'networkidle' });
  
  const matches = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a, button')).map(el => {
      const parent = el.closest('div, section');
      return {
        text: el.innerText.trim(),
        href: el.href,
        parentText: parent ? parent.innerText.substring(0, 100).trim() : ''
      };
    }).filter(m => m.parentText.includes('Veterinarian Approved') || m.text.includes('Find Out Why'));
  });

  console.log(JSON.stringify(matches, null, 2));
  await browser.close();
}

inspectHome();
