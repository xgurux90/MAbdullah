// Renders the share images and capability statement PDFs from src/print/*.html.
// Run by hand after editing them: needs Playwright (npm install -g playwright), so it is not part of `npm run build`.
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const source = (name) => pathToFileURL(path.join(root, 'src/print', name)).href;

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    for (const lang of ['en', 'ar']) {
        await page.goto(source(`share-${lang}.html`));
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: path.join(root, `img/share-${lang}.jpg`), type: 'jpeg', quality: 86 });
        await page.goto(source(`capability-${lang}.html`));
        await page.evaluate(() => document.fonts.ready);
        await page.pdf({ path: path.join(root, `Mohammad_Abdullah_Capability_Statement${lang === 'ar' ? '_AR' : ''}.pdf`), preferCSSPageSize: true, printBackground: true });
    }
    await browser.close();
})();
