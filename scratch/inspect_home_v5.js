const { chromium } = require('@playwright/test');

async function inspectHome() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/', { waitUntil: 'networkidle' });
  
  await page.evaluate(async () => {
    window.scrollTo(0, document.body.scrollHeight / 2);
    await new Promise(r => setTimeout(r, 2000));
  });

  const results = await page.evaluate(() => {
    const p = Array.from(document.querySelectorAll('*'))
      .find(el => el.innerText && el.innerText.includes('As veterinarians'));
    
    if (p) {
      // Find the link inside this section
      const section = p.closest('div'); // Broaden search
      const buttons = Array.from(section.querySelectorAll('a, button')).map(b => ({
        text: b.innerText.trim(),
        href: b.href
      }));
      return {
        textFound: p.innerText.substring(0, 50),
        buttons
      };
    }
    return 'Not found';
  });

  console.log(JSON.stringify(results, null, 2));
  await browser.close();
}

inspectHome();
