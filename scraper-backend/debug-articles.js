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
        const articles = Array.from(document.querySelectorAll('article'));
        return articles.map((art, idx) => {
            return {
                index: idx,
                class: art.className,
                textLength: art.innerText ? art.innerText.length : 0,
                // Check if it has a title or link
                hasH2: !!art.querySelector('h2'),
                hasH3: !!art.querySelector('h3'),
                hasLink: !!art.querySelector('a'),
                sampleText: art.innerText ? art.innerText.slice(0, 150) : ''
            };
        });
    });

    console.log(JSON.stringify(data.slice(0, 5), null, 2));
    await browser.close();
})();
