import { chromium } from '@playwright/test';

async function inspectLinks() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/labs');
  
  // Close modal if exists
  try {
    const yesBtn = page.locator('button:has-text("YES")').first();
    if (await yesBtn.isVisible({ timeout: 5000 })) {
      await yesBtn.click();
    }
  } catch (e) {}

  const links = await page.evaluate(() => {
    const elements = Array.from(document.querySelectorAll('a'));
    return elements
      .filter(el => {
        const text = el.innerText.trim();
        // Look for links that contain "MG", "Tincture", "Treats", "Spray", "Capsules" etc.
        // and are likely inside those boxes.
        return /MG|Tincture|Spray|Treats|Capsules|Pet/i.test(text) && el.href.includes('.pdf');
      })
      .map(el => ({
        text: el.innerText.trim(),
        href: el.href,
        target: el.getAttribute('target')
      }));
  });

  console.log(JSON.stringify(links, null, 2));
  await browser.close();
}

inspectLinks();
