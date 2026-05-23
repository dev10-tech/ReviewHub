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
// These are real companies verified to have Trustpilot pages
const TARGET_COMPANIES = [
    // Banking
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
    // eCommerce
    { domain: 'amazon.in',                    name: 'Amazon India',            category: 'eCommerce' },
    { domain: 'flipkart.com',                 name: 'Flipkart',                category: 'eCommerce' },
    { domain: 'meesho.com',                   name: 'Meesho',                  category: 'eCommerce' },
    { domain: 'myntra.com',                   name: 'Myntra',                  category: 'eCommerce' },
    { domain: 'snapdeal.com',                 name: 'Snapdeal',                category: 'eCommerce' },
    { domain: 'nykaa.com',                    name: 'Nykaa',                   category: 'eCommerce' },
    { domain: 'ajio.com',                     name: 'AJIO',                    category: 'eCommerce' },
    { domain: 'ebay.com',                     name: 'eBay',                    category: 'eCommerce' },
    { domain: 'shopify.com',                  name: 'Shopify',                 category: 'eCommerce' },
    { domain: 'jiomart.com',                  name: 'JioMart',                 category: 'eCommerce' },
    // Telecom
    { domain: 'jio.com',                      name: 'Jio',                     category: 'Telecom' },
    { domain: 'airtel.in',                    name: 'Airtel',                  category: 'Telecom' },
    { domain: 'bsnl.co.in',                   name: 'BSNL',                    category: 'Telecom' },
    { domain: 'myvi.in',                      name: 'Vi (Vodafone Idea)',       category: 'Telecom' },
    // Software / IT
    { domain: 'tcs.com',                      name: 'Tata Consultancy Services', category: 'Software' },
    { domain: 'infosys.com',                  name: 'Infosys',                 category: 'Software' },
    { domain: 'wipro.com',                    name: 'Wipro',                   category: 'Software' },
    { domain: 'hcltech.com',                  name: 'HCL Technologies',        category: 'Software' },
    { domain: 'microsoft.com',                name: 'Microsoft',               category: 'Software' },
    { domain: 'google.com',                   name: 'Google',                  category: 'Software' },
    { domain: 'zoho.com',                     name: 'Zoho',                    category: 'Software' },
    // Travel
    { domain: 'makemytrip.com',               name: 'MakeMyTrip',              category: 'Travel' },
    { domain: 'goibibo.com',                  name: 'Goibibo',                 category: 'Travel' },
    { domain: 'yatra.com',                    name: 'Yatra',                   category: 'Travel' },
    { domain: 'booking.com',                  name: 'Booking.com',             category: 'Travel' },
    { domain: 'airbnb.com',                   name: 'Airbnb',                  category: 'Travel' },
    { domain: 'goindigo.in',                  name: 'IndiGo',                  category: 'Travel' },
    { domain: 'airindia.in',                  name: 'Air India',               category: 'Travel' },
    // Food
    { domain: 'zomato.com',                   name: 'Zomato',                  category: 'Food' },
    { domain: 'swiggy.com',                   name: 'Swiggy',                  category: 'Food' },
    { domain: 'dominos.co.in',                name: "Domino's India",           category: 'Food' },
    // Insurance
    { domain: 'licindia.in',                  name: 'LIC of India',            category: 'Insurance' },
    { domain: 'starhealth.in',                name: 'Star Health Insurance',   category: 'Insurance' },
    { domain: 'hdfclife.com',                 name: 'HDFC Life',               category: 'Insurance' },
    { domain: 'bajajallianz.com',             name: 'Bajaj Allianz',           category: 'Insurance' },
    // Electronics
    { domain: 'samsung.com',                  name: 'Samsung',                 category: 'Electronics' },
    { domain: 'apple.com',                    name: 'Apple',                   category: 'Electronics' },
    { domain: 'oneplus.in',                   name: 'OnePlus India',           category: 'Electronics' },
    { domain: 'mi.com',                       name: 'Xiaomi',                  category: 'Electronics' },
    // Education
    { domain: 'byjus.com',                    name: "BYJU'S",                  category: 'Education' },
    { domain: 'unacademy.com',                name: 'Unacademy',               category: 'Education' },
    { domain: 'vedantu.com',                  name: 'Vedantu',                 category: 'Education' },
    { domain: 'coursera.org',                 name: 'Coursera',                category: 'Education' },
    // Real Estate
    { domain: 'magicbricks.com',              name: 'MagicBricks',             category: 'Real Estate' },
    { domain: '99acres.com',                  name: '99acres',                 category: 'Real Estate' },
    { domain: 'nobroker.in',                  name: 'NoBroker',                category: 'Real Estate' },
    // Healthcare
    { domain: 'apollohospitals.com',          name: 'Apollo Hospitals',        category: 'Healthcare' },
    { domain: 'fortishealthcare.com',         name: 'Fortis Healthcare',       category: 'Healthcare' },
    { domain: 'practo.com',                   name: 'Practo',                  category: 'Healthcare' },
    { domain: 'pharmeasy.in',                 name: 'PharmEasy',               category: 'Healthcare' },
];

