const puppeteer = require('puppeteer-extra');
const fs = require('fs');
const path = require('path');
const DATA_DIR = './data';
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const mongoose = require('mongoose');

// ==================== SCHEMAS ====================
const companySchema = new mongoose.Schema({
    companyName: String, domain: String, rating: String, totalReviews: String,
    category: String, logoText: String, description: String,
    trustpilotUrl: String, sitejabberUrl: String,
    sitejabberRating: String, sitejabberTotalReviews: String,
    scrapedAt: { type: Date, default: Date.now }
});
const reviewSchema = new mongoose.Schema({
    company: String, rating: Number, title: String, body: String,
    name: { type: String, default: 'Anonymous' }, email: String,
    source: { type: String, default: 'Trustpilot' },
    createdAt: { type: Date, default: Date.now }
});
const Company = mongoose.model('Company', companySchema);
const Review = mongoose.model('Review', reviewSchema);

// ==================== ALL CATEGORIES & COMPANIES ====================
const TARGET_COMPANIES = [
    // ===== Banking (already scraped, skip) =====

    // ===== eCommerce =====
    { domain: 'amazon.in',         name: 'Amazon India',        category: 'eCommerce' },
    { domain: 'flipkart.com',      name: 'Flipkart',            category: 'eCommerce' },
    { domain: 'meesho.com',        name: 'Meesho',              category: 'eCommerce' },
    { domain: 'myntra.com',        name: 'Myntra',              category: 'eCommerce' },
    { domain: 'snapdeal.com',      name: 'Snapdeal',            category: 'eCommerce' },
    { domain: 'nykaa.com',         name: 'Nykaa',               category: 'eCommerce' },
    { domain: 'ajio.com',          name: 'AJIO',                category: 'eCommerce' },
    { domain: 'ebay.com',          name: 'eBay',                category: 'eCommerce' },
    { domain: 'shopify.com',       name: 'Shopify',             category: 'eCommerce' },
    { domain: 'jiomart.com',       name: 'JioMart',             category: 'eCommerce' },

    // ===== Travel =====
    { domain: 'makemytrip.com',    name: 'MakeMyTrip',          category: 'Travel' },
    { domain: 'goibibo.com',       name: 'Goibibo',             category: 'Travel' },
    { domain: 'yatra.com',         name: 'Yatra',               category: 'Travel' },
    { domain: 'booking.com',       name: 'Booking.com',         category: 'Travel' },
    { domain: 'airbnb.com',        name: 'Airbnb',              category: 'Travel' },
    { domain: 'goindigo.in',       name: 'IndiGo',              category: 'Travel' },
    { domain: 'airindia.in',       name: 'Air India',           category: 'Travel' },
    { domain: 'cleartrip.com',     name: 'Cleartrip',           category: 'Travel' },
    { domain: 'tripadvisor.com',   name: 'TripAdvisor',         category: 'Travel' },
    { domain: 'expedia.com',       name: 'Expedia',             category: 'Travel' },

    // ===== Insurance =====
    { domain: 'licindia.in',       name: 'LIC of India',        category: 'Insurance' },
    { domain: 'starhealth.in',     name: 'Star Health Insurance', category: 'Insurance' },
    { domain: 'hdfclife.com',      name: 'HDFC Life',           category: 'Insurance' },
    { domain: 'bajajallianz.com',  name: 'Bajaj Allianz',       category: 'Insurance' },
    { domain: 'policybazaar.com',  name: 'PolicyBazaar',        category: 'Insurance' },
    { domain: 'acko.com',          name: 'Acko Insurance',      category: 'Insurance' },
    { domain: 'maxlifeinsurance.com', name: 'Max Life Insurance', category: 'Insurance' },
    { domain: 'icicilombard.com',  name: 'ICICI Lombard',       category: 'Insurance' },

    // ===== Car Dealers =====
    { domain: 'carwale.com',       name: 'CarWale',             category: 'Car' },
    { domain: 'cardekho.com',      name: 'CarDekho',            category: 'Car' },
    { domain: 'cars24.com',        name: 'Cars24',              category: 'Car' },
    { domain: 'spinny.com',        name: 'Spinny',              category: 'Car' },
    { domain: 'droom.in',          name: 'Droom',               category: 'Car' },
    { domain: 'olx.in',            name: 'OLX India',           category: 'Car' },
    { domain: 'carvana.com',       name: 'Carvana',             category: 'Car' },
    { domain: 'autotrader.com',    name: 'AutoTrader',          category: 'Car' },
    { domain: 'carfax.com',        name: 'CARFAX',              category: 'Car' },
    { domain: 'truecar.com',       name: 'TrueCar',             category: 'Car' },

    // ===== Furniture =====
    { domain: 'ikea.com',          name: 'IKEA',                category: 'Furniture' },
    { domain: 'pepperfry.com',     name: 'Pepperfry',           category: 'Furniture' },
    { domain: 'urbanladder.com',   name: 'Urban Ladder',        category: 'Furniture' },
    { domain: 'godrejinterio.com', name: 'Godrej Interio',      category: 'Furniture' },
    { domain: 'wakefit.co',        name: 'Wakefit',             category: 'Furniture' },
    { domain: 'hometown.in',       name: 'HomeTown',            category: 'Furniture' },
    { domain: 'woodenstreet.com',  name: 'WoodenStreet',        category: 'Furniture' },
    { domain: 'wayfair.com',       name: 'Wayfair',             category: 'Furniture' },
    { domain: 'ashleyfurniture.com', name: 'Ashley Furniture',  category: 'Furniture' },
    { domain: 'overstock.com',     name: 'Overstock',           category: 'Furniture' },

    // ===== Jewelry =====
    { domain: 'tanishq.co.in',     name: 'Tanishq',             category: 'Jewelry' },
    { domain: 'bluestone.com',     name: 'BlueStone',           category: 'Jewelry' },
    { domain: 'caratlane.com',     name: 'CaratLane',           category: 'Jewelry' },
    { domain: 'kalyan jewellers.com', name: 'Kalyan Jewellers', category: 'Jewelry' },
    { domain: 'pngjewellers.com',  name: 'PNG Jewellers',       category: 'Jewelry' },
    { domain: 'candere.com',       name: 'Candere',             category: 'Jewelry' },
    { domain: 'tiffany.com',       name: 'Tiffany & Co',        category: 'Jewelry' },
    { domain: 'pandora.net',       name: 'Pandora',             category: 'Jewelry' },
    { domain: 'swarovski.com',     name: 'Swarovski',           category: 'Jewelry' },

    // ===== Telecom =====
    { domain: 'jio.com',           name: 'Jio',                 category: 'Telecom' },
    { domain: 'airtel.in',         name: 'Airtel',              category: 'Telecom' },
    { domain: 'bsnl.co.in',        name: 'BSNL',                category: 'Telecom' },
    { domain: 'myvi.in',           name: 'Vi (Vodafone Idea)',   category: 'Telecom' },
    { domain: 'actcorp.in',        name: 'ACT Fibernet',        category: 'Telecom' },

    // ===== Software =====
    { domain: 'tcs.com',           name: 'Tata Consultancy Services', category: 'Software' },
    { domain: 'infosys.com',       name: 'Infosys',             category: 'Software' },
    { domain: 'wipro.com',         name: 'Wipro',               category: 'Software' },
    { domain: 'hcltech.com',       name: 'HCL Technologies',    category: 'Software' },
    { domain: 'microsoft.com',     name: 'Microsoft',           category: 'Software' },
    { domain: 'google.com',        name: 'Google',              category: 'Software' },
    { domain: 'zoho.com',          name: 'Zoho',                category: 'Software' },

    // ===== Food =====
    { domain: 'zomato.com',        name: 'Zomato',              category: 'Food' },
    { domain: 'swiggy.com',        name: 'Swiggy',              category: 'Food' },
    { domain: 'dominos.co.in',     name: "Domino's India",      category: 'Food' },
    { domain: 'blinkit.com',       name: 'Blinkit',             category: 'Food' },
    { domain: 'bigbasket.com',     name: 'BigBasket',           category: 'Food' },

    // ===== Electronics =====
    { domain: 'samsung.com',       name: 'Samsung',             category: 'Electronics' },
    { domain: 'apple.com',         name: 'Apple',               category: 'Electronics' },
    { domain: 'oneplus.in',        name: 'OnePlus India',       category: 'Electronics' },
    { domain: 'mi.com',            name: 'Xiaomi',              category: 'Electronics' },
    { domain: 'croma.com',         name: 'Croma',               category: 'Electronics' },
    { domain: 'reliancedigital.in', name: 'Reliance Digital',   category: 'Electronics' },

    // ===== Education =====
    { domain: 'byjus.com',         name: "BYJU'S",              category: 'Education' },
    { domain: 'unacademy.com',     name: 'Unacademy',           category: 'Education' },
    { domain: 'vedantu.com',       name: 'Vedantu',             category: 'Education' },
    { domain: 'coursera.org',      name: 'Coursera',            category: 'Education' },
    { domain: 'udemy.com',         name: 'Udemy',               category: 'Education' },

    // ===== Real Estate =====
    { domain: 'magicbricks.com',   name: 'MagicBricks',         category: 'Real Estate' },
    { domain: '99acres.com',       name: '99acres',             category: 'Real Estate' },
    { domain: 'nobroker.in',       name: 'NoBroker',            category: 'Real Estate' },
    { domain: 'housing.com',       name: 'Housing.com',         category: 'Real Estate' },

    // ===== Healthcare =====
    { domain: 'apollohospitals.com', name: 'Apollo Hospitals',  category: 'Healthcare' },
    { domain: 'fortishealthcare.com', name: 'Fortis Healthcare', category: 'Healthcare' },
    { domain: 'practo.com',        name: 'Practo',              category: 'Healthcare' },
    { domain: 'pharmeasy.in',      name: 'PharmEasy',           category: 'Healthcare' },
    { domain: 'netmeds.com',       name: 'Netmeds',             category: 'Healthcare' },

    // ===== Beauty =====
    { domain: 'purplle.com',       name: 'Purplle',             category: 'Beauty' },
    { domain: 'mamaearth.in',      name: 'Mamaearth',           category: 'Beauty' },
    { domain: 'myglamm.com',       name: 'MyGlamm',             category: 'Beauty' },
    { domain: 'sephora.com',       name: 'Sephora',             category: 'Beauty' },
    { domain: 'lorealparis.co.in', name: "L'Oreal Paris",       category: 'Beauty' },

    // ===== Fitness =====
    { domain: 'cultfit.com',       name: 'Cult.fit',            category: 'Fitness' },
    { domain: 'healthifyme.com',   name: 'HealthifyMe',         category: 'Fitness' },
    { domain: 'muscleblaze.com',   name: 'MuscleBlaze',         category: 'Fitness' },
    { domain: 'myprotein.co.in',   name: 'Myprotein',           category: 'Fitness' },

    // ===== Gaming =====
    { domain: 'steam.com',         name: 'Steam',               category: 'Gaming' },
    { domain: 'epicgames.com',     name: 'Epic Games',          category: 'Gaming' },
    { domain: 'dream11.com',       name: 'Dream11',             category: 'Gaming' },
    { domain: 'mpl.live',          name: 'MPL',                 category: 'Gaming' },

    // ===== Crypto =====
    { domain: 'wazirx.com',        name: 'WazirX',              category: 'Crypto' },
    { domain: 'coindcx.com',       name: 'CoinDCX',             category: 'Crypto' },
    { domain: 'binance.com',       name: 'Binance',             category: 'Crypto' },
    { domain: 'coinbase.com',      name: 'Coinbase',            category: 'Crypto' },

    // ===== Legal =====
    { domain: 'vakilsearch.com',   name: 'VakilSearch',         category: 'Legal' },
    { domain: 'legalzoom.com',     name: 'LegalZoom',           category: 'Legal' },
    { domain: 'indiafilings.com',  name: 'IndiaFilings',        category: 'Legal' },
    { domain: 'cleartax.in',       name: 'ClearTax',            category: 'Legal' },

    // ===== Sports =====
    { domain: 'decathlon.in',      name: 'Decathlon India',     category: 'Sports' },
    { domain: 'nike.com',          name: 'Nike',                category: 'Sports' },
    { domain: 'adidas.co.in',      name: 'Adidas India',        category: 'Sports' },
    { domain: 'puma.com',          name: 'Puma',                category: 'Sports' },

    // ===== Clothing =====
    { domain: 'zara.com',          name: 'Zara',                category: 'Clothing' },
    { domain: 'hm.com',            name: 'H&M',                 category: 'Clothing' },
    { domain: 'bewakoof.com',      name: 'Bewakoof',            category: 'Clothing' },
    { domain: 'limeroad.com',      name: 'LimeRoad',            category: 'Clothing' },
    { domain: 'shein.com',         name: 'SHEIN',               category: 'Clothing' },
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

// ==================== TRUSTPILOT SCRAPER ====================
async function scrapeTrustpilot(browser, target) {
    const url = `https://www.trustpilot.com/review/${target.domain}`;
    console.log(`   🟢 Trustpilot: ${url}`);
    const page = await newPage(browser);
    try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await sleep(2500);
        await page.evaluate(() => window.scrollBy(0, 600));
        await sleep(1500);

        const data = await page.evaluate(() => {
            const nameEl = document.querySelector('h1[class*="title"] span') || document.querySelector('h1 span') || document.querySelector('h1');
            const companyName = nameEl ? nameEl.innerText.trim() : null;

            const ratingEl = document.querySelector('[data-rating-typography]') || document.querySelector('p[class*="ratingValue"]') || document.querySelector('[class*="ratingValue"]');
            let rating = ratingEl ? ratingEl.innerText.trim().replace(/[^\d.]/g, '') : null;
            if (!rating) {
                const allP = Array.from(document.querySelectorAll('p, span'));
                for (const el of allP) { const txt = el.innerText.trim(); if (/^[1-5](\.[0-9])?$/.test(txt)) { rating = txt; break; } }
            }

            const reviewCountEl = document.querySelector('[data-reviews-count-typography]') || document.querySelector('[class*="reviewsCount"]');
            let totalReviews = reviewCountEl ? reviewCountEl.innerText.replace(/[^0-9,KkMm]/g, '').trim() : null;
            if (!totalReviews) {
                const allEls = Array.from(document.querySelectorAll('span, p, div'));
                for (const el of allEls) { const txt = el.innerText.trim(); if (/^[\d,.]+(K|M)?\s*(reviews|total)/i.test(txt)) { totalReviews = txt.replace(/[^0-9,KkMm.]/g, '').trim(); break; } }
            }

            return { companyName, rating, totalReviews };
        });

        // Extract reviews from first page
        const reviews = await page.evaluate(() => {
            const cards = Array.from(document.querySelectorAll('article')).filter(a => a.className.includes('styles_reviewCard'));
            return cards.map(card => {
                try {
                    const titleEl = card.querySelector('h2');
                    const bodyEl = card.querySelector('p');
                    const nameEl = card.querySelector('[class*="consumerName"]') || card.querySelector('[class*="name"]');
                    const ratingEl = card.querySelector('img[alt*="Rated"]');
                    const title = titleEl ? titleEl.innerText.trim() : '';
                    const body = bodyEl ? bodyEl.innerText.trim() : '';
                    const name = nameEl ? nameEl.innerText.trim() : 'Anonymous';
                    let rating = 4;
                    const alt = ratingEl ? (ratingEl.getAttribute('alt') || '') : '';
                    const m = alt.match(/Rated\s+(\d)/i);
                    if (m) rating = parseInt(m[1]);
                    if (body && body.length > 5) return { title: title || 'Review', body: body.slice(0, 500), name: name.slice(0, 60), rating };
                } catch (e) {}
                return null;
            }).filter(Boolean);
        });

        await page.close();
        return { companyName: data.companyName, rating: data.rating, totalReviews: data.totalReviews, reviews, url };

    } catch (err) {
        console.log(`      ❌ Trustpilot failed: ${err.message}`);
        await page.close().catch(() => {});
        return null;
    }
}

