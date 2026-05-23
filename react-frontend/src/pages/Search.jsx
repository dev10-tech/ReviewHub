import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { COLORS, getInitials, starsHTML } from '../data';
import { API_BASE_URL } from '../config';

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch all companies and filter by query
    // In a real app we would pass '?q=' to the backend, but this is fine for now
    fetch(`${API_BASE_URL}/api/companies`)
      .then(res => res.json())
      .then(data => {
        if (query) {
          const filtered = data.filter(comp => 
            comp.companyName.toLowerCase().includes(query.toLowerCase())
          );
          setResults(filtered);
        } else {
          setResults(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching companies:", err);
        setLoading(false);
      });
  }, [query]);

  return (
    <div style={{ background: '#f9fafb', minHeight: '100vh', padding: '60px 20px' }}>
      <div className="container">
        <h2 id="searchTitle" style={{ fontSize: '2rem', marginBottom: '30px' }}>
          Results for "{query}"
        </h2>
        
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>Loading scraped data...</div>
        ) : (
          <div className="company-cards" id="searchResults">
            {results.length > 0 ? (
              results.map((comp, idx) => (
                <Link to={`/company?id=${comp._id}`} key={idx} className="company-card fade-in" style={{ animationDelay: `${idx * 0.06}s` }}>
                  <div className="company-logo" style={{background: COLORS[idx % COLORS.length]}}>
                    {getInitials(comp.companyName)}
                  </div>
                  <div className="company-info">
                    <h3>{comp.companyName}</h3>
                    <p className="domain">{comp.domain}</p>
                    <div className="stars-row">
                        <span className="stars">{starsHTML(Math.round(parseFloat(comp.rating) || 0))}</span>
                        <span className="rating-num">{comp.rating}</span>
                        <span className="review-count">({comp.totalReviews})</span>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div style={{gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: '#6b7280'}}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🔍</div>
                <p>No scraped data found for "<strong>{query}</strong>"</p>
                <p style={{ marginTop: '8px', fontSize: '0.85rem' }}>Run Node scraper.js to scrape this company into your MongoDB!</p>
                <Link to="/" className="btn-ghost" style={{ marginTop: '20px', display: 'inline-block' }}>Go back Home</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
