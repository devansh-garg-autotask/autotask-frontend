// src/Home.js
import React from "react";
import { Link } from "react-router-dom";
import "./App.css";

function Home() {
  return (
    <div className="app">
      <header className="header">
        <div className="logo">AutoTask</div>
        {/* <nav className="nav">
          <a href="#">Features</a>
          <a href="#">Pricing</a>
          <a href="#">Docs</a>
          <a href="#">Contact</a>
        </nav> */}
        <Link to="/login">
          <button className="login-btn">Login</button>
        </Link>
      </header>

      <section className="hero">
        <h1>Automate Daily Reports in Seconds</h1>
        <p>
          AutoTask connects with your JIRA or task manager to send daily summaries—no code required.
        </p>
        <button className="cta-btn">Get Started Free</button>
      </section>

      <section className="features">
        <h2>Why Use AutoTask?</h2>
        <div className="feature-grid">
          <div className="feature-card">
            <h3>⚡ Instant Setup</h3>
            <p>Connect with JIRA or Asana in under a minute.</p>
          </div>
          <div className="feature-card">
            <h3>📩 Auto Reports</h3>
            <p>Daily summaries of tasks delivered to your inbox.</p>
          </div>
          <div className="feature-card">
            <h3>🔐 Secure & Reliable</h3>
            <p>256-bit encryption with OAuth-secure connections.</p>
          </div>
        </div>
      </section>

      <footer className="footer">
        &copy; 2025 AutoTask Inc. • <a href="#">Privacy</a> • <a href="#">Terms</a>
      </footer>
    </div>
  );
}

export default Home;
