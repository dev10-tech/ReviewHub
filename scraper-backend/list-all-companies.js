const mongoose = require('mongoose');

(async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/reviewhub');
        const Company = mongoose.model('Company', new mongoose.Schema({
            companyName: String,
            domain: String,
            category: String
        }));
        const companies = await Company.find({}, 'companyName domain category');
        console.log(companies);
        await mongoose.connection.close();
    } catch (e) {
        console.error(e);
    }
})();
