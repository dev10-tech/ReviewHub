import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { REVIEWS, COLORS, getInitials, starsHTML } from '../data';
import { API_BASE_URL } from '../config';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [scrapedCompanies, setScrapedCompanies] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/companies`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          // Filter out bad entries
          setScrapedCompanies(data.filter(c => c && c.companyName));
        }
      })
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    if (e.key === 'Enter') doSearch();
  };

  const doSearch = () => {
    if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-bg-shapes">
          <div className="shape shape1"></div>
          <div className="shape shape2"></div>
          <div className="shape shape3"></div>
        </div>
        <div className="hero-content">
          <h1>Find companies<br /><span className="gradient-text">you can trust</span></h1>
          <p className="hero-sub">Read real reviews from real people. Make smarter decisions every time you shop.</p>
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search for a company or product..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
            />
            <button onClick={doSearch}>Search</button>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section categories-section">
        <div className="container">
          <div className="section-header">
            <h2>What are you looking for?</h2>
            <Link to="/categories" className="see-more">See all categories →</Link>
          </div>
          <div className="categories-grid">
            {[
              { icon:'🏦', label:'Banking',      cat:'bank' },
              { icon:'✈️', label:'Travel',       cat:'travel' },
              { icon:'🛡️', label:'Insurance',    cat:'insurance' },
              { icon:'🚗', label:'Car Dealers',  cat:'car' },
              { icon:'🛋️', label:'Furniture',    cat:'furniture' },
              { icon:'💎', label:'Jewelry',      cat:'jewelry' },
            ].map((c, i) => (
              <Link key={i} to={`/category?cat=${c.cat}`} className="cat-card">
                <div className="cat-icon">{c.icon}</div>
                <span>{c.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING SCRAPED COMPANIES (Live from MongoDB) */}
      <section className="section featured-section">
        <div className="container">
          <div className="section-header">
            <h2>🔥 Trending Companies</h2>
            <span style={{ color: 'var(--green)', fontSize: '0.8rem', fontWeight: 600 }}>LIVE FROM MONGODB</span>
          </div>
          <div className="company-cards">
            {scrapedCompanies.length > 0 ? (
              scrapedCompanies.slice(0, 6).map((comp, idx) => (
                <Link to={`/company?id=${comp._id}`} key={comp._id || idx} className="company-card">
                  <div className="company-logo" style={{ background: COLORS[idx % COLORS.length] }}>
                    {getInitials(comp.companyName)}
                  </div>
                  <div className="company-info">
                    <h3>{(comp.companyName || '').split('\n')[0].trim()}</h3>
                    <p className="domain">{comp.domain}</p>
                    <div className="stars-row">
                      <span className="stars">{starsHTML(Math.min(Math.round(parseFloat(comp.rating) || 0), 5))}</span>
                      <span className="rating-num">{comp.rating}</span>
                      <span className="review-count">({(comp.totalReviews || '').replace('Reviews','').trim()})</span>
                    </div>
                  </div>
                  <div className="verified-badge">✓ Scraped</div>
                </Link>
              ))
            ) : (
              /* Fallback static cards */
              [
                { id:'lendingclub', logo:'LC', color:'#00b67a', name:'LendingClub', domain:'lendingclub.com', rating:'4.7', reviews:'12,083' },
                { id:'bankfive',    logo:'BF', color:'#1a6b3c', name:'BankFive',    domain:'bankfive.com',    rating:'4.7', reviews:'5,583'  },
                { id:'cunj',        logo:'CU', color:'#7c3aed', name:'Credit Union of NJ', domain:'cunj.com', rating:'4.7', reviews:'4,482' },
                { id:'eecu',        logo:'EC', color:'#b45309', name:'EECU Credit Union',  domain:'eecu.org',  rating:'4.7', reviews:'1,860' },
              ].map((c, i) => (
                <Link to={`/company?id=${c.id}`} key={i} className="company-card">
                  <div className="company-logo" style={{ background: c.color }}>{c.logo}</div>
                  <div className="company-info">
                    <h3>{c.name}</h3>
                    <p className="domain">{c.domain}</p>
                    <div className="stars-row">
                      <span className="stars">★★★★★</span>
                      <span className="rating-num">{c.rating}</span>
                      <span className="review-count">({c.reviews})</span>
                    </div>
                  </div>
                  <div className="verified-badge">✓ Verified</div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* RECENT REVIEWS */}
      <section className="section recent-section">
        <div className="container">
          <div className="section-header">
            <h2>⏱ Recent Reviews</h2>
          </div>
          <div className="reviews-grid">
            {REVIEWS.map((r, i) => (
              <div key={i} className="review-card fade-in" style={{ animationDelay: `${i * 0.06}s` }}>
                <div className="review-header">
                  <div className="reviewer-avatar" style={{ background: COLORS[i % COLORS.length] }}>
                    {getInitials(r.name)}
                  </div>
                  <div>
                    <div className="reviewer-name">{r.name}</div>
                    <div className="review-stars">{starsHTML(r.stars)}</div>
                  </div>
                </div>
                <div className="review-company-tag">🏢 {r.company}</div>
                <div className="review-title">{r.title}</div>
                <div className="review-body">{r.body}</div>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '10px' }}>{r.date}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="cta-section">
        <div className="container cta-inner">
          <div className="cta-text">
            <h2>Help millions make the right choice</h2>
            <p>Share your experience. Your review makes a real difference.</p>
          </div>
          <div className="cta-btns">
            <Link to="/write-review" className="btn-solid large">Write a Review</Link>
            <Link to="/signup" className="btn-ghost large">Sign up free</Link>
          </div>
        </div>
      </section>

      {/* ABOUT STRIP */}
      <section className="about-strip">
        <div className="container about-inner" style={{ justifyContent: 'center', textAlign: 'center' }}>
          <div className="about-text" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2>We're ReviewHub</h2>
            <p>An open review platform empowering consumers and helping businesses grow through genuine feedback.</p>
            <Link to="/about" className="about-link">What we do →</Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
