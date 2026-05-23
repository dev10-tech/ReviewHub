const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { OAuth2Client } = require('google-auth-library');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

const app = express();
app.use(cors());
app.use(express.json());

// Root path status check
app.get('/', (req, res) => {
    res.send('🚀 ReviewHub Backend is running successfully!');
});

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/reviewhub';
mongoose.connect(MONGO_URI).then(() => {
    console.log('✅ Connected to MongoDB!');
}).catch(err => {
    console.error('❌ MongoDB Error:', err);
});

// ==================== SCHEMAS ====================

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
const Company = mongoose.model('Company', companySchema);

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
const Review = mongoose.model('Review', reviewSchema);

const userSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: { type: String, required: true, unique: true },
    password: String,
    createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

// ==================== API ROUTES ====================

// --- Companies ---
app.get('/api/companies', async (req, res) => {
    try {
        const { category } = req.query;
        // STRICT exact match — only Banking returns Banking, not Insurance etc.
        const query = category
            ? { category: { $regex: `^${category.trim()}$`, $options: 'i' } }
            : {};
        const companies = await Company.find(query)
            .sort({ rating: -1, scrapedAt: -1 })
            .limit(50);

        const cleaned = companies
            .filter(c => c.companyName && c.companyName !== 'null')
            .map(c => ({
                _id: c._id,
                companyName: c.companyName.split('\n')[0].replace(/Reviews.*$/i,'').trim(),
                domain: c.domain,
                rating: c.rating || '0',
                totalReviews: (c.totalReviews || '0').replace(/Reviews/i,'').trim(),
                category: c.category,
                logoText: c.logoText,
                trustpilotUrl: c.trustpilotUrl,
                sitejabberUrl: c.sitejabberUrl,
                sitejabberRating: c.sitejabberRating,
                sitejabberTotalReviews: c.sitejabberTotalReviews,
                scrapedAt: c.scrapedAt
            }));
        res.json(cleaned);
    } catch (e) { res.status(500).json({ error: 'Failed to fetch companies' }); }
});

app.get('/api/companies/:id', async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);
        if (!company) return res.status(404).json({ error: 'Company not found' });
        res.json(company);
    } catch (e) { res.status(500).json({ error: 'Invalid ID' }); }
});

// --- Reviews ---
app.post('/api/reviews', async (req, res) => {
    try {
        const { company, rating, title, body, name, email } = req.body;
        if (!company || !rating || !title || !body) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        const review = new Review({ company, rating, title, body, name, email, source: 'ReviewHub' });
        await review.save();
        console.log(`✅ New review saved for: ${company}`);
        res.status(201).json({ message: 'Review saved!', review });
    } catch (e) { res.status(500).json({ error: 'Failed to save review' }); }
});

app.get('/api/reviews', async (req, res) => {
    try {
        const { company } = req.query;
        const query = company ? { company: new RegExp(company, 'i') } : {};
        const reviews = await Review.find(query).sort({ createdAt: -1 }).limit(50);
        res.json(reviews);
    } catch (e) { res.status(500).json({ error: 'Failed to fetch reviews' }); }
});

// --- Users ---
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;
        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ error: 'Email already registered' });
        const user = new User({ firstName, lastName, email, password });
        await user.save();
        res.status(201).json({ message: 'Account created!', userId: user._id });
    } catch (e) { res.status(500).json({ error: 'Signup failed' }); }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email, password });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });
        res.json({ message: 'Login successful!', userId: user._id, name: user.firstName });
    } catch (e) { res.status(500).json({ error: 'Login failed' }); }
});

app.post('/api/auth/google', async (req, res) => {
    try {
        const { credential } = req.body;
        if (!credential) return res.status(400).json({ error: 'No credential provided' });

        // Verify the Google token
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        const { email, given_name, family_name, picture } = payload;

        // Find or create user
        let user = await User.findOne({ email });
        if (!user) {
            user = new User({
                firstName: given_name || 'Google',
                lastName: family_name || 'User',
                email,
                password: 'google-oauth-' + Date.now(), // placeholder
                avatar: picture,
            });
            await user.save();
            console.log(`✅ New Google user created: ${email}`);
        }

        res.json({
            message: 'Google login successful!',
            userId: user._id,
            name: user.firstName,
            email: user.email,
        });
    } catch (e) {
        console.error('Google auth error:', e.message);
        res.status(401).json({ error: 'Google authentication failed' });
    }
});

// --- Stats ---
app.get('/api/stats', async (req, res) => {
    try {
        const totalCompanies = await Company.countDocuments();
        const totalReviews = await Review.countDocuments();
        const totalUsers = await User.countDocuments();
        res.json({ totalCompanies, totalReviews, totalUsers });
    } catch (e) { res.status(500).json({ error: 'Failed' }); }
});

