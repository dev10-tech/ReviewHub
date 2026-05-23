import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { COLORS, getInitials } from '../data';
import { API_BASE_URL } from '../config';

const CATEGORY_MAP = {
  bank:        { label:'Banking',             dbName:'Banking',     icon:'🏦', trustSlug:'bank' },
  travel:      { label:'Travel',              dbName:'Travel',      icon:'✈️', trustSlug:'travel_agency' },
  car:         { label:'Car Dealers',         dbName:'Car',         icon:'🚗', trustSlug:'car_dealer' },
  furniture:   { label:'Furniture Stores',    dbName:'Furniture',   icon:'🛋️', trustSlug:'furniture_store' },
  jewelry:     { label:'Jewelry',             dbName:'Jewelry',     icon:'💎', trustSlug:'jewelry_store' },
  clothing:    { label:'Clothing',            dbName:'Clothing',    icon:'👗', trustSlug:'clothing_store' },
  electronics: { label:'Electronics',         dbName:'Electronics', icon:'💻', trustSlug:'electronics' },
  fitness:     { label:'Fitness & Nutrition', dbName:'Fitness',     icon:'💪', trustSlug:'fitness_and_nutrition' },
  pets:        { label:'Pet Stores',          dbName:'Pets',        icon:'🐾', trustSlug:'pet_store' },
  energy:      { label:'Energy Suppliers',    dbName:'Energy',      icon:'⚡', trustSlug:'energy_supplier' },
  realestate:  { label:'Real Estate',         dbName:'Real Estate', icon:'🏠', trustSlug:'real_estate_agent' },
  insurance:   { label:'Insurance',           dbName:'Insurance',   icon:'🛡️', trustSlug:'insurance_agency' },
  food:        { label:'Food & Dining',       dbName:'Food',        icon:'🍔', trustSlug:'restaurant' },
  health:      { label:'Healthcare',          dbName:'Healthcare',  icon:'🏥', trustSlug:'healthcare' },
  software:    { label:'Software & Apps',     dbName:'Software',    icon:'📱', trustSlug:'software_company' },
  education:   { label:'Education',           dbName:'Education',   icon:'🎓', trustSlug:'training_and_education' },
  ecommerce:   { label:'eCommerce',           dbName:'eCommerce',   icon:'🛒', trustSlug:'ecommerce' },
  telecom:     { label:'Telecom',             dbName:'Telecom',     icon:'📡', trustSlug:'telecommunications' },
  legal:       { label:'Legal Services',      dbName:'Legal',       icon:'⚖️', trustSlug:'lawyer' },
  beauty:      { label:'Beauty',              dbName:'Beauty',      icon:'💄', trustSlug:'beauty_wellbeing' },
  sports:      { label:'Sports & Outdoors',   dbName:'Sports',      icon:'⚽', trustSlug:'sports' },
  mortgage:    { label:'Mortgage',            dbName:'Mortgage',    icon:'🏡', trustSlug:'mortgage_brokers' },
  crypto:      { label:'Crypto',              dbName:'Crypto',      icon:'₿',  trustSlug:'cryptocurrency' },
  gaming:      { label:'Gaming',              dbName:'Gaming',      icon:'🎮', trustSlug:'gaming' },
};

const COUNTRIES = [
  'Global','India','United States','United Kingdom','Canada','Australia',
  'Germany','France','Brazil','Japan','Singapore','UAE','South Africa',
  'Netherlands','Spain','Italy','Mexico','Indonesia','Pakistan','Bangladesh',
  'Sri Lanka','Nepal','Malaysia','Philippines','Thailand','Vietnam',
  'Nigeria','Kenya','Egypt','Argentina','Chile','Colombia','Saudi Arabia',
  'Israel','New Zealand','Ireland','Hong Kong','South Korea','Turkey',
  'Sweden','Norway','Denmark','Finland','Switzerland','Poland','Portugal',
];

