const { chromium } = require('@playwright/test');

async function debugFlow() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://petsbotanicals.com/page-contact', { waitUntil: 'networkidle' });
  
  // Fill form
  await page.fill('input[name="firstName"]', 'Test');
  await page.fill('input[name="email"]', 'test@example.com');
  await page.fill('input[name="phone"]', '1234567890');
  await page.fill('input[name="subject"]', 'Subject');
  await page.fill('textarea[name="message"]', 'Message');
  await page.screenshot({ path: 'scratch/contact_filled.png' });
  
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);
  await page.screenshot({ path: 'scratch/after_submit.png' });

  // Find Shipping & Returns
  const srLink = page.locator('footer a:has-text("Shipping & Returns"), .footer a:has-text("Shipping & Returns")').first();
  console.log('SR Link visible:', await srLink.isVisible());
  if (await srLink.isVisible()) {
    await srLink.scrollIntoViewIfNeeded();
    await srLink.evaluate(el => el.removeAttribute('target'));
    await srLink.click();
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'scratch/shipping_returns.png' });
    await page.goBack();
  }

  // Find Lab Work
  const lwLink = page.locator('footer a:has-text("Lab Work"), .footer a:has-text("Lab Work"), footer a:has-text("Labs")').first();
  console.log('LW Link visible:', await lwLink.isVisible());
  if (await lwLink.isVisible()) {
    await lwLink.scrollIntoViewIfNeeded();
    await lwLink.evaluate(el => el.removeAttribute('target'));
    await lwLink.click();
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'scratch/lab_work.png' });
  }

  await browser.close();
}

debugFlow();