// ==================== SITEJABBER SCRAPER ====================
async function scrapeSitejabber(browser, target) {
    const url = `https://www.smartcustomer.com/reviews/${target.domain}`;
    console.log(`   🔵 Sitejabber: ${url}`);
    const page = await newPage(browser);
    try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await sleep(2500);

        const data = await page.evaluate(() => {
            const h1 = document.querySelector('h1')?.innerText?.trim() || '';
            const parts = h1.split('\n');
            const companyName = parts[0]?.trim() || null;
            let totalReviews = '0';
            const m = h1.match(/Reviews\s*([\d,]+)/i);
            if (m) totalReviews = m[1].replace(/,/g, '');
            const ratingEl = document.querySelector('span.inline.translate-y-px.text-base');
            const rating = ratingEl ? ratingEl.innerText.trim() : '0';
            return { companyName, rating, totalReviews };
        });

        const reviews = await page.evaluate(() => {
            return Array.from(document.querySelectorAll('.review-item')).map(card => {
                try {
                    const name = card.querySelector('.font-semibold')?.innerText?.trim() || 'Anonymous';
                    const title = card.querySelector('a.title')?.innerText?.trim() || 'Review';
                    const body = card.querySelector('p.break-words')?.innerText?.trim() || '';
                    const rating = card.querySelectorAll('path[fill="#ffbe0b"]').length || 4;
                    if (body && body.length > 5) return { name, title, body, rating };
                } catch (e) {}
                return null;
            }).filter(Boolean);
        });

        await page.close();
        return { companyName: data.companyName, rating: data.rating, totalReviews: data.totalReviews, reviews, url };

    } catch (err) {
        console.log(`      ❌ Sitejabber failed: ${err.message}`);
        await page.close().catch(() => {});
        return null;
    }
}

