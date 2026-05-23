import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-col">
          <div className="footer-logo">★ ReviewHub</div>
          <p>The trusted review platform open to everyone.</p>
        </div>
        <div className="footer-col">
          <h4>About</h4>
          <Link to="/about">About us</Link>
          <Link to="#">Jobs</Link>
          <Link to="#">Contact</Link>
          <Link to="/blog">Blog</Link>
          <Link to="#">Press</Link>
        </div>
        <div className="footer-col">
          <h4>Community</h4>
          <Link to="#">Trust in reviews</Link>
          <Link to="#">Help Center</Link>
          <Link to="/login">Log in</Link>
          <Link to="/signup">Sign up</Link>
        </div>
        <div className="footer-col">
          <h4>Businesses</h4>
          <Link to="/business">For Business</Link>
          <Link to="#">Products</Link>
          <Link to="#">Pricing</Link>
          <Link to="#">Business Login</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 ReviewHub, Inc. All rights reserved.</p>
        <div className="footer-legal">
          <Link to="#">Privacy Policy</Link>
          <Link to="#">Terms</Link>
          <Link to="#">Cookie Policy</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
