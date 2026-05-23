const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const fs = require('fs');
const path = require('path');

(async () => {
    console.log('Launching browser...');
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    
    // Load local file
    const filePath = path.resolve('smartcustomer_flipkart.html');
    console.log(`Loading local file: file://${filePath}`);
    await page.goto(`file://${filePath}`, { waitUntil: 'domcontentloaded' });
    
    const results = await page.evaluate(() => {
        const h1 = document.querySelector('h1')?.innerText || '';
        
        // Find rating elements
        const allElements = Array.from(document.querySelectorAll('*'));
        
        // Detailed check of the first review-item
        const firstItem = document.querySelector('.review-item');
        let parsedReview = null;
        if (firstItem) {
            // Find element with "Bad service"
            const titleElement = Array.from(firstItem.querySelectorAll('*')).find(el => el.innerText && el.innerText.trim() === 'Bad service');
            
            // Find date element
            const dateElement = Array.from(firstItem.querySelectorAll('*')).find(el => el.innerText && el.innerText.trim() === 'December 16, 2024');

            // Find body element
            const bodyElement = firstItem.querySelector('p.break-words');

            // Find rating stars: usually there are SVG elements. 
            // In smartcustomer, each review star is represented by an SVG path or a container.
            // Let's look at the SVGs. Do they have fill-accent-green or similar classes?
            const svgs = Array.from(firstItem.querySelectorAll('svg')).map(svg => {
                const parent = svg.parentElement;
                return {
                    parentTag: parent.tagName,
                    parentClass: parent.className,
                    svgClass: svg.getAttribute('class'),
                    html: svg.outerHTML.slice(0, 150)
                };
            });

            parsedReview = {
                titleText: titleElement?.innerText,
                titleTag: titleElement?.tagName,
                titleClass: titleElement?.className,
                dateText: dateElement?.innerText,
                dateClass: dateElement?.className,
                bodyText: bodyElement?.innerText,
                bodyClass: bodyElement?.className,
                svgs: svgs.slice(0, 10)
            };
        }
        
        return {
            h1,
            parsedReview
        };
    });
    
    console.log('Results:', JSON.stringify(results, null, 2));
    await browser.close();
})();
