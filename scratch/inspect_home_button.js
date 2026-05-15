const { chromium } = require('@playwright/test');

async function inspectHome() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/', { waitUntil: 'domcontentloaded' });
  
  await page.waitForTimeout(3000);

  const buttonData = await page.evaluate(() => {
    const elements = Array.from(document.querySelectorAll('a, button'));
    const buttons = elements.map(el => ({
      text: el.innerText.trim(),
      classes: el.className,
      href: el.href || ''
    })).filter(b => b.text.includes('Find Out Why'));
    
    return buttons;
  });

  console.log(JSON.stringify(buttonData, null, 2));
  await browser.close();
}

inspectHome();
