import React from 'react';
import { FileText, Users, BarChart3 } from 'lucide-react';

const Header = () => {
  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          {/* Left Logo + Title */}
          <div className="logo">
            <FileText size={32} color="#667eea" />
            <h1>KYC Dashboard</h1>
          </div>

          {/* Center Logo */}
          <div className="header-logo-center">
            <img 
              src="/LOGO.png"   // ✅ Correct usage for public folder
              alt="KYC Dashboard Logo"
              className="header-logo-image"
              onError={(e) => {
                e.target.src = '/LOGO.png'; // fallback to same logo
              }}
            />
          </div>

          {/* Navigation */}
          <nav>
            <ul className="nav-links">
              <li>
                <a href="#upload">
                  <Users size={18} />
                  Upload Data
                </a>
              </li>
              <li>
                <a href="#analytics">
                  <BarChart3 size={18} />
                  Analytics
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
