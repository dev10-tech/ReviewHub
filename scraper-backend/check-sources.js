const mongoose = require('mongoose');

(async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/reviewhub');
        
        const Review = mongoose.model('Review', new mongoose.Schema({
            company: String,
            rating: Number,
            source: String
        }));

        const distinctSources = await Review.distinct('source');
        console.log('Distinct sources in Review collection:', distinctSources);

        const countNoSource = await Review.countDocuments({ source: { $exists: false } });
        console.log(`Reviews with NO source field stored in MongoDB: ${countNoSource}`);

        const countWithSource = await Review.countDocuments({ source: { $exists: true } });
        console.log(`Reviews WITH source field stored in MongoDB: ${countWithSource}`);

        if (countWithSource > 0) {
            const sampleWithSource = await Review.find({ source: { $exists: true } }).limit(3);
            console.log('Sample reviews with source:', sampleWithSource);
        }

        await mongoose.connection.close();
    } catch (e) {
        console.error(e);
    }
})();
