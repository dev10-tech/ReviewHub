import { Link } from 'react-router-dom';

const LIVE_CATEGORIES = [
  { icon: '🏦', label: 'Banking',        cat: 'bank',      count: 23, color: '#00b67a' },
  { icon: '✈️', label: 'Travel',         cat: 'travel',    count: 27, color: '#3b82f6' },
  { icon: '🛡️', label: 'Insurance',      cat: 'insurance', count: 26, color: '#7c3aed' },
  { icon: '🚗', label: 'Car Dealers',    cat: 'car',       count: 20, color: '#f97316' },
  { icon: '🛋️', label: 'Furniture',      cat: 'furniture', count: 20, color: '#b45309' },
  { icon: '💎', label: 'Jewelry',        cat: 'jewelry',   count: 9,  color: '#ec4899' },
];

const Categories = () => {
  return (
    <div style={{ background: '#f9fafb', minHeight: '80vh' }}>
      {/* Hero */}
      <div style={{
        background: 'var(--dark)', color: 'white',
        padding: '60px 20px 50px', textAlign: 'center'
      }}>
        <h1 style={{ color: 'white', fontSize: 'clamp(1.8rem,4vw,2.6rem)', marginBottom: '12px' }}>
          Browse All Categories
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1rem' }}>
          Real companies, real reviews — scraped live from Trustpilot
        </p>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '48px 24px' }}>

        {/* Live Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: '#f0fdf4', border: '1px solid #bbf7d0',
          borderRadius: '20px', padding: '6px 16px', marginBottom: '32px'
        }}>
          <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#00b67a', animation: 'pulse 1.5s infinite' }}></span>
          <span style={{ color: '#15803d', fontWeight: 600, fontSize: '0.85rem' }}>
            Live data from MongoDB — {LIVE_CATEGORIES.reduce((a,c)=>a+c.count,0)} companies scraped
          </span>
        </div>

        {/* Category Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px,1fr))', gap: '20px' }}>
          {LIVE_CATEGORIES.map((cat) => (
            <Link key={cat.cat} to={`/category?cat=${cat.cat}`} style={{ textDecoration: 'none' }}>
              <div style={{
                background: 'white', borderRadius: '16px',
                border: '1.5px solid #e5e7eb', padding: '28px 24px',
                display: 'flex', alignItems: 'center', gap: '18px',
                transition: 'all 0.22s', cursor: 'pointer'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = cat.color;
                e.currentTarget.style.boxShadow = `0 6px 24px ${cat.color}22`;
                e.currentTarget.style.transform = 'translateY(-3px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#e5e7eb';
                e.currentTarget.style.boxShadow = '';
                e.currentTarget.style.transform = '';
              }}
              >
                {/* Icon circle */}
                <div style={{
                  width: '56px', height: '56px', borderRadius: '14px', flexShrink: 0,
                  background: cat.color + '18', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '1.8rem'
                }}>
                  {cat.icon}
                </div>

                {/* Info */}
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#111827', marginBottom: '4px' }}>
                    {cat.label}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                    {cat.count} companies
                  </p>
                </div>

                {/* Arrow */}
                <span style={{ color: cat.color, fontSize: '1.2rem', fontWeight: 700 }}>→</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Coming Soon Section */}
        <div style={{ marginTop: '48px' }}>
          <h3 style={{ color: '#9ca3af', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>
            Coming Soon
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {['Clothing','Fitness','Pets','Energy','Real Estate','Food','Healthcare','Software','Education','eCommerce','Telecom','Beauty','Mortgage','Crypto','Gaming','Legal','Sports'].map(c => (
              <span key={c} style={{
                background: 'white', border: '1px solid #e5e7eb',
                borderRadius: '8px', padding: '6px 14px',
                fontSize: '0.82rem', color: '#9ca3af', fontWeight: 500
              }}>{c}</span>
            ))}
          </div>
        </div>

      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
};

export default Categories;
