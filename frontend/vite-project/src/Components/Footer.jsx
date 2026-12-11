import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import './Footer.css';

function Footer({ user }) {
  let currentYear = new Date().getFullYear();
  let isAdmin = user && user.role === 'admin';

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand-block">
          <Link to="/" className="footer-brand">
            <span className="footer-brand-mark">
              <Leaf size={16} />
            </span>
            <span>Neutrifying</span>
          </Link>
          <p className="footer-tagline">
            Calm, accurate nutrition lookup and daily meal tracking built for everyday balance.
          </p>
        </div>

        <div className="footer-links-group">
          <div className="footer-column">
            <h4 className="footer-heading">Explore</h4>
            <Link to="/" className="footer-link">
              Home
            </Link>
            <Link to="/foods" className="footer-link">
              Food Library
            </Link>
            <Link to="/track" className="footer-link">
              Daily Track
            </Link>
            {user && (
              <Link to="/profile" className="footer-link">
                My Profile
              </Link>
            )}
            {isAdmin && (
              <Link to="/users" className="footer-link">
                Members
              </Link>
            )}
          </div>

          <div className="footer-column">
            <h4 className="footer-heading">Account</h4>
            {user ? (
              <>
                <Link to="/profile" className="footer-link">
                  {user.email}
                </Link>
                <span className="footer-meta">Account: {user.role}</span>
              </>
            ) : (
              <Link to="/auth" className="footer-link">
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>© {currentYear} Neutrifying. All rights reserved.</span>
          <span className="footer-bottom-note">
            Thoughtful nutrition tracking built around real whole foods.
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
