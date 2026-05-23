# ReviewHub

ReviewHub is a comprehensive, full-stack review platform inspired by Trustpilot. It allows users to browse company reviews, write their own reviews, and get AI-powered insights about businesses. The project includes a React-based frontend, a powerful Node.js/Express backend with MongoDB, and an automated web scraper to fetch real-world data from Trustpilot.

This documentation serves as a comprehensive guide for project setup, understanding the architecture, and can be used as a foundation for **project report making**.

## 📑 Table of Contents
- [Project Architecture](#project-architecture)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Getting Started (Local Setup)](#getting-started-local-setup)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [API Endpoints](#api-endpoints)

---

## 🏗 Project Architecture

The repository is structured into three main directories:

1. **`react-frontend/`**: The modern, responsive Single Page Application (SPA) built with React and Vite. It serves as the main user interface.
2. **`scraper-backend/`**: The core backend system. It houses the RESTful API server (Express), database models (Mongoose), AI integrations (Gemini), and the Puppeteer-based web scraper that pulls live data.
3. **`trustpilot-clone/`**: An earlier static HTML/CSS prototype of the platform.

---

## ✨ Key Features

- **Live Web Scraping:** Automated scraping of company profiles and reviews using `puppeteer-extra` with stealth plugins to bypass bot detection.
- **AI-Powered Insights (Gemini AI):**
  - **Company Insights:** Generates a concise summary (sentiment, strengths, cautions) of a company based on user reviews.
  - **Review Assistant:** Helps users complete their reviews by suggesting natural continuations based on their draft and rating.
  - **AI Chatbot:** A built-in AI assistant to help users find trustworthy companies.
  - **Sentiment Analysis:** Analyzes a batch of reviews to determine overall sentiment and top themes.
- **Authentication:** Secure signup/login system, including **Google OAuth** integration.
- **Database Storage:** Efficient data modeling for Companies, Reviews, and Users using MongoDB.
- **Search & Categorization:** Robust search API and category-based filtering for finding businesses quickly.

---

## 🛠 Tech Stack

**Frontend:**
- React 19 (via Vite)
- React Router DOM (Routing)
- Google OAuth (`@react-oauth/google`)
- Recharts (Data Visualization)
- Lucide React (Icons)

**Backend & Scraper:**
- Node.js & Express.js (API Framework)
- MongoDB & Mongoose (Database & ORM)
- Puppeteer & Puppeteer-Extra-Stealth (Web Scraping)
- Google Auth Library (Token Verification)
- Google Generative AI SDK (Gemini AI Integration)

---

## 🚀 Getting Started (Local Setup)

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (Running locally on default port `27017` or a MongoDB Atlas URI)

### 1. Backend Setup (`scraper-backend`)
Navigate to the backend directory and install dependencies:
```bash
cd scraper-backend
npm install
```

Create a `.env` file in the `scraper-backend` directory and add your keys (see [Environment Variables](#environment-variables) below).

**Run the Live Scraper** (Optional, to populate the database):
```bash
node scraper.js
```

**Start the API Server:**
```bash
node server.js
```
The backend will run on `http://localhost:5000`.

### 2. Frontend Setup (`react-frontend`)
Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd react-frontend
npm install
```

**Start the Development Server:**
```bash
npm run dev
```
The frontend will typically run on `http://localhost:5173`.

---

## 🔐 Environment Variables

Create a `.env` file in `scraper-backend/` with the following variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/reviewhub
GOOGLE_CLIENT_ID=your_google_oauth_client_id_here
GEMINI_API_KEY=your_gemini_api_key_here
```

*Note: The AI features will return a "not configured" message if the `GEMINI_API_KEY` is missing.*

---

## 🔌 API Endpoints (Overview)

The backend provides a comprehensive REST API. Some of the key routes include:

**Companies & Reviews:**
- `GET /api/companies` - Fetch a list of companies (supports `?category=` filter)
- `GET /api/companies/:id` - Fetch details for a specific company
- `GET /api/reviews` - Fetch reviews (supports `?company=` filter)
- `POST /api/reviews` - Submit a new review
- `GET /api/search` - Search for a company by name

**Authentication:**
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/google` - Login/Signup using a Google OAuth credential

**AI Features:**
- `POST /api/ai/company-insight` - Get a Gemini-generated summary of a company
- `POST /api/ai/review-assist` - Get help writing a review
- `POST /api/ai/chat` - Chat with the ReviewHub AI assistant
- `POST /api/ai/sentiment` - Perform sentiment analysis on a batch of reviews
