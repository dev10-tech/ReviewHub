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

        const stats = [];
        for (const company of companies) {
            const cleanName = company.companyName.split('\n')[0].replace(/Reviews.*$/i, '').trim();
            const tpCount = await Review.countDocuments({ company: cleanName, source: 'Trustpilot' });
            const sjCount = await Review.countDocuments({ company: cleanName, source: 'Sitejabber' });
            const rhCount = await Review.countDocuments({ company: cleanName, source: 'ReviewHub' });
            const noSrcCount = await Review.countDocuments({ company: cleanName, source: { $exists: false } });
            const total = tpCount + sjCount + rhCount + noSrcCount;
            
            if (total > 0) {
                stats.push({
                    name: cleanName,
                    domain: company.domain,
                    trustpilot: tpCount,
                    sitejabber: sjCount,
                    reviewhub: rhCount,
                    none: noSrcCount,
                    total: total
                });
            } else {
                stats.push({
                    name: cleanName,
                    domain: company.domain,
                    trustpilot: 0,
                    sitejabber: 0,
                    reviewhub: 0,
                    none: 0,
                    total: 0
                });
            }
        }

        // Sort by total reviews ascending to see which companies need reviews
        stats.sort((a, b) => a.total - b.total);
        console.log('Company review statistics:');
        console.log(JSON.stringify(stats, null, 2));

        await mongoose.connection.close();
    } catch (e) {
        console.error(e);
    }
})();