// Indian Banks & Finance companies (hardcoded for India)
const INDIA_BANKS = [
  { companyName:'State Bank of India', domain:'sbi.co.in',        rating:'3.2', totalReviews:'1,482', tag:'Bank', location:'Mumbai, India' },
  { companyName:'HDFC Bank',           domain:'hdfcbank.com',      rating:'3.8', totalReviews:'2,103', tag:'Bank', location:'Mumbai, India' },
  { companyName:'ICICI Bank',          domain:'icicibank.com',     rating:'3.6', totalReviews:'1,765', tag:'Bank', location:'Mumbai, India' },
  { companyName:'Axis Bank',           domain:'axisbank.com',      rating:'3.5', totalReviews:'987',   tag:'Bank', location:'Mumbai, India' },
  { companyName:'Kotak Mahindra Bank', domain:'kotak.com',         rating:'4.1', totalReviews:'643',   tag:'Bank', location:'Mumbai, India' },
  { companyName:'IndusInd Bank',       domain:'indusind.com',      rating:'4.2', totalReviews:'412',   tag:'Bank', location:'Pune, India' },
  { companyName:'YES Bank',            domain:'yesbank.in',        rating:'3.1', totalReviews:'872',   tag:'Bank', location:'Mumbai, India' },
  { companyName:'Punjab National Bank',domain:'pnbindia.in',       rating:'2.8', totalReviews:'541',   tag:'Bank', location:'New Delhi, India' },
  { companyName:'Bank of Baroda',      domain:'bankofbaroda.in',   rating:'3.0', totalReviews:'394',   tag:'Bank', location:'Vadodara, India' },
  { companyName:'Canara Bank',         domain:'canarabank.com',    rating:'3.3', totalReviews:'276',   tag:'Bank', location:'Bengaluru, India' },
  { companyName:'NuCash Inc',          domain:'nucash.money',      rating:'4.3', totalReviews:'12',    tag:'Bank', location:'Mumbai, India' },
  { companyName:'Paytm Payments Bank', domain:'paytmbank.com',     rating:'3.9', totalReviews:'1,230', tag:'Bank', location:'Noida, India' },
];

const RELATED_CATS = [
  { label:'ATM',                 sub:'Money & Insurance' },
  { label:'Cashback Provider',   sub:'Money & Insurance' },
  { label:'Central Bank',        sub:'Money & Insurance' },
  { label:'Check Cashing Service',sub:'Money & Insurance' },
  { label:'Cryptocurrency Service',sub:'Money & Insurance' },
  { label:'Financial Planner',   sub:'Money & Insurance' },
];

const Stars = ({ rating }) => {
  const n = parseFloat(rating) || 0;
  const full = Math.floor(n);
  const hasHalf = n - full >= 0.5;
  const empty = 5 - full - (hasHalf ? 1 : 0);
  const color = n >= 4 ? '#00b67a' : n >= 3 ? '#facc15' : n >= 2 ? '#f97316' : '#ef4444';
  return (
    <span style={{ color, fontSize: '0.95rem', letterSpacing: '1px' }}>
      {'★'.repeat(full)}{hasHalf ? '½' : ''}{'☆'.repeat(empty)}
    </span>
  );
};