// ==================== HELPERS ====================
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

// ==================== SCRAPE ONE COMPANY ====================
async function scrapeCompany(browser, target) {
    const url = `https://www.trustpilot.com/review/${target.domain}`;
    console.log(`\n🔍 Scraping: ${target.name} → ${url}`);
    const page = await newPage(browser);

    try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await sleep(2500);

        // Scroll to load lazy content
        await page.evaluate(() => window.scrollBy(0, 600));
        await sleep(1500);

        const data = await page.evaluate(() => {
            // ---- Company Name ----
            const nameEl =
                document.querySelector('h1[class*="title"] span') ||
                document.querySelector('h1 span') ||
                document.querySelector('h1');
            const companyName = nameEl ? nameEl.innerText.trim() : null;

            // ---- Rating ----
            // Trustpilot shows rating as "4.3" in a <p> with data-rating-typography
            const ratingEl =
                document.querySelector('[data-rating-typography]') ||
                document.querySelector('p[class*="ratingValue"]') ||
                document.querySelector('[class*="ratingValue"]') ||
                document.querySelector('span[class*="ratingValue"]');
            let rating = ratingEl ? ratingEl.innerText.trim().replace(/[^\d.]/g, '') : null;

            // Fallback: look for TrustScore text
            if (!rating) {
                const allP = Array.from(document.querySelectorAll('p, span'));
                for (const el of allP) {
                    const txt = el.innerText.trim();
                    if (/^[1-5](\.[0-9])?$/.test(txt)) { rating = txt; break; }
                }
            }

            // ---- Total Reviews ----
            const reviewCountEl =
                document.querySelector('[data-reviews-count-typography]') ||
                document.querySelector('p[class*="reviewsCount"]') ||
                document.querySelector('[class*="reviewsCount"]');
            let totalReviews = reviewCountEl ? reviewCountEl.innerText.replace(/[^0-9,KkMm]/g, '').trim() : null;

            // Fallback: find text matching "X,XXX reviews" or "X total"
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

            // ---- Description / About ----
            const descEl =
                document.querySelector('[class*="businessDescription"]') ||
                document.querySelector('[class*="about"] p') ||
                document.querySelector('section[class*="about"] p');
            const description = descEl ? descEl.innerText.trim().slice(0, 300) : '';

            return { companyName, rating, totalReviews, description };
        });

        const maxPages = 5;
        const allScrapedReviews = [];

        // Helper function to extract reviews on a page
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

                        // Extract star rating from alt text like "Rated 4 out of 5 stars"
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

        // Scrape page 1
        const p1Reviews = await extractReviewsFromPage(page);
        allScrapedReviews.push(...p1Reviews);

        // Scrape page 2 to maxPages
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

// ==================== MAIN ====================
(async () => {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect('mongodb://127.0.0.1:27017/reviewhub');
    console.log('✅ MongoDB connected!\n');

    // Clear old scraped data
    await Company.deleteMany({});
    await Review.deleteMany({});
    console.log('🗑️  Old data cleared. Starting fresh live scrape...\n');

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
            // Save company to DB
            try {
                const exists = await Company.findOne({ domain: target.domain });
                if (exists) {
                    await Company.updateOne({ domain: target.domain }, result.companyData);
                    console.log(`   🔄 Updated in DB`);
                } else {
                    await new Company(result.companyData).save();
                    console.log(`   💾 Saved to DB`);
                }
                allCompanies.push(result.companyData);
                successCount++;
            } catch (e) {
                console.error(`   ❌ DB save error: ${e.message}`);
            }

            // Save reviews to DB
            for (const rev of result.reviews) {
                try {
                    await new Review(rev).save();
                    allReviews.push(rev);
                } catch (e) {}
            }
        } else {
            failCount++;
        }

        // Polite delay between requests: 3-5 seconds
        const delay = 3000 + Math.floor(Math.random() * 2000);
        console.log(`   ⏳ Waiting ${(delay / 1000).toFixed(1)}s before next...`);
        await sleep(delay);
    }

    await browser.close();

    // ==================== SAVE BACKUP ====================
    const backupDir = './data-backups';
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = `${backupDir}\\live_backup_${timestamp}.json`;

    fs.writeFileSync(backupPath, JSON.stringify({
        scrapedAt: new Date().toISOString(),
        totalCompanies: allCompanies.length,
        totalReviews: allReviews.length,
        companies: allCompanies,
        reviews: allReviews,
    }, null, 2));

    console.log('\n' + '='.repeat(50));
    console.log('🎉 LIVE SCRAPE COMPLETE!');
    console.log(`   ✅ Success : ${successCount} companies`);
    console.log(`   ❌ Failed  : ${failCount} companies`);
    console.log(`   💬 Reviews : ${allReviews.length}`);
    console.log(`   💾 Backup  : ${backupPath}`);
    console.log('='.repeat(50));

    mongoose.connection.close();
})();