// --- Company Search ---
app.get('/api/search', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.json([]);
        const companies = await Company.find({
            companyName: { $regex: q.trim(), $options: 'i' }
        }).limit(20);
        const cleaned = companies
            .filter(c => c.companyName && c.companyName !== 'null')
            .map(c => ({
                _id: c._id,
                companyName: c.companyName.split('\n')[0].replace(/Reviews.*$/i, '').trim(),
                domain: c.domain,
                rating: c.rating || '0',
                totalReviews: (c.totalReviews || '0').replace(/Reviews/i, '').trim(),
                category: c.category,
            }));
        res.json(cleaned);
    } catch (e) { res.status(500).json({ error: 'Search failed' }); }
});

// ==================== AI ROUTES ====================

// AI: Company Insight
app.post('/api/ai/company-insight', async (req, res) => {
    try {
        const { companyName, reviews, rating, totalReviews } = req.body;
        if (!genAI) return res.json({ insight: null, reason: 'no_key' });

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
        const reviewText = reviews && reviews.length > 0
            ? reviews.slice(0, 5).map(r => `- ${r.stars || r.rating}★: "${r.title || ''} ${r.body || ''}"`.trim()).join('\n')
            : 'No user reviews available.';

        const prompt = `You are a review analyst for ReviewHub. Analyze this company and give a concise insight in 2-3 sentences:

Company: ${companyName}
Overall Rating: ${rating}/5
Total Reviews: ${totalReviews}

Sample Reviews:
${reviewText}

Provide: 1) Overall sentiment, 2) Key strength, 3) One caution if any. Be concise and helpful for consumers.`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        res.json({ insight: text });
    } catch (e) {
        console.error('AI insight error:', e.message);
        res.json({ insight: null, error: e.message });
    }
});

// AI: Review Writing Assistant
app.post('/api/ai/review-assist', async (req, res) => {
    try {
        const { company, rating, partialText } = req.body;
        if (!genAI) return res.json({ suggestion: null, reason: 'no_key' });

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
        const sentiment = rating >= 4 ? 'positive' : rating >= 3 ? 'neutral' : 'negative';
        const prompt = `Help a user write a helpful review for "${company}". They rated it ${rating}/5 (${sentiment}).
Their draft: "${partialText || 'just starting'}"

Suggest 1 short, natural review continuation (max 50 words). Don't start with "I". Be specific and genuine.`;

        const result = await model.generateContent(prompt);
        res.json({ suggestion: result.response.text().trim() });
    } catch (e) {
        res.json({ suggestion: null });
    }
});

// AI: General Chat / Q&A
app.post('/api/ai/chat', async (req, res) => {
    try {
        const { message, context } = req.body;
        if (!genAI) return res.json({ reply: "AI is not configured yet. Please add a Gemini API key to enable this feature." });

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
        const systemCtx = `You are ReviewHub AI assistant — a helpful, concise AI for a review platform similar to Trustpilot. You help users find trustworthy companies, understand reviews, and make smart consumer decisions. ${context || ''} Keep replies short (2-4 sentences max).`;

        const result = await model.generateContent(`${systemCtx}\n\nUser: ${message}`);
        res.json({ reply: result.response.text().trim() });
    } catch (e) {
        console.error('AI chat error:', e.message);
        res.json({ reply: 'Sorry, I had trouble processing that. Please try again!' });
    }
});

// AI: Sentiment Analysis for Analytics
app.post('/api/ai/sentiment', async (req, res) => {
    try {
        const { reviews } = req.body;
        if (!genAI || !reviews || reviews.length === 0) return res.json({ sentiment: null });

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
        const reviewSample = reviews.slice(0, 10).map(r => `${r.rating}★: "${r.title} - ${r.body}"`).join('\n');
        const prompt = `Analyze these reviews and return a JSON object (no markdown) with:
{
  "overall": "positive|negative|mixed",
  "score": <0-100>,
  "topThemes": ["theme1", "theme2", "theme3"],
  "summary": "2 sentence summary"
}

Reviews:
${reviewSample}`;

        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json?\n?|```/g, '').trim();
        const parsed = JSON.parse(text);
        res.json({ sentiment: parsed });
    } catch (e) {
        res.json({ sentiment: null });
    }
});

// ==================== START SERVER ====================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 ReviewHub Backend running at http://localhost:${PORT}`);
    console.log(`📋 Available APIs:`);
    console.log(`   GET  /api/companies`);
    console.log(`   GET  /api/companies/:id`);
    console.log(`   GET  /api/reviews`);
    console.log(`   POST /api/reviews`);
    console.log(`   POST /api/auth/signup`);
    console.log(`   POST /api/auth/login`);
    console.log(`   GET  /api/stats`);
});
