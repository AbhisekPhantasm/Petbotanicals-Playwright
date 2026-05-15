const { chromium } = require('@playwright/test');

async function inspectProductCard() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/shop', { waitUntil: 'domcontentloaded' });
  
  // Close modal
  try {
    const yesBtn = page.locator('button:has-text("YES")').first();
    if (await yesBtn.isVisible({ timeout: 5000 })) {
      await yesBtn.click();
    }
  } catch (e) {}

  await page.waitForTimeout(5000);

  const data = await page.evaluate(() => {
    const card = document.querySelector('.product-cart-wrap');
    if (!card) return "No product card found";
    
    const links = Array.from(card.querySelectorAll('a')).map(a => ({
      text: a.innerText.trim(),
      href: a.href,
      html: a.outerHTML
    }));
    
    return {
      cardHtml: card.outerHTML.substring(0, 2000),
      links
    };
  });

  console.log(JSON.stringify(data, null, 2));
  await browser.close();
}

inspectProductCard();
