const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const path = require('path');

(async () => {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    const filePath = 'file://' + path.resolve('hdfc_page.html');
    await page.goto(filePath);

    const data = await page.evaluate(() => {
        const article = document.querySelector('article');
        if (!article) return 'No article found';
        
        // Find all headings
        const headings = Array.from(article.querySelectorAll('h1, h2, h3, h4, h5, h6, [class*="title"]')).map(el => {
            return {
                tagName: el.tagName,
                className: el.className,
                text: el.innerText ? el.innerText.trim() : ''
            };
        });
        return headings;
    });

    console.log('Headings/titles inside article:', data);
    await browser.close();
})();
