import { Link } from 'react-router-dom';

const businessStyles = `
  .pricing-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:24px; margin-top:40px; }
  .pricing-card { border:1px solid var(--border); border-radius:20px; padding:32px; text-align:center; background:white; transition:all 0.25s; }
  .pricing-card:hover { box-shadow:var(--shadow-lg); transform:translateY(-4px); border-color:var(--green); }
  .pricing-card.featured { background:var(--dark); border-color:var(--green); color:white; }
  .pricing-card.featured .plan-name { color:var(--green); }
  .pricing-card.featured .plan-price { color:white; }
  .pricing-card.featured .plan-desc { color:rgba(255,255,255,0.6); }
  .pricing-card.featured li { color:rgba(255,255,255,0.8); }
  .plan-name { font-size:0.85rem; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; color:var(--green); margin-bottom:12px; }
  .plan-price { font-family:'Syne',sans-serif; font-size:2.8rem; font-weight:800; color:var(--dark); line-height:1; }
  .plan-price span { font-size:1rem; font-weight:400; color:#9ca3af; }
  .plan-desc { font-size:0.85rem; color:#6b7280; margin:12px 0 24px; }
  .plan-features { list-style:none; text-align:left; margin-bottom:28px; padding:0; }
  .plan-features li { padding:8px 0; font-size:0.88rem; border-bottom:1px solid rgba(0,0,0,0.05); display:flex; gap:8px; align-items:center; }
  .plan-features li::before { content:"✓"; color:var(--green); font-weight:700; flex-shrink:0; }
  .feature-row { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:32px; padding:48px 0; }
  .feature-item { text-align:center; }
  .feature-icon { font-size:2.5rem; margin-bottom:16px; }
  .feature-item h3 { font-size:1.1rem; margin-bottom:8px; }
  .feature-item p { font-size:0.88rem; color:#6b7280; line-height:1.7; }
`;

const Business = () => {
  return (
    <>
      <style>{businessStyles}</style>

      {/* Hero */}
      <section style={{ background: 'var(--dark)', padding: '80px 20px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="hero-bg-shapes">
          <div className="shape shape1"></div>
          <div className="shape shape2"></div>
        </div>
        <div style={{ position: 'relative', maxWidth: '700px', margin: '0 auto' }}>
          <div className="hero-badge">🚀 Join 350,000+ businesses on ReviewHub</div>
          <h1 style={{ color: 'white', fontSize: 'clamp(2rem,5vw,3.5rem)', margin: '20px 0', lineHeight: '1.15' }}>
            Grow your business with<br /><span className="gradient-text">the power of reviews</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.1rem', marginBottom: '36px' }}>
            Collect genuine customer feedback, build trust, and turn happy customers into your best marketing.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/signup" className="btn-solid large">Get started free</Link>
            <a href="#pricing" className="btn-ghost large">See pricing</a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section" style={{ background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 48px' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '12px' }}>Everything you need to build trust</h2>
            <p style={{ color: '#6b7280' }}>ReviewHub gives businesses the tools to collect, manage and showcase customer reviews at scale.</p>
          </div>
          <div className="feature-row">
            {[
              { icon: '📥', title: 'Collect Reviews', desc: 'Send automated review invitations by email after every purchase. Increase review volume effortlessly.', link: '/write-review', linkText: 'Write a Review →' },
              { icon: '📊', title: 'Analytics Dashboard', desc: 'Track your ratings, sentiment trends and competitor benchmarks in one powerful dashboard.', link: '/analytics', linkText: 'View Dashboard →' },
              { icon: '💬', title: 'Reply to Reviews', desc: 'Respond to both positive and negative reviews publicly to show customers you care.', link: '/write-review', linkText: 'See Reviews →' },
              { icon: '🏷️', title: 'Verified Badge', desc: 'Display your TrustScore and verified badge on your website to increase conversions.', link: '/signup', linkText: 'Get Verified →' },
              { icon: '🔗', title: 'Widgets & API', desc: 'Embed review widgets on your site or integrate via API to pull reviews into any platform.', link: '/analytics', linkText: 'Explore API →' },
              { icon: '🛡️', title: 'Review Protection', desc: 'Our fraud detection system ensures only genuine, verified reviews are published.', link: '/about', linkText: 'Learn More →' },
            ].map((f, i) => (
              <div key={i} className="feature-item" style={{ cursor: 'pointer' }}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
                <Link to={f.link} style={{ color: 'var(--green)', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', display: 'inline-block', marginTop: '8px' }}>
                  {f.linkText}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="section" id="pricing">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '500px', margin: '0 auto 8px' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '12px' }}>Simple, transparent pricing</h2>
            <p style={{ color: '#6b7280' }}>Start free and scale as you grow. No hidden fees.</p>
          </div>
          <div className="pricing-grid">
            <div className="pricing-card">
              <div className="plan-name">Starter</div>
              <div className="plan-price">Free <span>/mo</span></div>
              <div className="plan-desc">Perfect for small businesses getting started</div>
              <ul className="plan-features">
                <li>Up to 100 reviews/month</li>
                <li>Basic analytics</li>
                <li>ReviewHub profile page</li>
                <li>Email support</li>
              </ul>
              <Link to="/signup" className="btn-full" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', padding: '12px', background: 'var(--green)', borderRadius: '10px', color: 'white', fontWeight: 700 }}>Get started free</Link>
            </div>
            <div className="pricing-card featured">
              <div className="plan-name">Growth</div>
              <div className="plan-price">$49 <span>/mo</span></div>
              <div className="plan-desc">For growing businesses that need more power</div>
              <ul className="plan-features">
                <li>Unlimited reviews</li>
                <li>Advanced analytics</li>
                <li>Review invitations via email</li>
                <li>Reply to reviews</li>
                <li>Website widgets</li>
                <li>Priority support</li>
              </ul>
              <Link to="/signup" className="btn-full" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', padding: '12px', background: 'var(--green)', borderRadius: '10px', color: 'white', fontWeight: 700 }}>Start 14-day trial</Link>
            </div>
            <div className="pricing-card">
              <div className="plan-name">Enterprise</div>
              <div className="plan-price">Custom</div>
              <div className="plan-desc">For large teams with complex needs</div>
              <ul className="plan-features">
                <li>Everything in Growth</li>
                <li>API access</li>
                <li>Multi-location support</li>
                <li>Custom integrations</li>
                <li>Dedicated account manager</li>
                <li>SLA guarantee</li>
              </ul>
              <Link to="#" className="btn-full" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', padding: '12px', background: '#374151', borderRadius: '10px', color: 'white', fontWeight: 700 }}>Contact sales</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Business;
