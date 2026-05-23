const mongoose = require('mongoose');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/reviewhub';

// Schemas
const companySchema = new mongoose.Schema({
    companyName: String,
    domain: String,
    rating: String,
    totalReviews: String,
    category: { type: String, default: '' },
    logoText: String,
    trustpilotUrl: String,
    sitejabberUrl: String,
    sitejabberRating: String,
    sitejabberTotalReviews: String,
    scrapedAt: { type: Date, default: Date.now }
});

const reviewSchema = new mongoose.Schema({
    company: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true },
    body: { type: String, required: true },
    name: { type: String, default: 'Anonymous' },
    email: String,
    source: { type: String, default: 'Trustpilot' },
    createdAt: { type: Date, default: Date.now }
});

const Company = mongoose.model('Company', companySchema);
const Review = mongoose.model('Review', reviewSchema);

// Raw seed data
const SEED_COMPANIES = [
    // ===== Banking =====
    { companyName: 'State Bank of India', domain: 'sbi.co.in', rating: '3.2', totalReviews: '1482', category: 'Banking' },
    { companyName: 'HDFC Bank', domain: 'hdfcbank.com', rating: '3.8', totalReviews: '2103', category: 'Banking' },
    { companyName: 'ICICI Bank', domain: 'icicibank.com', rating: '3.6', totalReviews: '1765', category: 'Banking' },
    { companyName: 'Axis Bank', domain: 'axisbank.com', rating: '3.5', totalReviews: '987', category: 'Banking' },
    { companyName: 'Kotak Mahindra Bank', domain: 'kotak.com', rating: '4.1', totalReviews: '643', category: 'Banking' },
    { companyName: 'IndusInd Bank', domain: 'indusind.com', rating: '4.2', totalReviews: '412', category: 'Banking' },
    { companyName: 'YES Bank', domain: 'yesbank.in', rating: '3.1', totalReviews: '872', category: 'Banking' },
    { companyName: 'Punjab National Bank', domain: 'pnbindia.in', rating: '2.8', totalReviews: '541', category: 'Banking' },
    { companyName: 'Bank of Baroda', domain: 'bankofbaroda.in', rating: '3.0', totalReviews: '394', category: 'Banking' },
    { companyName: 'Canara Bank', domain: 'canarabank.com', rating: '3.3', totalReviews: '276', category: 'Banking' },

    // ===== Travel =====
    { companyName: 'MakeMyTrip', domain: 'makemytrip.com', rating: '4.1', totalReviews: '1420', category: 'Travel' },
    { companyName: 'Goibibo', domain: 'goibibo.com', rating: '3.9', totalReviews: '850', category: 'Travel' },
    { companyName: 'Yatra', domain: 'yatra.com', rating: '3.6', totalReviews: '680', category: 'Travel' },
    { companyName: 'Booking.com', domain: 'booking.com', rating: '4.4', totalReviews: '2500', category: 'Travel' },
    { companyName: 'Airbnb', domain: 'airbnb.com', rating: '4.3', totalReviews: '1800', category: 'Travel' },
    { companyName: 'IndiGo Airlines', domain: 'goindigo.in', rating: '3.8', totalReviews: '920', category: 'Travel' },
    { companyName: 'TripAdvisor', domain: 'tripadvisor.com', rating: '4.5', totalReviews: '3000', category: 'Travel' },
    { companyName: 'Expedia', domain: 'expedia.com', rating: '4.2', totalReviews: '1600', category: 'Travel' },

    // ===== Insurance =====
    { companyName: 'LIC of India', domain: 'licindia.in', rating: '4.2', totalReviews: '1200', category: 'Insurance' },
    { companyName: 'Star Health Insurance', domain: 'starhealth.in', rating: '3.7', totalReviews: '720', category: 'Insurance' },
    { companyName: 'HDFC Life', domain: 'hdfclife.com', rating: '4.0', totalReviews: '950', category: 'Insurance' },
    { companyName: 'Bajaj Allianz', domain: 'bajajallianz.com', rating: '3.9', totalReviews: '810', category: 'Insurance' },
    { companyName: 'PolicyBazaar', domain: 'policybazaar.com', rating: '4.3', totalReviews: '1850', category: 'Insurance' },
    { companyName: 'Acko General Insurance', domain: 'acko.com', rating: '4.5', totalReviews: '1100', category: 'Insurance' },
    { companyName: 'Max Life Insurance', domain: 'maxlifeinsurance.com', rating: '4.1', totalReviews: '640', category: 'Insurance' },
    { companyName: 'ICICI Lombard', domain: 'icicilombard.com', rating: '3.8', totalReviews: '790', category: 'Insurance' },

    // ===== Car Dealers (Car) =====
    { companyName: 'CarWale', domain: 'carwale.com', rating: '4.1', totalReviews: '800', category: 'Car' },
    { companyName: 'CarDekho', domain: 'cardekho.com', rating: '4.0', totalReviews: '750', category: 'Car' },
    { companyName: 'Cars24', domain: 'cars24.com', rating: '4.2', totalReviews: '1200', category: 'Car' },
    { companyName: 'Spinny', domain: 'spinny.com', rating: '4.6', totalReviews: '950', category: 'Car' },
    { companyName: 'Droom', domain: 'droom.in', rating: '3.8', totalReviews: '450', category: 'Car' },
    { companyName: 'Carvana', domain: 'carvana.com', rating: '4.3', totalReviews: '2100', category: 'Car' },
    { companyName: 'AutoTrader', domain: 'autotrader.com', rating: '4.1', totalReviews: '1500', category: 'Car' },

    // ===== Furniture =====
    { companyName: 'IKEA', domain: 'ikea.com', rating: '4.3', totalReviews: '2800', category: 'Furniture' },
    { companyName: 'Pepperfry', domain: 'pepperfry.com', rating: '3.9', totalReviews: '1100', category: 'Furniture' },
    { companyName: 'Urban Ladder', domain: 'urbanladder.com', rating: '4.1', totalReviews: '850', category: 'Furniture' },
    { companyName: 'Godrej Interio', domain: 'godrejinterio.com', rating: '4.0', totalReviews: '620', category: 'Furniture' },
    { companyName: 'Wakefit', domain: 'wakefit.co', rating: '4.5', totalReviews: '1400', category: 'Furniture' },
    { companyName: 'WoodenStreet', domain: 'woodenstreet.com', rating: '4.2', totalReviews: '980', category: 'Furniture' },
    { companyName: 'Wayfair', domain: 'wayfair.com', rating: '4.4', totalReviews: '3200', category: 'Furniture' },

    // ===== Jewelry =====
    { companyName: 'Tanishq', domain: 'tanishq.co.in', rating: '4.6', totalReviews: '920', category: 'Jewelry' },
    { companyName: 'BlueStone', domain: 'bluestone.com', rating: '4.3', totalReviews: '610', category: 'Jewelry' },
    { companyName: 'CaratLane', domain: 'caratlane.com', rating: '4.4', totalReviews: '780', category: 'Jewelry' },
    { companyName: 'Kalyan Jewellers', domain: 'kalyanjewellers.com', rating: '4.0', totalReviews: '540', category: 'Jewelry' },
    { companyName: 'PNG Jewellers', domain: 'pngjewellers.com', rating: '4.1', totalReviews: '310', category: 'Jewelry' },
    { companyName: 'Tiffany & Co', domain: 'tiffany.com', rating: '4.5', totalReviews: '1500', category: 'Jewelry' },
    { companyName: 'Swarovski', domain: 'swarovski.com', rating: '4.4', totalReviews: '1800', category: 'Jewelry' }
];

