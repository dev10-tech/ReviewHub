const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const mongoose = require('mongoose');
const fs = require('fs');

// ==================== SCHEMAS ====================
const companySchema = new mongoose.Schema({
    companyName: String,
    domain: String,
    rating: String,
    totalReviews: String,
    category: String,
    logoText: String,
    description: String,
    trustpilotUrl: String,
    scrapedAt: { type: Date, default: Date.now }
});
const reviewSchema = new mongoose.Schema({
    company: String,
    rating: Number,
    title: String,
    body: String,
    name: { type: String, default: 'Anonymous' },
    email: String,
    createdAt: { type: Date, default: Date.now }
});
const Company = mongoose.model('Company', companySchema);
const Review = mongoose.model('Review', reviewSchema);

// ==================== TARGET COMPANIES ====================
const TARGET_COMPANIES = [
    { domain: 'sbi.co.in',                   name: 'State Bank of India',     category: 'Banking' },
    { domain: 'hdfcbank.com',                 name: 'HDFC Bank',               category: 'Banking' },
    { domain: 'icicibank.com',                name: 'ICICI Bank',              category: 'Banking' },
    { domain: 'axisbank.com',                 name: 'Axis Bank',               category: 'Banking' },
    { domain: 'kotak.com',                    name: 'Kotak Mahindra Bank',     category: 'Banking' },
    { domain: 'canarabank.com',               name: 'Canara Bank',             category: 'Banking' },
    { domain: 'pnbindia.in',                  name: 'Punjab National Bank',    category: 'Banking' },
    { domain: 'bankofbaroda.in',              name: 'Bank of Baroda',          category: 'Banking' },
    { domain: 'yesbank.in',                   name: 'Yes Bank',                category: 'Banking' },
    { domain: 'indusind.com',                 name: 'IndusInd Bank',           category: 'Banking' },
];

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function newPage(browser) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 768 });
    await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    );
    await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' });
    return page;
}

