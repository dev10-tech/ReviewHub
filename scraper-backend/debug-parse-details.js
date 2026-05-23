const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const fs = require('fs');

(async () => {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    const html = fs.readFileSync('hdfc_page.html', 'utf-8');
    await page.setContent(html);

    const data = await page.evaluate(() => {
        // Only select actual review articles (e.g. articles with class styles_reviewCard__Qwhpy)
        const articles = Array.from(document.querySelectorAll('article')).filter(art => {
            return art.className.includes('styles_reviewCard__Qwhpy');
        });

        if (articles.length === 0) return 'No standard review articles found';

        const art = articles[0];
        
        // Log child elements with tags, classes and text
        return Array.from(art.querySelectorAll('*')).map(el => {
            return {
                tagName: el.tagName,
                className: el.className,
                text: el.innerText ? el.innerText.trim() : '',
                alt: el.getAttribute('alt'),
                dataTestId: el.getAttribute('data-testid')
            };
        }).filter(c => c.text || c.alt);
    });

    console.log(JSON.stringify(data, null, 2));
    await browser.close();
})();