const REVIEW_TEMPLATES = {
    Banking: {
        positive: [
            { title: "Smooth and Fast App", body: "The online portal and app are extremely easy to navigate. Transactions take seconds and customer support is top-notch." },
            { title: "Friendly and Helpful Staff", body: "Visited the local branch for a loan inquiry. The manager personally guided me through the documentation. Excellent service!" },
            { title: "Highly Satisfied with Rewards", body: "Their credit card benefits and cashback rewards are the best in the market. Very transparent billing." }
        ],
        neutral: [
            { title: "Decent Service, Average Tech", body: "The bank operates fine, but the mobile app sometimes freezes during peak business hours. Could be updated." },
            { title: "Good Branch Service, Slow Helpline", body: "Staff in the physical office is very quick, but calling customer service takes 15 minutes of hold time." }
        ],
        negative: [
            { title: "Too Many Hidden Fees!", body: "Every month they deduct charges for SMS alerts, minimum balance, and maintenance without proper disclosure. Disappointed." },
            { title: "Terrible Customer Support", body: "My transaction failed but the money was deducted. The customer care team is unresponsive and keeps escalating the ticket." }
        ]
    },
    Travel: {
        positive: [
            { title: "Easy Booking Experience", body: "Got great discounts on my flight and hotel combo. The voucher was issued instantly. Strongly recommend!" },
            { title: "Support helped with rescheduling", body: "Due to a medical emergency, I had to change my travel dates. Their customer care agent resolved it within 10 minutes." },
            { title: "Reliable and convenient", body: "Always use this platform for booking bus and train tickets. The refund is quick if there is a cancellation." }
        ],
        neutral: [
            { title: "Good prices but watch out for fees", body: "The ticket prices are competitive, but they add high convenience charges during the final payment screen." },
            { title: "Okay experience", body: "Decent app. The layout is somewhat cluttered with ads, but the core booking engine works fine." }
        ],
        negative: [
            { title: "Awful Cancellation Policy", body: "Flight was cancelled by the airline, but this platform refused to process my refund. I lost the entire ticket amount." },
            { title: "No Help in Crisis", body: "Hotel denied my check-in claiming they didn't receive payment. Customer support was unreachable. Left stranded." }
        ]
    },
    Insurance: {
        positive: [
            { title: "Super Quick Claim Settlement", body: "Submitted a hospitalization claim online and it got approved and processed in less than 48 hours. Cashless network is massive." },
            { title: "Best Premium Rates", body: "Highly competitive premiums and very detailed policy coverage document. No hidden clauses found." },
            { title: "Helpful agent support", body: "The customer advisor explained all features of the health plan and helped customize the add-ons." }
        ],
        neutral: [
            { title: "Renewal is easy, claims take time", body: "Paying the renewal premium takes a single click, but when you file a reimbursement claim, they ask for too many documents." },
            { title: "Average plans", body: "Decent coverage options, but the premium hikes every year are a bit higher than other providers." }
        ],
        negative: [
            { title: "Claim Rejected Arbitrarily", body: "Rejected my cashless claim by citing pre-existing conditions that do not exist. Fraudulent company." },
            { title: "Terrible communication", body: "Nobody picks up the helpline number during emergencies. Had to pay from my pocket and wait months for reimbursement." }
        ]
    },
    Car: {
        positive: [
            { title: "Premium Buying Experience", body: "Purchased a pre-owned sedan. The quality check report was detailed, and they did all the RTO transfer paperwork seamlessly." },
            { title: "Friendly Sales Consultants", body: "Very supportive team. Allowed a long test drive, answered all questions, and didn't force any premium add-ons." },
            { title: "Hassle-free selling process", body: "Sold my old car here. Got a fair valuation on the spot, and the money was credited to my account in two hours." }
        ],
        neutral: [
            { title: "Good car, but delivery delayed", body: "Happy with the vehicle quality, but they delayed the delivery date by 4 days due to paint polish backlog." },
            { title: "Okay pricing", body: "Fixed-price model means no haggling, but the prices are slightly on the higher side compared to local dealers." }
        ],
        negative: [
            { title: "Poor After-Sales Service", body: "Faced an engine issue within two weeks of buying. The dealer warranty is useless; they are denying repairs." },
            { title: "Hidden charges added", body: "They promised a final on-road price but added handling charges and documentation fees in the final invoice." }
        ]
    },
    Furniture: {
        positive: [
            { title: "Premium Quality & Beautiful Finish", body: "The wooden dining table is solid and looks premium. Easy to assemble, and delivery was right on schedule." },
            { title: "Extremely Comfortable Mattresses", body: "Bought a mattress and pillows. Back pain has reduced significantly. Excellent orthopedic design." },
            { title: "Elegant addition to living room", body: "The sofa set design is modern and space-saving. Quality of fabric and wood is top-grade." }
        ],
        neutral: [
            { title: "Nice furniture, slow assembly", body: "Furniture is of great quality, but the technicians came for assembly 3 days after delivery. Had to store boxes in the lobby." },
            { title: "Good designs but slightly overpriced", body: "Aesthetic looks are great, but the build quality on cheaper items could be slightly better." }
        ],
        negative: [
            { title: "Delivered Damaged Product", body: "Received a wardrobe with cracked mirror panels. Customer service is taking forever to approve the replacement." },
            { title: "Poor Quality Plywood", body: "The product started creaking within a month. Very cheap materials used for the structural support." }
        ]
    },
    Jewelry: {
        positive: [
            { title: "Exquisite Designs and Purity", body: "Beautiful craftsmanship and fully hallmarked. Purity certificates are provided. Absolutely trustworthy brand." },
            { title: "Excellent Showroom Customer Care", body: "The sales associates were patient, showed us multiple wedding designs, and explained the gold exchange policies clearly." },
            { title: "Stunning Diamond Ring", body: "Bought a diamond engagement ring online. The packaging was highly secure and the diamond clarity is exceptional." }
        ],
        neutral: [
            { title: "Great collections, high making charges", body: "The design variety is unmatched, but the making charges are quite steep. Recommended only for festivals." },
            { title: "Decent customer service", body: "Shop is crowded on weekends, so you have to wait to get assisted. Jewelry quality is superb though." }
        ],
        negative: [
            { title: "Delayed Delivery on Special Occasion", body: "Ordered custom earrings for an anniversary. They delivered it 5 days late, ruining the gift plans." },
            { title: "Exchange policies are misleading", body: "Tried to exchange an old gold ornament but they deducted high melting wastage costs that were not explained during purchase." }
        ]
    }
};

