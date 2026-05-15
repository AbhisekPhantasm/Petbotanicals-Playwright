const { chromium } = require('@playwright/test');

async function inspectHome() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/', { waitUntil: 'networkidle' });
  
  const results = await page.evaluate(() => {
    const p = Array.from(document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, div'))
      .find(el => el.innerText.includes('As veterinarians'));
    
    if (p) {
      const container = p.parentElement;
      const buttons = Array.from(container.querySelectorAll('a, button')).map(b => ({
        text: b.innerText.trim(),
        html: b.innerHTML,
        href: b.href
      }));
      return {
        containerHTML: container.innerHTML.substring(0, 500),
        buttons
      };
    }
    return 'Not found';
  });

  console.log(JSON.stringify(results, null, 2));
  await browser.close();
}

inspectHome();
