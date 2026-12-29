import { Link } from "react-router-dom";
import "./Footer.css";

export const Footer = () => (
  <footer className="site-footer">
    <div className="container footer-main">
      <div className="footer-brand">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">h</span>
          <span className="brand-copy">
            <strong>HungerHelp</strong>
            <small>good food, shared</small>
          </span>
        </Link>
        <p>Making it easier for good food to find the people who need it.</p>
      </div>
      <div className="footer-links">
        <span>Explore</span>
        <Link to="/about">Our story</Link>
        <Link to="/service">How it works</Link>
        <Link to="/contact">Get in touch</Link>
      </div>
      <div className="footer-note">
        <span>Small acts. Big impact.</span>
        <p>Share what you can. Find what your community needs.</p>
      </div>
    </div>
    <div className="container footer-bottom">
      <span>© {new Date().getFullYear()} HungerHelp</span>
      <span>Built for a more generous food system.</span>
    </div>
  </footer>
);
