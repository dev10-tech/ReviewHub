const mongoose = require('mongoose');

(async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/reviewhub');
        
        const Company = mongoose.model('Company', new mongoose.Schema({
            companyName: String,
            domain: String
        }));

        const Review = mongoose.model('Review', new mongoose.Schema({
            company: String,
            rating: Number,
            source: String
        }));

        const companies = await Company.find({});
        console.log(`Found ${companies.length} companies in DB.`);

        const lowReviews = [];
        for (const company of companies) {
            const cleanName = company.companyName.split('\n')[0].replace(/Reviews.*$/i, '').trim();
            const count = await Review.countDocuments({ company: cleanName });
            if (count < 10) {
                lowReviews.push({ name: cleanName, domain: company.domain, reviewsCount: count });
            }
        }

        console.log('Companies with less than 10 reviews in DB:', lowReviews);
        await mongoose.connection.close();
    } catch (e) {
        console.error(e);
    }
})();
