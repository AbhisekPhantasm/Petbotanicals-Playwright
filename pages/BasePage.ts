import { Page, test, Locator } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  logInfo(message: string) {
    console.log(`ℹ️ ${message}`);
  }

  logSuccess(message: string) {
    console.log(`✅ ${message}`);
  }

  logError(message: string) {
    console.error(`❌ ${message}`);
  }

  async navigateTo(path: string) {
    this.logInfo(`Navigating to: ${path}`);
    await this.page.goto(path, { waitUntil: 'load' });
    
    // Handle loaders
    const loader = this.page.locator('#preloader-active, .preloader, .loader').first();
    await loader.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
    await this.page.waitForTimeout(1500); // Buffer for hydration
    
    this.logSuccess(`Successfully navigated to: ${path}`);
  }

  async closeModal() {
    this.logInfo('Handling potential modals (Age verification / Confirmation)...');
    
    // Specific locator for the black YES button shown in the screenshot
    const yesBtn = this.page.locator('button:has-text("YES"), .btn-yes, button:has-text("Yes")').first();
    const ageHeading = this.page.locator('h3:has-text("Are you old enough to enter?"), h1:has-text("Are you old enough to enter?"), h2:has-text("Are you old enough to enter?")').first();
    
    try {
        // Wait a bit for the modal to settle
        await this.page.waitForTimeout(2000);
        
        if (await yesBtn.isVisible({ timeout: 5000 }) || await ageHeading.isVisible({ timeout: 2000 })) {
            this.logInfo('Age verification modal detected, confirming...');
            await yesBtn.click({ force: true }).catch(() => {});
            await this.page.waitForTimeout(2000); // Wait for modal to disappear
            this.logSuccess('Age verification modal confirmed with YES ✅');
        } else {
            this.logInfo('Age verification modal not detected');
            // Fallback: search for ANY element with text YES that looks like a button
            const fallback = this.page.locator('text="YES"').filter({ has: this.page.locator('..') }).first();
            if (await fallback.count() > 0) {
                await fallback.click({ force: true }).catch(() => {});
                await this.page.waitForTimeout(1000);
            }
        }
    } catch (e) {
        this.logInfo(`No age verification modal appeared or interaction failed: ${(e as Error).message}`);
    }
  }

  async closeCartDrawer() {
    this.logInfo('Checking for open Cart Drawer...');
    const closeBtn = this.page.locator('button:has([data-testid="CloseIcon"]), .cart-close, .close-drawer').filter({ visible: true }).first();
    if (await closeBtn.isVisible({ timeout: 2000 })) {
        await closeBtn.click();
        await this.page.waitForTimeout(1000);
        this.logInfo('Cart Drawer detected, closing...');
    }
  }

  async scrollToBottom() {
    this.logInfo('Scrolling smoothly to the bottom of the page...');
    if (!this.page.isClosed()) {
      try {
        await this.page.evaluate(async () => {
          await new Promise<void>((resolve) => {
            let lastHeight = document.documentElement.scrollHeight;
            let stableCount = 0;
            const distance = 500;
            const maxTime = 30000; 
            const start = Date.now();
            
            const timer = setInterval(() => {
              window.scrollBy(0, distance);
              const currentHeight = document.documentElement.scrollHeight;
              
              if (currentHeight === lastHeight) {
                stableCount++;
              } else {
                stableCount = 0;
                lastHeight = currentHeight;
              }
              
              const reachedBottom = window.innerHeight + window.scrollY >= currentHeight - 50;
              const timedOut = Date.now() - start > maxTime;
              
              if ((reachedBottom && stableCount >= 3) || timedOut) {
                clearInterval(timer);
                resolve();
              }
            }, 200);
          });
        });
        
        if (!this.page.isClosed()) {
          try {
            await this.page.evaluate(() => {
              window.scrollTo(0, document.documentElement.scrollHeight);
            });
          } catch (e) {}
        }
      } catch (error) {}
    }
    
    if (!this.page.isClosed()) {
      await this.page.waitForTimeout(1000);
    }
    this.logSuccess('Reached the bottom of the page ✅');
  }

  async scrollToTop() {
    this.logInfo('Scrolling back to the top of the page...');
    if (!this.page.isClosed()) {
      try {
        await this.page.evaluate(async () => {
          await new Promise<void>((resolve) => {
            let attempts = 0;
            const maxAttempts = 100; 
            const timer = setInterval(() => {
              attempts++;
              window.scrollBy(0, -500);
              if (window.scrollY <= 1 || attempts >= maxAttempts) {
                clearInterval(timer);
                window.scrollTo(0, 0);
                resolve();
              }
            }, 50);
          });
        });
      } catch (error) {}
    }
    
    if (!this.page.isClosed()) {
      await this.page.waitForTimeout(300).catch(() => {});
    }
    this.logSuccess('Reached the top of the page ✅');
  }

  async takeScreenshot(name: string) {
    if (this.page.isClosed()) return;
    this.logInfo(`Taking high-quality screenshot: ${name}`);
    
    try {
        const path = `screenshots/${name}_${Date.now()}.png`;
        try {
            if (!this.page.isClosed()) {
                await this.page.screenshot({ path, fullPage: false, timeout: 5000 });
            }
        } catch (e) {}
        
        if (test.info() && !this.page.isClosed()) {
            await test.info().attach(name, {
                path,
                contentType: 'image/png',
            }).catch(() => {});
        }
        this.logSuccess(`Screenshot captured and attached: ${name} ✅`);
    } catch (error) {}
  }
}