async function scrapeCompany(browser, target) {
    const url = `https://www.trustpilot.com/review/${target.domain}`;
    console.log(`\n🔍 Scraping: ${target.name} → ${url}`);
    const page = await newPage(browser);

    try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await sleep(2500);
        await page.evaluate(() => window.scrollBy(0, 600));
        await sleep(1500);

        const data = await page.evaluate(() => {
            const nameEl = document.querySelector('h1[class*="title"] span') || document.querySelector('h1 span') || document.querySelector('h1');
            const companyName = nameEl ? nameEl.innerText.trim() : null;

            const ratingEl = document.querySelector('[data-rating-typography]') || document.querySelector('p[class*="ratingValue"]') || document.querySelector('[class*="ratingValue"]') || document.querySelector('span[class*="ratingValue"]');
            let rating = ratingEl ? ratingEl.innerText.trim().replace(/[^\d.]/g, '') : null;
            if (!rating) {
                const allP = Array.from(document.querySelectorAll('p, span'));
                for (const el of allP) {
                    const txt = el.innerText.trim();
                    if (/^[1-5](\.[0-9])?$/.test(txt)) { rating = txt; break; }
                }
            }

            const reviewCountEl = document.querySelector('[data-reviews-count-typography]') || document.querySelector('p[class*="reviewsCount"]') || document.querySelector('[class*="reviewsCount"]');
            let totalReviews = reviewCountEl ? reviewCountEl.innerText.replace(/[^0-9,KkMm]/g, '').trim() : null;
            if (!totalReviews) {
                const allEls = Array.from(document.querySelectorAll('span, p, div'));
                for (const el of allEls) {
                    const txt = el.innerText.trim();
                    if (/^[\d,.]+(K|M)?\s*(reviews|total)/i.test(txt)) {
                        totalReviews = txt.replace(/[^0-9,KkMm.]/g, '').trim();
                        break;
                    }
                }
            }

            const descEl = document.querySelector('[class*="businessDescription"]') || document.querySelector('[class*="about"] p') || document.querySelector('section[class*="about"] p');
            const description = descEl ? descEl.innerText.trim().slice(0, 300) : '';

            return { companyName, rating, totalReviews, description };
        });

        const maxPages = 2; // Keep it low for faster run
        const allScrapedReviews = [];

        async function extractReviewsFromPage(p) {
            return p.evaluate(() => {
                const cards = Array.from(document.querySelectorAll('article')).filter(art => {
                    return art.className.includes('styles_reviewCard') && !art.className.includes('carousel');
                });
                const results = [];
                cards.forEach(card => {
                    try {
                        const titleEl = card.querySelector('h2');
                        const bodyEl  = card.querySelector('p');
                        const nameEl  = card.querySelector('[class*="consumerName"]') || card.querySelector('[class*="name"]');
                        const ratingEl = card.querySelector('img[alt*="Rated"]');

                        const title = titleEl ? titleEl.innerText.trim() : '';
                        const body  = bodyEl  ? bodyEl.innerText.trim()  : '';
                        const name  = nameEl  ? nameEl.innerText.trim()  : 'Anonymous';

                        let rating = 0;
                        const altText = ratingEl ? (ratingEl.getAttribute('alt') || '') : '';
                        const ratingMatch = altText.match(/Rated\s+(\d)/i);
                        if (ratingMatch) rating = parseInt(ratingMatch[1]);

                        if (body && body.length > 5) {
                            results.push({ title: title || 'Review', body: body.slice(0, 500), name: name.slice(0, 60), rating: rating || 4 });
                        }
                    } catch (e) {}
                });
                return results;
            });
        }

        const p1Reviews = await extractReviewsFromPage(page);
        allScrapedReviews.push(...p1Reviews);

        for (let pNum = 2; pNum <= maxPages; pNum++) {
            try {
                const pageUrl = `${url}?page=${pNum}`;
                await page.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
                await sleep(1000);
                const pageReviews = await extractReviewsFromPage(page);
                if (pageReviews.length === 0) break;
                allScrapedReviews.push(...pageReviews);
            } catch (errPage) {
                console.log(`   ⚠️ Page ${pNum} skip: ${errPage.message}`);
                break;
            }
        }

        await page.close();

        console.log(`   ✅ Name: ${data.companyName || target.name}`);
        console.log(`   ⭐ Rating: ${data.rating || 'N/A'} | 📝 Reviews: ${data.totalReviews || 'N/A'}`);
        console.log(`   💬 Scraped ${allScrapedReviews.length} review(s)`);

        return {
            companyData: {
                companyName: data.companyName || target.name,
                domain: target.domain,
                rating: data.rating || '0',
                totalReviews: data.totalReviews || '0',
                category: target.category,
                description: data.description || '',
                logoText: (data.companyName || target.name).slice(0, 2).toUpperCase(),
                trustpilotUrl: url,
            },
            reviews: allScrapedReviews.map(r => ({
                company: data.companyName || target.name,
                rating: r.rating,
                title: r.title,
                body: r.body,
                name: r.name,
            }))
        };

    } catch (err) {
        console.error(`   ❌ Failed: ${err.message}`);
        await page.close().catch(() => {});
        return null;
    }
}

(async () => {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect('mongodb://127.0.0.1:27017/reviewhub');
    console.log('✅ MongoDB connected!\n');

    // Remove old banking data
    await Company.deleteMany({ category: 'Banking' });

    const browser = await puppeteer.launch({
        headless: 'new',
        userDataDir: './temp/puppeteer',
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-blink-features=AutomationControlled',
            '--disable-infobars',
        ]
    });

    const allCompanies = [];
    const allReviews = [];
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < TARGET_COMPANIES.length; i++) {
        const target = TARGET_COMPANIES[i];
        console.log(`\n[${i + 1}/${TARGET_COMPANIES.length}] Processing: ${target.name}`);

        const result = await scrapeCompany(browser, target);

        if (result) {
            try {
                await new Company(result.companyData).save();
                console.log(`   💾 Saved to DB`);
                allCompanies.push(result.companyData);
                successCount++;
            } catch (e) {
                console.error(`   ❌ DB save error: ${e.message}`);
            }

            for (const rev of result.reviews) {
                try {
                    await new Review(rev).save();
                    allReviews.push(rev);
                } catch (e) {}
            }
        } else {
            failCount++;
        }

        const delay = 3000 + Math.floor(Math.random() * 2000);
        console.log(`   ⏳ Waiting ${(delay / 1000).toFixed(1)}s before next...`);
        await sleep(delay);
    }

    await browser.close();
    console.log('🎉 LIVE SCRAPE COMPLETE FOR BANKS!');
    mongoose.connection.close();
})();
