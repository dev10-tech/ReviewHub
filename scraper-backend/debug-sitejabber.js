const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const fs = require('fs');

(async () => {
    console.log('Launching browser...');
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 768 });
    await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    );

    const url = 'https://www.smartcustomer.com/reviews/flipkart.com';
    console.log(`Going to: ${url}`);
    
    try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        console.log('Page loaded, waiting 3s...');
        await new Promise(r => setTimeout(r, 3000));
        
        const html = await page.content();
        fs.writeFileSync('smartcustomer_flipkart.html', html);
        console.log('Saved HTML to smartcustomer_flipkart.html');
        
        const data = await page.evaluate(() => {
            const title = document.querySelector('title')?.innerText;
            const h1 = document.querySelector('h1')?.innerText;
            return { title, h1 };
        });
        console.log('Data:', data);
        
    } catch (e) {
        console.error('Error:', e.message);
    } finally {
        await browser.close();
    }
})();