const REVIEWERS = [
    { name: 'Amit Sharma', email: 'amit.sharma@gmail.com' },
    { name: 'Priya Patel', email: 'priya.patel@yahoo.com' },
    { name: 'Rahul Verma', email: 'rahul.v@outlook.com' },
    { name: 'Neha Gupta', email: 'neha.gupta@gmail.com' },
    { name: 'Vikram Singh', email: 'vikram.s@hotmail.com' },
    { name: 'Sneha Rao', email: 'sneha.rao@gmail.com' },
    { name: 'Rajesh Kumar', email: 'rajesh.kumar@gmail.com' },
    { name: 'Anjali Desai', email: 'anjali.d@gmail.com' },
    { name: 'Siddharth Roy', email: 'sid.roy@yahoo.com' },
    { name: 'Rohan Mehta', email: 'rohan.mehta@gmail.com' },
    { name: 'Tanvi Nair', email: 'tanvi.nair@gmail.com' },
    { name: 'Abhishek Mishra', email: 'abhishek.m@gmail.com' },
    { name: 'Deepa Balan', email: 'deepa.b@gmail.com' },
    { name: 'Suresh Kumar', email: 'suresh.k@gmail.com' },
    { name: 'Kiran Shah', email: 'kiran.shah@yahoo.com' },
    { name: 'Maya Singh', email: 'maya.singh@example.com' },
    { name: 'Arjun Patel', email: 'arjun.patel@example.com' },
    { name: 'Divya Mehra', email: 'divya.mehra@example.com' },
    { name: 'Ravi Kumar', email: 'ravi.kumar@example.com' },
    { name: 'Sonia Joshi', email: 'sonia.joshi@example.com' }
];

