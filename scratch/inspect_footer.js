const { chromium } = require('@playwright/test');

async function inspectFooter() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/page-contact', { waitUntil: 'networkidle' });
  
  const footerHTML = await page.evaluate(() => {
    const footer = document.querySelector('footer');
    return footer ? footer.innerHTML : 'No footer found';
  });

  console.log(footerHTML);
  await browser.close();
}

inspectFooter();
