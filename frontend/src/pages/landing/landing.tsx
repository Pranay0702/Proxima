import React from "react";
import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import ScrollMorphHero from "./scroll-morph-hero";
import "./landing.css";

export default function Landing() {
    const token = localStorage.getItem("token");
    const currentUser = localStorage.getItem("currentUser");
    const isLoggedIn = token && currentUser;

    return (
        <div className="landing-page-wrapper">
            {/* Header */}
            <header className="landing-header">
                <div className="landing-header-content">
                    <div className="landing-logo">
                        <Compass className="landing-logo-icon" />
                        <span className="landing-logo-text">Proxima</span>
                    </div>
                    <nav className="landing-nav">
                        {isLoggedIn ? (
                            <Link to="/home" className="landing-btn landing-btn-primary">
                                Go to Feed
                            </Link>
                        ) : (
                            <>
                                <Link to="/login" className="landing-btn landing-btn-secondary">
                                    Sign In
                                </Link>
                                <Link to="/register" className="landing-btn landing-btn-primary">
                                    Join Now
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            {/* Scroll Morph Hero Container */}
            <main className="landing-hero-section">
                <ScrollMorphHero />
            </main>

            {/* Bottom Footer Overlay */}
            <div className="landing-footer-overlay">
                <div className="landing-footer-content">
                    <span>© 2026 Proxima. Crafted for developers & professionals.</span>
                </div>
            </div>
        </div>
    );
}
