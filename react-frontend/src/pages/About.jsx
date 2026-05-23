import { Link } from 'react-router-dom';

const About = () => {
  return (
    <>
      <div className="page-hero" style={{ padding: '80px 20px' }}>
        <h1>We're ReviewHub</h1>
        <p>An open review platform empowering consumers to make smarter decisions and helping businesses grow through genuine feedback.</p>
      </div>

      <section className="section">
        <div className="container" style={{ maxWidth: '800px' }}>
          {/* Mission */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', marginBottom: '60px', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '2rem', marginBottom: '16px' }}>Our Mission</h2>
              <p style={{ color: '#6b7280', lineHeight: '1.8', marginBottom: '16px' }}>
                ReviewHub was founded with a simple but powerful idea: everyone deserves access to honest information when making purchasing decisions.
              </p>
              <p style={{ color: '#6b7280', lineHeight: '1.8' }}>
                We believe that open, transparent reviews create a healthier marketplace where good businesses thrive and consumers make better choices.
              </p>
            </div>
            <div style={{ background: 'var(--green-light)', borderRadius: '20px', padding: '32px', textAlign: 'center' }}>
              <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🌍</div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Open to everyone</h3>
              <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>Anyone can read and write reviews — no paywall, no gatekeeping.</p>
            </div>
          </div>



          {/* Values */}
          <h2 style={{ fontSize: '1.8rem', marginBottom: '24px' }}>Our Values</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {[
              { icon: '🔍', title: 'Transparency', desc: 'We are open about how we operate, how we handle data, and how reviews are moderated.' },
              { icon: '🤝', title: 'Trust', desc: 'We fight fake reviews and protect the integrity of every review on our platform.' },
              { icon: '🌱', title: 'Openness', desc: 'Our platform is free for consumers and any business can be reviewed — no discrimination.' },
              { icon: '💡', title: 'Innovation', desc: 'We continuously improve our platform with new tools to help consumers and businesses alike.' },
            ].map((v, i) => (
              <div key={i} style={{ border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <div style={{ fontSize: '1.8rem', marginBottom: '12px' }}>{v.icon}</div>
                <h3 style={{ marginBottom: '8px' }}>{v.title}</h3>
                <p style={{ fontSize: '0.88rem', color: '#6b7280', lineHeight: '1.7' }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default About;
