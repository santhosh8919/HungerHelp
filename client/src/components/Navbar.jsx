import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { clearSession, getStoredUser } from "../auth";
import "./Navbar.css";

const links = [
  { to: "/about", label: "Our story" },
  { to: "/service", label: "How it works" },
  { to: "/contact", label: "Contact" },
];

export const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = getStoredUser();

  const closeMenu = () => setMenuOpen(false);
  const handleLogout = () => {
    clearSession();
    closeMenu();
    navigate("/");
  };

  return (
    <header className="site-header">
      <div className="nav-wrap container">
        <Link className="brand" to="/" onClick={closeMenu} aria-label="HungerHelp home">
          <span className="brand-mark" aria-hidden="true">h</span>
          <span className="brand-copy">
            <strong>HungerHelp</strong>
            <small>good food, shared</small>
          </span>
        </Link>
        <button
          className="nav-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
        <nav className={`site-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} onClick={closeMenu}>
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <NavLink to={user.role === "admin" ? "/admin" : user.role === "donor" ? "/doner" : "/receiver"} onClick={closeMenu}>
                My dashboard
              </NavLink>
              <button className="nav-logout" type="button" onClick={handleLogout}>Sign out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={closeMenu}>Log in</NavLink>
              <Link className="button button-primary nav-cta" to="/register" onClick={closeMenu}>
                Join the community <span aria-hidden="true">↗</span>
              </Link>
            </>
          )}
        </nav>
      </div>
      <span className="sr-only" aria-live="polite">{location.pathname}</span>
    </header>
  );
};
