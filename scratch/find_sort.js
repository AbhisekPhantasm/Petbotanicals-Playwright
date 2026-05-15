const { chromium } = require('@playwright/test');
const fs = require('fs');

async function run() {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    try {
        await page.goto('https://petsbotanicals.com/shop');
        await page.waitForLoadState('networkidle');
        
        const html = await page.evaluate(() => {
            const el = Array.from(document.querySelectorAll('*'))
                .find(el => el.innerText && el.innerText.includes('Sort by:'));
            return el ? el.outerHTML : 'Not found';
        });
        fs.writeFileSync('scratch/sort_html.txt', html);
        
    } catch (e) {
        fs.writeFileSync('scratch/sort_html.txt', e.message);
    } finally {
        await browser.close();
    }
}

run();