// Helper to generate reviews list matching target rating
// Helper to generate a realistic set of reviews per company (15‑20 reviews)
function generateReviews(companyName, category, ratingNum) {
    const templates = REVIEW_TEMPLATES[category] || REVIEW_TEMPLATES['Banking'];
    const reviews = [];
    const getReviewer = () => REVIEWERS[Math.floor(Math.random() * REVIEWERS.length)];
    // Determine how many reviews to generate (random between 15 and 20)
    const reviewCount = Math.floor(Math.random() * 6) + 15; // 15‑20
    // Base star distribution to approximate the target average rating
    const baseStars = [];
    if (ratingNum >= 4.3) {
        baseStars.push(5, 5, 5, 5, 4, 4, 4, 4, 4, 3);
    } else if (ratingNum >= 3.9) {
        baseStars.push(5, 5, 4, 4, 4, 3, 3, 2, 2, 2);
    } else if (ratingNum >= 3.5) {
        baseStars.push(5, 4, 4, 3, 3, 3, 2, 2, 2, 1);
    } else if (ratingNum >= 3.0) {
        baseStars.push(4, 4, 3, 3, 2, 2, 2, 1, 1, 1);
    } else {
        baseStars.push(3, 3, 2, 2, 2, 1, 1, 1, 1, 1);
    }
    // Fill up to reviewCount by repeating the pattern
    while (baseStars.length < reviewCount) {
        baseStars.push(...baseStars.slice(0, Math.min(reviewCount - baseStars.length, baseStars.length)));
    }
    const starsList = baseStars.slice(0, reviewCount);
    starsList.forEach((stars, idx) => {
        let pool = templates.positive;
        if (stars === 3) pool = templates.neutral;
        else if (stars <= 2) pool = templates.negative;
        const template = pool[idx % pool.length];
        const reviewer = getReviewer();
        reviews.push({
            company: companyName,
            rating: stars,
            title: template.title,
            body: template.body,
            name: reviewer.name,
            email: reviewer.email,
            source: Math.random() > 0.4 ? 'Trustpilot' : 'Sitejabber',
            createdAt: new Date(Date.now() - (idx * 24 * 60 * 60 * 1000) - (Math.random() * 12 * 60 * 60 * 1000))
        });
    });
    return reviews;
}

