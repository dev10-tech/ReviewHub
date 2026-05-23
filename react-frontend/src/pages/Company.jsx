import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { COLORS, getInitials } from '../data';
import { API_BASE_URL } from '../config';

const StarBar = ({ stars, count, total, color, activeFilter, setActiveFilter }) => {
  const ref = useRef(null);
  const pct = total ? Math.round((count / total) * 100) : 0;
  
  useEffect(() => {
    const timer = setTimeout(() => {
      if (ref.current) ref.current.style.width = pct + '%';
    }, 100);
    return () => clearTimeout(timer);
  }, [pct]);

  const filterText = `${stars} ★`;
  const isSelected = activeFilter === filterText;

  return (
    <div 
      className="star-bar" 
      onClick={() => setActiveFilter(isSelected ? 'All' : filterText)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '8px 10px',
        borderRadius: '8px',
        cursor: 'pointer',
        background: isSelected ? 'rgba(0,182,122,0.1)' : 'transparent',
        border: isSelected ? '1.5px solid rgba(0,182,122,0.3)' : '1.5px solid transparent',
        transition: 'all 0.2s ease',
        userSelect: 'none',
        marginBottom: '4px'
      }}
      onMouseEnter={e => {
        if (!isSelected) {
          e.currentTarget.style.background = 'rgba(0, 0, 0, 0.04)';
          e.currentTarget.style.borderColor = 'rgba(0, 0, 0, 0.06)';
        }
      }}
      onMouseLeave={e => {
        if (!isSelected) {
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.borderColor = 'transparent';
        }
      }}
    >
      <span className="star-label" style={{ 
        fontSize: '0.85rem', 
        fontWeight: 600, 
        minWidth: '35px', 
        color: isSelected ? 'var(--green)' : 'var(--text-muted)' 
      }}>{stars} ★</span>
      <div className="bar-track" style={{ 
        flex: 1, 
        height: '10px', 
        background: '#e5e7eb', 
        borderRadius: '99px', 
        overflow: 'hidden' 
      }}>
        <div ref={ref} className="bar-fill" style={{ 
          width: '0%', 
          height: '100%', 
          background: color || 'var(--green)', 
          borderRadius: '99px', 
          transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)' 
        }}></div>
      </div>
      <span className="bar-count" style={{ 
        fontSize: '0.85rem', 
        minWidth: '45px', 
        color: isSelected ? 'var(--green)' : 'var(--text-muted)', 
        textAlign: 'right', 
        fontWeight: 600 
      }}>{pct}%</span>
    </div>
  );
};