const CategoryPage = () => {
  const [searchParams] = useSearchParams();
  const catParam = searchParams.get('cat') || 'bank';
  const catInfo = CATEGORY_MAP[catParam] || { label: catParam, dbName: catParam, icon: '🏷️', trustSlug: catParam };

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('rating');
  const [country, setCountry] = useState('India');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE_URL}/api/companies?category=${encodeURIComponent(catInfo.dbName)}`)
      .then(res => res.json())
      .then(data => {
        const list = Array.isArray(data) && data.length > 0
          ? data.filter(c => c && c.companyName)
          : (catParam === 'bank' && country === 'India' ? INDIA_BANKS : []);
        setCompanies(list);
        setLoading(false);
      })
      .catch(() => {
        setCompanies(catParam === 'bank' && country === 'India' ? INDIA_BANKS : []);
        setLoading(false);
      });
  }, [catParam, country]);

  // Database companies will be used directly. Fallback is handled in the first useEffect.

  const sorted = [...companies].sort((a, b) => {
    if (sortBy === 'rating') return (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0);
    if (sortBy === 'reviews') {
      return (parseInt((b.totalReviews||'').replace(/\D/g,''))||0) - (parseInt((a.totalReviews||'').replace(/\D/g,''))||0);
    }
    return (a.companyName||'').localeCompare(b.companyName||'');
  });

  const filteredCountries = COUNTRIES.filter(c => c.toLowerCase().includes(countrySearch.toLowerCase()));

  return (
    <div style={{ background: '#f9fafb', minHeight: '80vh' }}>

      {/* ── Breadcrumb ── */}
      <div style={{ background: 'white', borderBottom: '1px solid #e5e7eb', padding: '10px 0' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px', fontSize: '0.82rem', color: '#6b7280' }}>
          <Link to="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Home</Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <Link to="/categories" style={{ color: '#6b7280', textDecoration: 'none' }}>All Categories</Link>
          <span style={{ margin: '0 6px' }}>›</span>
          <span style={{ color: '#111' }}>{catInfo.label}</span>
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>

        {/* ── Header ── */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '6px' }}>
            <h1 style={{ fontSize: 'clamp(1.5rem,3vw,2rem)', fontWeight: 800, color: '#111827', margin: 0 }}>
              Best in {catInfo.label}
            </h1>

            {/* Country Dropdown */}
            <div style={{ position: 'relative' }} ref={dropdownRef}>
              <button
                onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  background: 'white', border: '2px solid #111827',
                  borderRadius: '6px', padding: '6px 14px',
                  fontFamily: "'Syne',sans-serif", fontSize: '1.2rem', fontWeight: 700,
                  cursor: 'pointer', color: '#111827'
                }}
              >
                {country} <span style={{ fontSize: '0.7rem', marginTop: '2px' }}>▼</span>
              </button>

              {showCountryDropdown && (
                <div style={{
                  position: 'absolute', top: '110%', left: 0, zIndex: 999,
                  background: 'white', borderRadius: '10px', boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
                  width: '240px', maxHeight: '320px', overflow: 'hidden',
                  display: 'flex', flexDirection: 'column'
                }}>
                  <div style={{ padding: '10px 12px', borderBottom: '1px solid #f3f4f6' }}>
                    <input
                      autoFocus
                      type="text"
                      placeholder="Search country..."
                      value={countrySearch}
                      onChange={e => setCountrySearch(e.target.value)}
                      style={{
                        width: '100%', border: '1px solid #e5e7eb', borderRadius: '6px',
                        padding: '6px 10px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <div style={{ overflowY: 'auto', maxHeight: '250px' }}>
                    {filteredCountries.map(c => (
                      <div
                        key={c}
                        onClick={() => { setCountry(c); setShowCountryDropdown(false); setCountrySearch(''); }}
                        style={{
                          padding: '10px 16px', cursor: 'pointer', fontSize: '0.9rem',
                          background: country === c ? '#f0fdf4' : 'transparent',
                          color: country === c ? 'var(--green)' : '#374151',
                          fontWeight: country === c ? 600 : 400,
                          borderLeft: country === c ? '3px solid var(--green)' : '3px solid transparent',
                          transition: 'background 0.15s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                        onMouseLeave={e => e.currentTarget.style.background = country === c ? '#f0fdf4' : 'transparent'}
                      >{c}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <p style={{ color: '#6b7280', fontSize: '0.85rem', margin: 0 }}>
            How categories work ℹ️
          </p>
        </div>

        {/* ── Filter Bar ── */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            border: '1.5px solid #d1d5db', borderRadius: '20px', padding: '7px 16px',
            background: 'white', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', color: '#374151'
          }}>⚙ All filters</button>
          {['rating', 'reviews', 'name'].map(s => (
            <button key={s} onClick={() => setSortBy(s)} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              border: `1.5px solid ${sortBy === s ? 'var(--green)' : '#d1d5db'}`,
              borderRadius: '20px', padding: '7px 16px',
              background: sortBy === s ? '#f0fdf4' : 'white',
              cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem',
              color: sortBy === s ? 'var(--green)' : '#374151'
            }}>
              {s === 'rating' ? '★ Rating' : s === 'reviews' ? '💬 Reviews' : '🔤 Name'}
            </button>
          ))}
          <span style={{ marginLeft: 'auto', color: '#6b7280', fontSize: '0.85rem' }}>
            Companies ({sorted.length})
          </span>
        </div>

        {/* ── Two-Column Layout ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '28px', alignItems: 'start' }}>

          {/* ── Company List ── */}
          <div>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '80px', color: '#6b7280' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>⏳</div>
                <p>Loading {catInfo.label} companies in {country}...</p>
              </div>
            ) : sorted.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '80px', color: '#6b7280' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🔍</div>
                <p>No companies found for <strong>{catInfo.label}</strong> in {country}</p>
                <Link to="/" style={{ marginTop: '16px', display: 'inline-block', color: 'var(--green)', fontWeight: 600 }}>← Home</Link>
              </div>
            ) : sorted.map((comp, idx) => {
              const rating = parseFloat(comp.rating) || 0;
              const ratingColor = rating >= 4 ? '#00b67a' : rating >= 3 ? '#facc15' : rating >= 2 ? '#f97316' : '#ef4444';
              const name = (comp.companyName || '').split('\n')[0].trim();
              const reviews = (comp.totalReviews || '').replace('Reviews','').trim();

              return (
                <Link key={comp._id || idx} to={`/company?id=${comp._id || idx}`} style={{ textDecoration: 'none' }}>
                  <div style={{
                    display: 'flex', gap: '16px', padding: '20px 0',
                    borderBottom: '1px solid #e5e7eb', background: 'white',
                    marginBottom: '0', alignItems: 'flex-start',
                    padding: '20px 20px',
                    borderRadius: idx === 0 ? '12px 12px 0 0' : idx === sorted.length-1 ? '0 0 12px 12px' : '0',
                    border: '1px solid #e5e7eb',
                    marginBottom: idx < sorted.length - 1 ? '-1px' : '0',
                    position: 'relative', zIndex: 1, transition: 'all 0.15s'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.zIndex='2'; e.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,0.08)'; }}
                  onMouseLeave={e => { e.currentTarget.style.zIndex='1'; e.currentTarget.style.boxShadow=''; }}
                  >
                    {/* Logo */}
                    <div style={{
                      width: '56px', height: '56px', borderRadius: '10px', flexShrink: 0,
                      background: COLORS[idx % COLORS.length], display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontWeight: 700, fontSize: '1.1rem',
                      fontFamily: "'Syne',sans-serif"
                    }}>
                      {getInitials(name)}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#111827', marginBottom: '2px' }}>
                        {name}
                      </h3>
                      <p style={{ fontSize: '0.78rem', color: '#9ca3af', marginBottom: '6px' }}>
                        {comp.domain}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                        <Stars rating={comp.rating} />
                        <span style={{ fontWeight: 700, color: ratingColor, fontSize: '0.9rem' }}>{comp.rating}</span>
                        <span style={{ color: '#6b7280', fontSize: '0.82rem' }}>•</span>
                        <span style={{ color: '#00b67a', fontSize: '0.82rem', fontWeight: 600 }}>
                          {reviews} reviews
                        </span>
                      </div>
                      {/* Tag + Location */}
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{
                          border: '1px solid #d1d5db', borderRadius: '4px',
                          padding: '2px 10px', fontSize: '0.72rem', color: '#374151', fontWeight: 500
                        }}>{comp.tag || comp.category || catInfo.label}</span>
                        {comp.location && (
                          <span style={{ fontSize: '0.78rem', color: '#9ca3af' }}>
                            📍 {comp.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* ── Sidebar: Related Categories ── */}
          <div>
            <div style={{
              background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', padding: '20px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#111827', margin: 0 }}>Related categories</h3>
                <Link to="/categories" style={{ fontSize: '0.82rem', color: 'var(--green)', fontWeight: 600, textDecoration: 'none' }}>Show all</Link>
              </div>
              {RELATED_CATS.map((rc, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '10px 0', borderBottom: i < RELATED_CATS.length-1 ? '1px solid #f3f4f6' : 'none',
                  cursor: 'pointer'
                }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '8px',
                    background: '#f9fafb', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0
                  }}>🏦</div>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#111827' }}>{rc.label}</div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>↳ {rc.sub}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Write Review CTA */}
            <div style={{
              marginTop: '16px', background: 'var(--dark)', borderRadius: '12px',
              padding: '20px', textAlign: 'center'
            }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>✍️</div>
              <p style={{ color: 'white', fontWeight: 600, marginBottom: '12px', fontSize: '0.9rem' }}>
                Have experience with a {catInfo.label} company?
              </p>
              <Link to="/write-review" style={{
                display: 'block', background: 'var(--green)', color: 'white',
                borderRadius: '8px', padding: '10px', textDecoration: 'none',
                fontWeight: 700, fontSize: '0.85rem'
              }}>Write a Review</Link>
            </div>
          </div>

        </div>
      </div>

      {/* Close dropdown if click outside */}
      {showCountryDropdown && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 998 }}
          onClick={() => setShowCountryDropdown(false)}
        />
      )}
    </div>
  );
};

export default CategoryPage;
