const mongoose = require('mongoose');

(async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/reviewhub');
        console.log('✅ Connected to MongoDB');
        
        const Company = mongoose.model('Company', new mongoose.Schema({
            companyName: String,
            domain: String,
            category: String
        }));

        const Review = mongoose.model('Review', new mongoose.Schema({
            company: String,
            rating: Number,
            source: String
        }));

        const count = await Company.countDocuments();
        console.log(`Total companies: ${count}`);

        const sampleCompanies = await Company.find({}).limit(5);
        console.log('Sample companies in DB:', sampleCompanies);

        const reviewsCount = await Review.countDocuments();
        console.log(`Total reviews: ${reviewsCount}`);

        const sampleReviews = await Review.find({}).limit(5);
        console.log('Sample reviews in DB:', sampleReviews);

        await mongoose.connection.close();
    } catch (e) {
        console.error(e);
    }
})();
