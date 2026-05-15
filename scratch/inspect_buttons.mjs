import { chromium } from '@playwright/test';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/');
  await page.waitForTimeout(5000); 

  const yesBtn = page.locator('button:has-text("YES"), .btn-yes').first();
  if (await yesBtn.count() > 0) {
    await yesBtn.click({ force: true });
    await page.waitForTimeout(2000);
  }

  const html = await page.content();
  console.log('Contains "Find Out Why":', html.includes('Find Out Why'));
  console.log('Contains "Find out why":', html.includes('Find out why'));
  
  const buttons = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a, button')).map(e => e.textContent.trim());
  });
  console.log('All link/button texts:', buttons);

  await browser.close();
})();
