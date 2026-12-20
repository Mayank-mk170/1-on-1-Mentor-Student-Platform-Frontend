
import { Link } from "react-router-dom";
import { GraduationCap, Search, ChevronDown } from "lucide-react";

function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-container">

        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <GraduationCap size={29} />
          <span>MentorHub</span>
        </Link>

        {/* Search */}
        <div className="navbar-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search mentors..."
          />
        </div>

        {/* Navigation */}
        <nav className="navbar-links">
          <Link to="/">Home</Link>
          <a href="#mentors">Find a Mentor</a>
          <a href="#features">Features</a>
        </nav>

        {/* Authentication */}
        <div className="navbar-actions">

          <a href="#account" className="login-link">
            Login
          </a>

          <a href="#account" className="navbar-cta">
            Get Started
          </a>

          <button
            className="language-button"
            type="button"
            aria-label="Select language"
          >
            EN <ChevronDown size={14} />
          </button>

        </div>
      </div>
    </header>
  );
}

export default Navbar;
