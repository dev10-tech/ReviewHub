const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const mongoose = require('mongoose');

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
    sitejabberUrl: String,
    sitejabberRating: String,
    sitejabberTotalReviews: String,
    scrapedAt: { type: Date, default: Date.now }
});
const reviewSchema = new mongoose.Schema({
    company: String,
    rating: Number,
    title: String,
    body: String,
    name: { type: String, default: 'Anonymous' },
    email: String,
    source: { type: String, default: 'Trustpilot' },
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
    return page;
}

async function scrapeCompany(browser, target) {
    const url = `https://www.smartcustomer.com/reviews/${target.domain}`;
    console.log(`\n🔍 Scraping Sitejabber: ${target.name} → ${url}`);
    const page = await newPage(browser);

    try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await sleep(2500);

        const data = await page.evaluate(() => {
            const h1El = document.querySelector('h1');
            const h1Text = h1El ? h1El.innerText.trim() : '';
            
            // Extract company name and review count from H1 (e.g. "Flipkart\nReviews 991")
            const parts = h1Text.split('\n');
            const companyName = parts[0] ? parts[0].trim() : null;

            // Extract total review count
            let totalReviews = '0';
            const reviewCountMatch = h1Text.match(/Reviews\s*([\d,]+)/i);
            if (reviewCountMatch) {
                totalReviews = reviewCountMatch[1].replace(/,/g, '');
            }

            // Extract rating
            const ratingEl = document.querySelector('span.inline.translate-y-px.text-base');
            const rating = ratingEl ? ratingEl.innerText.trim() : '0';

            return { companyName, rating, totalReviews };
        });

        // Extract reviews
        const scrapedReviews = await page.evaluate(() => {
            const cards = Array.from(document.querySelectorAll('.review-item'));
            const results = [];

            cards.forEach(card => {
                try {
                    const nameEl = card.querySelector('.font-semibold');
                    const titleEl = card.querySelector('a.title');
                    const bodyEl = card.querySelector('p.break-words');
                    
                    const name = nameEl ? nameEl.innerText.trim() : 'Anonymous';
                    const title = titleEl ? titleEl.innerText.trim() : 'Review';
                    const body = bodyEl ? bodyEl.innerText.trim() : '';

                    // Count filled stars (svg paths with fill="#ffbe0b")
                    const rating = card.querySelectorAll('path[fill="#ffbe0b"]').length;

                    if (body && body.length > 5) {
                        results.push({ name, title, body, rating: rating || 4 });
                    }
                } catch (e) {}
            });

            return results;
        });

        await page.close();

        console.log(`   ✅ Name: ${data.companyName || target.name}`);
        console.log(`   ⭐ Sitejabber Rating: ${data.rating || 'N/A'} | 📝 Reviews: ${data.totalReviews || 'N/A'}`);
        console.log(`   💬 Scraped ${scrapedReviews.length} review(s)`);

        return {
            companyData: {
                companyName: data.companyName || target.name,
                domain: target.domain,
                rating: data.rating || '0',
                totalReviews: data.totalReviews || '0',
            },
            reviews: scrapedReviews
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

    const browser = await puppeteer.launch({
        headless: 'new',
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-blink-features=AutomationControlled',
            '--disable-infobars',
        ]
    });

    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < TARGET_COMPANIES.length; i++) {
        const target = TARGET_COMPANIES[i];
        console.log(`\n[${i + 1}/${TARGET_COMPANIES.length}] Processing Sitejabber: ${target.name}`);

        const result = await scrapeCompany(browser, target);

        if (result) {
            const finalName = result.companyData.companyName || target.name;
            try {
                // Check if company exists
                const exists = await Company.findOne({ domain: target.domain });
                if (exists) {
                    await Company.updateOne(
                        { domain: target.domain },
                        {
                            $set: {
                                sitejabberUrl: `https://www.smartcustomer.com/reviews/${target.domain}`,
                                sitejabberRating: result.companyData.rating,
                                sitejabberTotalReviews: result.companyData.totalReviews,
                                scrapedAt: new Date()
                            }
                        }
                    );
                    console.log(`   🔄 Updated company Sitejabber info in DB`);
                } else {
                    await new Company({
                        companyName: finalName,
                        domain: target.domain,
                        rating: '0',
                        totalReviews: '0',
                        category: target.category,
                        logoText: finalName.slice(0, 2).toUpperCase(),
                        sitejabberUrl: `https://www.smartcustomer.com/reviews/${target.domain}`,
                        sitejabberRating: result.companyData.rating,
                        sitejabberTotalReviews: result.companyData.totalReviews,
                    }).save();
                    console.log(`   💾 Created new company with Sitejabber info in DB`);
                }
                successCount++;
            } catch (e) {
                console.error(`   ❌ DB save error: ${e.message}`);
            }

            // Remove old Sitejabber reviews for this company to prevent duplicates
            await Review.deleteMany({ company: finalName, source: 'Sitejabber' });

            // Save reviews
            for (const rev of result.reviews) {
                try {
                    await new Review({
                        company: finalName,
                        rating: rev.rating,
                        title: rev.title,
                        body: rev.body,
                        name: rev.name,
                        source: 'Sitejabber'
                    }).save();
                } catch (e) {}
            }
            console.log(`   💾 Saved ${result.reviews.length} reviews to DB`);
        } else {
            failCount++;
        }

        const delay = 3000 + Math.floor(Math.random() * 2000);
        console.log(`   ⏳ Waiting ${(delay / 1000).toFixed(1)}s before next...`);
        await sleep(delay);
    }

    await browser.close();
    console.log('\n==================================================');
    console.log('🎉 SITEJABBER BANK SCRAPE COMPLETE!');
    console.log(`   ✅ Success : ${successCount} companies`);
    console.log(`   ❌ Failed  : ${failCount} companies`);
    console.log('==================================================');
    mongoose.connection.close();
})();
