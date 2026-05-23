import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const savedUser = localStorage.getItem('reviewhub_user');
  const user = savedUser ? JSON.parse(savedUser) : null;

  const handleLogout = () => {
    localStorage.removeItem('reviewhub_user');
    window.location.href = '/';
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const doSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <nav className="navbar">
      <div className="nav-inner" style={{ gap: '12px' }}>
        {/* Logo */}
        <Link to="/" className="logo" style={{ flexShrink: 0 }}>
          <span className="logo-star">★</span> ReviewHub
        </Link>

        {/* Nav Links */}
        {user && (
          <div className="nav-links">
            <Link to="/categories">Categories</Link>
            <Link to="/write-review">Write a Review</Link>
            <Link to="/analytics">Analytics</Link>
            <Link to="/business">For Businesses</Link>
          </div>
        )}

        {/* Search Bar */}
        {user && (
          <div style={{
            display: 'flex', alignItems: 'center',
            background: 'rgba(255,255,255,0.08)',
            border: '1.5px solid rgba(255,255,255,0.15)',
            borderRadius: '10px', overflow: 'hidden',
            flex: '1', maxWidth: '260px',
          }}>
            <input
              type="text"
              placeholder="🔍 Search companies..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              style={{
                background: 'transparent', border: 'none', outline: 'none',
                color: 'white', padding: '8px 12px', fontSize: '0.85rem', flex: 1,
              }}
            />
            {searchQuery && (
              <button onClick={doSearch} style={{
                background: 'var(--green)', border: 'none', cursor: 'pointer',
                padding: '8px 12px', color: 'white', fontSize: '0.8rem', fontWeight: 700,
              }}>Go</button>
            )}
          </div>
        )}

        {/* Auth */}
        <div className="nav-actions" style={{ flexShrink: 0 }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                background: 'rgba(0,182,122,0.15)', borderRadius: '20px',
                padding: '6px 14px', border: '1px solid rgba(0,182,122,0.3)'
              }}>
                <div style={{
                  width: '26px', height: '26px', borderRadius: '50%',
                  background: 'var(--green)', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '0.78rem'
                }}>
                  {user.name ? user.name[0].toUpperCase() : '?'}
                </div>
                <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'white' }}>{user.name}</span>
              </div>
              <button onClick={handleLogout} className="btn-ghost" style={{ cursor: 'pointer' }}>
                Log out
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/signup" className="btn-solid">Sign up</Link>
            </>
          )}
        </div>

        <button className="hamburger" onClick={() => setIsMenuOpen(!isMenuOpen)}>☰</button>
      </div>

      {/* Mobile Menu */}
      <div className="mobile-menu" style={{ display: isMenuOpen ? 'flex' : 'none', flexDirection: 'column' }}>
        {user && (
          <>
            <div style={{ padding: '10px 16px' }}>
              <div style={{
                display: 'flex', background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', overflow: 'hidden'
              }}>
                <input
                  type="text" placeholder="🔍 Search..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearch}
                  style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'white', padding: '10px 12px', fontSize: '0.9rem' }}
                />
                <button onClick={doSearch} style={{ background: 'var(--green)', border: 'none', padding: '10px 14px', color: 'white', fontWeight: 700, cursor: 'pointer' }}>→</button>
              </div>
            </div>
            <Link to="/categories" onClick={() => setIsMenuOpen(false)}>Categories</Link>
            <Link to="/write-review" onClick={() => setIsMenuOpen(false)}>Write a Review</Link>
            <Link to="/analytics" onClick={() => setIsMenuOpen(false)}>Analytics</Link>
            <Link to="/business" onClick={() => setIsMenuOpen(false)}>For Businesses</Link>
          </>
        )}
        {user ? (
          <>
            <span style={{ padding: '10px 20px', color: 'var(--green)', fontWeight: 600 }}>👤 {user.name}</span>
            <button onClick={handleLogout} style={{ background: 'none', border: 'none', textAlign: 'left', padding: '10px 20px', cursor: 'pointer', color: '#ef4444', fontWeight: 600 }}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login" onClick={() => setIsMenuOpen(false)}>Log in</Link>
            <Link to="/signup" onClick={() => setIsMenuOpen(false)}>Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