// ==================== MAIN ====================
(async () => {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect('mongodb://127.0.0.1:27017/reviewhub');
    console.log('✅ MongoDB connected!\n');

    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled', '--disable-infobars']
    });

    let successCount = 0, failCount = 0, totalReviewsSaved = 0;

    for (let i = 0; i < TARGET_COMPANIES.length; i++) {
        const target = TARGET_COMPANIES[i];
        console.log(`\n[${i + 1}/${TARGET_COMPANIES.length}] 📦 ${target.name} (${target.category})`);

        // Try Trustpilot first
        const tp = await scrapeTrustpilot(browser, target);
        // Then try Sitejabber
        const sj = await scrapeSitejabber(browser, target);

        const finalName = tp?.companyName || sj?.companyName || target.name;
        const hasSomeData = tp || sj;

        if (hasSomeData) {
            try {
                const exists = await Company.findOne({ domain: target.domain });
                const companyDoc = {
                    companyName: finalName,
                    domain: target.domain,
                    rating: tp?.rating || '0',
                    totalReviews: tp?.totalReviews || '0',
                    category: target.category,
                    logoText: finalName.slice(0, 2).toUpperCase(),
                    trustpilotUrl: tp ? tp.url : undefined,
                    sitejabberUrl: sj ? sj.url : undefined,
                    sitejabberRating: sj?.rating || '0',
                    sitejabberTotalReviews: sj?.totalReviews || '0',
                    scrapedAt: new Date()
                };

                if (exists) {
                    await Company.updateOne({ domain: target.domain }, { $set: companyDoc });
                    console.log(`   🔄 Updated in DB`);
                } else {
                    await new Company(companyDoc).save();
                    console.log(`   💾 Saved to DB`);
                }
                successCount++;

                // ---- Write company data to D: drive as JSON ----
                try {
                  const jsonData = {
                    company: companyDoc,
                    trustpilotReviews: tp && tp.reviews ? tp.reviews : [],
                    sitejabberReviews: sj && sj.reviews ? sj.reviews : []
                  };
                  const safeName = finalName.replace(/[\\/:*?\"<>|]/g, '_');
                  const filePath = path.join(DATA_DIR, `${safeName}.json`);
                  fs.writeFileSync(filePath, JSON.stringify(jsonData, null, 2), 'utf8');
                  console.log(`   📁 JSON saved to D drive: ${filePath}`);
                } catch (e) {
                  console.error('   ❌ Failed to write JSON to D drive:', e.message);
                }
            } catch (e) {
                console.error(`   ❌ DB error: ${e.message}`);
            }

            // Save Trustpilot reviews
            if (tp && tp.reviews.length > 0) {
                await Review.deleteMany({ company: finalName, source: 'Trustpilot' });
                for (const r of tp.reviews) {
                    try { await new Review({ company: finalName, rating: r.rating, title: r.title, body: r.body, name: r.name, source: 'Trustpilot' }).save(); totalReviewsSaved++; } catch (e) {}
                }
                console.log(`   📝 ${tp.reviews.length} Trustpilot reviews saved`);
            }

            // Save Sitejabber reviews
            if (sj && sj.reviews.length > 0) {
                await Review.deleteMany({ company: finalName, source: 'Sitejabber' });
                for (const r of sj.reviews) {
                    try { await new Review({ company: finalName, rating: r.rating, title: r.title, body: r.body, name: r.name, source: 'Sitejabber' }).save(); totalReviewsSaved++; } catch (e) {}
                }
                console.log(`   📝 ${sj.reviews.length} Sitejabber reviews saved`);
            }
        } else {
            failCount++;
            console.log(`   ⚠️ No data from either source`);
        }

        // Polite delay 3-5s
        const delay = 3000 + Math.floor(Math.random() * 2000);
        console.log(`   ⏳ Waiting ${(delay / 1000).toFixed(1)}s...`);
        await sleep(delay);
    }

    await browser.close();

    console.log('\n' + '='.repeat(60));
    console.log('🎉 ALL-CATEGORIES SCRAPE COMPLETE!');
    console.log(`   ✅ Companies saved : ${successCount}`);
    console.log(`   ❌ Failed          : ${failCount}`);
    console.log(`   💬 Reviews saved   : ${totalReviewsSaved}`);
    console.log('='.repeat(60));
    mongoose.connection.close();
})();
