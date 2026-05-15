const { chromium } = require('@playwright/test');

async function findSRLink() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('https://petsbotanicals.com/page-contact', { waitUntil: 'networkidle' });
  
  await page.waitForTimeout(5000);

  const linkData = await page.evaluate(() => {
    const a = Array.from(document.querySelectorAll('a')).find(el => /Shipping/i.test(el.innerText) && /Return/i.test(el.innerText));
    if (a) {
      return {
        text: a.innerText,
        href: a.href,
        visible: a.offsetWidth > 0 && a.offsetHeight > 0
      };
    }
    return 'Not found';
  });

  console.log(JSON.stringify(linkData, null, 2));
  await browser.close();
}

findSRLink();
