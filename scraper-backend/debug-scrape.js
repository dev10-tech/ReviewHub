const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const fs = require('fs');

(async () => {
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36');
    console.log('Navigating to HDFC Bank...');
    await page.goto('https://www.trustpilot.com/review/hdfcbank.com', { waitUntil: 'domcontentloaded' });
    await new Promise(r => setTimeout(r, 2000));

    // Save page HTML for inspection
    const html = await page.content();
    fs.writeFileSync('hdfc_page.html', html);
    console.log('Saved page HTML to hdfc_page.html');

    // Inspect elements
    const elements = await page.evaluate(() => {
        const articles = Array.from(document.querySelectorAll('article'));
        return articles.map(art => {
            return {
                html: art.outerHTML.slice(0, 500),
                class: art.className,
                text: art.innerText.slice(0, 100)
            };
        });
    });

    console.log('Articles found:', elements.length);
    if (elements.length > 0) {
        console.log('First article info:', elements[0]);
    }

    await browser.close();
})();