const AIInsightPanel = ({ companyName, rating, totalReviews, reviews }) => {
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  const fetchInsight = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/company-insight`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName, rating, totalReviews, reviews }),
      });
      const data = await res.json();
      if (data.insight) setInsight(data.insight);
      else if (data.reason === 'no_key') setInsight('🔑 Add GEMINI_API_KEY to .env to enable AI insights.');
      else setInsight('Could not generate insight at this time.');
    } catch {
      setInsight('⚠️ AI service not available.');
    } finally {
      setLoading(false);
      setFetched(true);
    }
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f172a, #1e293b)',
      borderRadius: '16px', padding: '20px', marginTop: '20px',
      border: '1px solid rgba(0,182,122,0.3)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
        <div style={{ fontSize: '1.3rem' }}>✨</div>
        <div>
          <div style={{ color: 'white', fontWeight: 700, fontSize: '0.95rem' }}>AI Company Insight</div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.72rem' }}>Powered by Gemini</div>
        </div>
      </div>
      {!fetched ? (
        <button onClick={fetchInsight} style={{
          width: '100%', background: 'linear-gradient(135deg,#00b67a,#059669)',
          border: 'none', borderRadius: '10px', padding: '10px', color: 'white',
          fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', transition: 'transform 0.15s',
        }} onMouseEnter={e => e.target.style.transform='scale(1.02)'} onMouseLeave={e => e.target.style.transform='scale(1)'}>
          ✨ Generate AI Insight
        </button>
      ) : loading ? (
        <div style={{ display: 'flex', gap: '5px', alignItems: 'center', padding: '8px 0' }}>
          {[0,1,2].map(i => <div key={i} style={{ width:'7px', height:'7px', borderRadius:'50%', background:'#00b67a', animation:'dot 1.2s ease infinite', animationDelay:`${i*0.2}s` }} />)}
          <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', marginLeft: '8px' }}>Analyzing with Gemini...</span>
          <style>{`@keyframes dot { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }`}</style>
        </div>
      ) : (
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.87rem', lineHeight: '1.7', margin: 0 }}>{insight}</p>
      )}
    </div>
  );
};

const Company = () => {
  const [searchParams] = useSearchParams();
  const companyId = searchParams.get('id');
  const [company, setCompany] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    if (companyId) {
      setLoading(true);
      fetch(`${API_BASE_URL}/api/companies/${companyId}`)
        .then(res => res.json())
        .then(data => {
          setCompany(data);
          setLoading(false);
          // Fetch real reviews for this company
          if (data.companyName) {
            const name = data.companyName.split('\n')[0].replace(/Reviews.*$/i, '').trim();
            setReviewLoading(true);
            fetch(`${API_BASE_URL}/api/reviews?company=${encodeURIComponent(name)}`)
              .then(r => r.json())
              .then(rv => { setReviews(Array.isArray(rv) ? rv : []); setReviewLoading(false); })
              .catch(() => setReviewLoading(false));
          }
        })
        .catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [companyId]);

  const rating = company ? parseFloat(company.rating) || 4.7 : 4.7;
  const companyName = company
    ? (company.companyName || '').split('\n')[0].replace(/Reviews.*$/i, '').trim()
    : 'Company';
  const domain = company ? company.domain : '';
  const totalReviews = company?.totalReviews || '0';

  // Rating breakdown from actual reviews
  const reviewBreakdown = [5, 4, 3, 2, 1].map(star => ({
    stars: star,
    count: reviews.filter(r => Math.round(r.rating) === star).length,
    color: star >= 4 ? 'var(--green)' : star === 3 ? '#facc15' : '#ef4444',
  }));
  const maxCount = Math.max(...reviewBreakdown.map(r => r.count), 1);

  const filters = ['All', '5 ★', '4 ★', '3 ★', '2 ★', '1 ★'];
  const filteredReviews = activeFilter === 'All'
    ? reviews
    : reviews.filter(r => Math.round(r.rating) === parseInt(activeFilter));

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '100px', color: '#6b7280' }}>
      <div style={{ fontSize: '2rem', marginBottom: '12px' }}>⏳</div>
      Loading company data...
    </div>
  );

  return (
    <>
      {/* Company Hero */}
      <div className="company-hero">
        <div className="company-hero-inner">
          <div className="company-hero-logo" style={{ background: COLORS[0] }}>{getInitials(companyName)}</div>
          <div className="company-hero-info">

            <h1>{companyName}</h1>
            <p className="domain">{domain}</p>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginTop: '12px' }}>
              {/* Trustpilot Stats Card */}
              {rating > 0 && (
                <div style={{ background: 'rgba(255,255,255,0.08)', padding: '10px 16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '1.2rem', color: '#00b67a', fontWeight: 'bold' }}>⭐ Trustpilot</span>
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#fff' }}>{rating} / 5</div>
                    <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)' }}>{totalReviews} reviews</div>
                  </div>
                </div>
              )}

              {/* Sitejabber Stats Card */}
              {company?.sitejabberRating && company.sitejabberRating !== '0' && (
                <div style={{ background: 'rgba(255,255,255,0.08)', padding: '10px 16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '1.2rem', color: '#37c56e', fontWeight: 'bold' }}>⭐ Sitejabber</span>
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#fff' }}>{company.sitejabberRating} / 5</div>
                    <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)' }}>{company.sitejabberTotalReviews} reviews</div>
                  </div>
                </div>
              )}
            </div>
            {company?.category && (
              <div style={{ marginTop: '10px' }}>
                <span style={{ background: 'rgba(0,182,122,0.2)', border: '1px solid rgba(0,182,122,0.4)', color: '#00b67a', padding: '4px 12px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 600 }}>
                  📂 {company.category}
                </span>
              </div>
            )}
          </div>
          <div className="company-cta">
            <Link to={`/write-review?company=${encodeURIComponent(companyName)}`} className="btn-solid large">Write a Review</Link>
            <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>Share your experience</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="company-content">
        {/* Left: Reviews */}
        <div>
          <div className="filter-bar">
            {filters.map(f => (
              <button key={f} className={`filter-btn ${activeFilter === f ? 'active' : ''}`} onClick={() => setActiveFilter(f)}>{f}</button>
            ))}
          </div>

          {reviewLoading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>⏳</div>
              Loading reviews...
            </div>
          ) : filteredReviews.length > 0 ? (
            <div id="companyReviews">
              {filteredReviews.map((r, i) => {
                const stars = Math.round(r.rating);
                const initials = (r.name || 'Anonymous').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
                return (
                  <div key={r._id || i} className="review-full-card">
                    <div className="rfh">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="reviewer-avatar" style={{ background: COLORS[i % COLORS.length] }}>{initials}</div>
                        <div>
                          <div className="reviewer-name">{r.name || 'Anonymous'}</div>
                          <div className="review-stars" style={{ color: stars >= 4 ? 'var(--star)' : stars === 3 ? '#facc15' : '#ef4444' }}>
                            {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.78rem', color: '#9ca3af' }}>
                        {r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                      </span>
                    </div>
                    <div className="rft">{r.title}</div>
                    <div className="rfb">{r.body}</div>
                    <div className="rfd">
                      {r.source === 'Sitejabber' ? (
                        <span style={{ color: '#37c56e', fontWeight: 600 }}>✓ Verified Sitejabber Review</span>
                      ) : r.source === 'ReviewHub' ? (
                        <span style={{ color: '#3b82f6', fontWeight: 600 }}>✓ Verified ReviewHub User</span>
                      ) : (
                        <span style={{ color: '#00b67a', fontWeight: 600 }}>✓ Verified Trustpilot Review</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9ca3af' }}>
              <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</div>
              <p style={{ fontWeight: 600, color: '#374151' }}>No reviews yet for {companyName}</p>
              <p style={{ fontSize: '0.88rem', marginTop: '6px' }}>Be the first to share your experience!</p>
              <Link to={`/write-review?company=${encodeURIComponent(companyName)}`} className="btn-solid" style={{ display: 'inline-block', marginTop: '20px', textDecoration: 'none' }}>
                ✍️ Write First Review
              </Link>
            </div>
          )}
        </div>

        {/* Right: Sidebar */}
        <div>
          <div className="rating-breakdown">
            <h3>Rating breakdown</h3>
            {reviews.length > 0 ? (
              reviewBreakdown.map(b => (
                <StarBar 
                  key={b.stars} 
                  stars={b.stars} 
                  count={b.count} 
                  total={reviews.length} 
                  color={b.color} 
                  activeFilter={activeFilter}
                  setActiveFilter={setActiveFilter}
                />
              ))
            ) : (
              <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>No reviews submitted yet</p>
            )}
          </div>
          <div className="rating-breakdown">
            <h3>Company info</h3>
            <div style={{ fontSize: '0.85rem', color: '#6b7280', lineHeight: '2' }}>
              {domain && <p>🌐 <a href={`https://${domain}`} target="_blank" rel="noopener noreferrer" style={{ color: '#00b67a' }}>{domain}</a></p>}
              {company?.category && <p>📂 {company.category}</p>}
              <p>📅 Scraped: {company?.scrapedAt ? new Date(company.scrapedAt).toLocaleDateString() : 'N/A'}</p>
              <p style={{ marginTop: '10px', color: '#00b67a', fontWeight: 600 }}>✓ Auto-Scraped Company</p>
              <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {company?.trustpilotUrl && (
                  <p style={{ margin: 0 }}><a href={company.trustpilotUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#6b7280', fontSize: '0.78rem' }}>View on Trustpilot ↗</a></p>
                )}
                {company?.sitejabberUrl && (
                  <p style={{ margin: 0 }}><a href={company.sitejabberUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#6b7280', fontSize: '0.78rem' }}>View on Sitejabber ↗</a></p>
                )}
              </div>
            </div>
          </div>

          {/* AI Insight */}
          <AIInsightPanel
            companyName={companyName}
            rating={rating}
            totalReviews={totalReviews}
            reviews={reviews}
          />

          <Link to={`/write-review?company=${encodeURIComponent(companyName)}`} className="btn-full" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginTop: '16px' }}>
            ✍️ Write a Review
          </Link>
        </div>
      </div>
    </>
  );
};

export default Company;