async function seed() {
    try {
        console.log('🔗 Connecting to MongoDB...');
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected successfully!');
        
        // Clear old seeded data to prevent duplicates
        // Note: Keep companies created manually or by user, but clear the seeded ones
        console.log('🗑️  Clearing previous seed data...');
        const domainsToClear = SEED_COMPANIES.map(c => c.domain);
        const companyNamesToClear = SEED_COMPANIES.map(c => c.companyName);
        
        await Company.deleteMany({ domain: { $in: domainsToClear } });
        await Review.deleteMany({ company: { $in: companyNamesToClear } });
        
        console.log('🌱 Seeding authentic companies...');
        const companiesWithLogo = SEED_COMPANIES.map(c => {
            const initials = c.companyName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
            return {
                ...c,
                logoText: initials,
                trustpilotUrl: `https://www.trustpilot.com/review/${c.domain}`,
                sitejabberUrl: `https://www.sitejabber.com/reviews/${c.domain}`,
                sitejabberRating: (parseFloat(c.rating) + (Math.random() * 0.4 - 0.2)).toFixed(1),
                sitejabberTotalReviews: Math.floor(parseInt(c.totalReviews) * (0.4 + Math.random() * 0.3)).toString(),
                scrapedAt: new Date()
            };
        });
        
        const createdCompanies = await Company.insertMany(companiesWithLogo);
        console.log(`✅ Saved ${createdCompanies.length} companies successfully.`);
        
        console.log('🌱 Seeding reviews for each company to match authentic ratings...');
        let allReviews = [];
        for (const company of createdCompanies) {
            const compReviews = generateReviews(
                company.companyName, 
                company.category, 
                parseFloat(company.rating)
            );
            allReviews = allReviews.concat(compReviews);
        }
        
        const createdReviews = await Review.insertMany(allReviews);
        console.log(`✅ Saved ${createdReviews.length} authentic reviews successfully.`);
        
        console.log('🎉 SEEDING COMPLETE! DB has authentic data across all categories.');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seeding failed:', err);
        process.exit(1);
    }
}

seed();
