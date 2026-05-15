const { chromium } = require('@playwright/test');

async function inspectContact() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/page-contact', { waitUntil: 'domcontentloaded' });
  
  await page.waitForTimeout(3000);

  const data = await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input, textarea')).map(i => ({
      placeholder: i.placeholder,
      name: i.name,
      type: i.type,
      id: i.id
    }));
    
    const footerLinks = Array.from(document.querySelectorAll('footer a, .footer a')).map(a => ({
      text: a.innerText.trim(),
      href: a.href
    }));
    
    return {
      inputs,
      footerLinks: footerLinks.filter(l => l.text.length > 0)
    };
  });

  console.log(JSON.stringify(data, null, 2));
  await browser.close();
}

inspectContact();
