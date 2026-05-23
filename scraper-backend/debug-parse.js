const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const path = require('path');

(async () => {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    const filePath = 'file://' + path.resolve('hdfc_page.html');
    console.log('Opening local file:', filePath);
    await page.goto(filePath);

    const data = await page.evaluate(() => {
        const article = document.querySelector('article');
        if (!article) return 'No article found';

        // Log all divs, spans, h2s inside the article
        const children = Array.from(article.querySelectorAll('*')).map(el => {
            return {
                tagName: el.tagName,
                className: el.className,
                text: el.innerText ? el.innerText.trim() : '',
                alt: el.getAttribute('alt'),
                dataTestId: el.getAttribute('data-testid')
            };
        });
        return children.filter(c => c.text || c.alt || c.dataTestId);
    });

    console.log(JSON.stringify(data, null, 2));
    await browser.close();
})();
