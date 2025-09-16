import React from 'react';
import { Heart, FileText } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-content">
                    {/* Company Info */}
                    <div className="footer-section">
                        <div className="footer-logo">
                            <FileText size={24} color="#667eea" />
                            <h4>KYC Dashboard</h4>
                        </div>
                        <p className="footer-description">
                            Comprehensive customer analytics and revenue tracking system for efficient KYC management.
                        </p>
                    </div>
                </div>

                {/* Footer Bottom */}
                <div className="footer-bottom">
                    <div className="footer-copyright">
                        <p>&copy; 2024 KYC Dashboard. All rights reserved.</p>
                    </div>

                    <div className="footer-made-by">
                        <p>
                            Made with <Heart size={16} color="#ef4444" fill="#ef4444" /> by <strong>Yuvraj</strong>
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;