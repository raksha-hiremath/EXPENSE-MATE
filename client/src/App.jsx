
import { useState } from 'react';
import './App.css';

import { useAuth } from './context/AuthContext';
import Auth from './components/Auth';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Budget from './pages/Budget';
import SavingsGoals from './pages/SavingsGoals';
import RecurringExpenses from './pages/RecurringExpenses';

function App() {
  const { user, logout } = useAuth();

  const [page, setPage] = useState(user ? 'dashboard' : 'home');
  const [menuOpen, setMenuOpen] = useState(false);

  const goToPage = (nextPage) => {
    setPage(nextPage);
    setMenuOpen(false);
  };

  const openAuth = () => {
    goToPage('auth');
  };

  const handleLogout = () => {
    logout();
    goToPage('home');
  };

  // AUTHENTICATION PAGE
  if (!user && page === 'auth') {
    return (
      <Auth
        onSuccess={() => goToPage('dashboard')}
        onBack={() => goToPage('home')}
      />
    );
  }

  // LOGGED-IN APPLICATION
  if (user) {
    return (
      <div className="app">

        <nav className="navbar app-navbar">

          <button
            className="logo logo-button"
            onClick={() => goToPage('dashboard')}
          >
            Expense<span>Mate.</span>
          </button>

          <button
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? '✕' : '☰'}
          </button>

          <div className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>

            <button
              className={page === 'dashboard' ? 'nav-active' : ''}
              onClick={() => goToPage('dashboard')}
            >
              Dashboard
            </button>

            <button
              className={page === 'expenses' ? 'nav-active' : ''}
              onClick={() => goToPage('expenses')}
            >
              Expenses
            </button>

            <button
              className={page === 'budget' ? 'nav-active' : ''}
              onClick={() => goToPage('budget')}
            >
              Budget
            </button>

            <button
              className={page === 'savings' ? 'nav-active' : ''}
              onClick={() => goToPage('savings')}
            >
              Savings Goals
            </button>

            <button
              className={page === 'recurring' ? 'nav-active' : ''}
              onClick={() => goToPage('recurring')}
            >
              Recurring Expenses
            </button>

            <span className="nav-user">
              Welcome, {user.name}
            </span>

            <button
              className="nav-logout"
              onClick={handleLogout}
            >
              Log out
            </button>

          </div>
        </nav>

        <main className="app-main">
          {page === 'dashboard' && <Dashboard />}
          {page === 'expenses' && <Expenses />}
          {page === 'budget' && <Budget />}
          {page === 'savings' && <SavingsGoals />}
          {page === 'recurring' && <RecurringExpenses />}
        </main>

        <footer className="footer app-footer">
          <p>© 2026 ExpenseMate. Personal finance made simple.</p>
        </footer>

      </div>
    );
  }

  // PUBLIC LANDING PAGE
  return (
    <div className="app landing-page">

      {/* NAVIGATION */}

      <nav className="navbar landing-navbar">

        <a href="#home" className="logo">
          Expense<span>Mate.</span>
        </a>

        <button
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <div className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>

          <a href="#home" onClick={() => setMenuOpen(false)}>
            Home
          </a>

          <a href="#features" onClick={() => setMenuOpen(false)}>
            Features
          </a>

          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
            How it works
          </a>

          <button
            className="landing-login"
            onClick={openAuth}
          >
            Log in
          </button>

          <button
            className="landing-signup"
            onClick={openAuth}
          >
            Get started
            <span>→</span>
          </button>

        </div>
      </nav>

      {/* HERO SECTION */}

      <section className="hero-section" id="home">

        <div className="hero-inner">

          <div className="hero-content">

            <div className="hero-label">
              <span className="hero-label-dot" />
              PERSONAL FINANCE, MADE CLEARER
            </div>

            <h1>
              Make your money
              <br />
              work <span>smarter.</span>
            </h1>

            <p className="hero-description">
              Take control of your spending, stay within your
              budget and build healthier financial habits.
              Everything you need to understand your money,
              all in one place.
            </p>

            <div className="hero-buttons">

              <button
                className="primary-btn"
                onClick={openAuth}
              >
                Get started
                <span>→</span>
              </button>

              <a href="#features" className="secondary-btn">
                Explore features
              </a>

            </div>

            <div className="hero-trust">

              <div className="trust-mark">
                <span>✓</span>
              </div>

              <p>
                Simple expense tracking.
                <strong> Better financial decisions.</strong>
              </p>

            </div>

          </div>

          {/* DASHBOARD PREVIEW */}

          <div className="hero-visual">

            <div className="visual-glow" />

            <div className="preview-card">

              <div className="preview-topbar">

                <div>
                  <span className="preview-eyebrow">
                    YOUR FINANCIAL OVERVIEW
                  </span>

                  <h2>Monthly snapshot</h2>
                </div>

                <div className="preview-avatar">EM</div>

              </div>

              <div className="preview-balance">

                <span>Total monthly budget</span>

                <strong>₹30,000</strong>

                <div className="preview-spending-row">
                  <span>Spent so far</span>
                  <strong>₹12,450</strong>
                </div>

                <div className="preview-progress">
                  <div />
                </div>

                <div className="preview-progress-labels">
                  <span>41.5% used</span>
                  <span>58.5% remaining</span>
                </div>

              </div>

              <div className="preview-stats">

                <div className="preview-stat">
                  <span className="preview-stat-icon spent-icon">↗</span>
                  <div>
                    <span>Amount spent</span>
                    <strong>₹12,450</strong>
                  </div>
                </div>

                <div className="preview-stat">
                  <span className="preview-stat-icon remaining-icon">✓</span>
                  <div>
                    <span>Remaining</span>
                    <strong>₹17,550</strong>
                  </div>
                </div>

              </div>

              <div className="preview-activity">

                <div className="preview-activity-heading">
                  <strong>Spending activity</strong>
                  <span>Sample overview</span>
                </div>

                <div className="preview-chart">

                  <div style={{ height: '42%' }} />
                  <div style={{ height: '65%' }} />
                  <div style={{ height: '48%' }} />
                  <div style={{ height: '82%' }} />
                  <div style={{ height: '58%' }} />
                  <div style={{ height: '95%' }} />
                  <div style={{ height: '70%' }} />

                </div>

                <div className="preview-chart-labels">
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                  <span>Sun</span>
                </div>

              </div>

            </div>

            <div className="floating-note">
              <span className="floating-note-icon">✓</span>
              <div>
                <strong>Stay on track</strong>
                <span>Know where your money goes</span>
              </div>
            </div>

          </div>

        </div>

        <div className="hero-bottom-line">
          <span>TRACK</span>
          <span className="hero-line" />
          <span>PLAN</span>
          <span className="hero-line" />
          <span>GROW</span>
        </div>

      </section>

      {/* FEATURES */}

      <section className="features-section" id="features">

        <div className="section-heading">

          <p className="section-eyebrow">WHAT YOU CAN DO</p>

          <h2>
            Your finances, <span>under control.</span>
          </h2>

          <p className="section-description">
            Bring your everyday money management into one
            organized workspace.
          </p>

        </div>

        <div className="feature-grid">

          <article className="feature-card">

            <div className="feature-icon">01</div>

            <span className="feature-tag">TRACK</span>

            <h3>Track every expense</h3>

            <p>
              Record your daily transactions, organize
              spending by category and keep your expenses
              easy to understand.
            </p>

            <span className="feature-arrow">↗</span>

          </article>

          <article className="feature-card">

            <div className="feature-icon">02</div>

            <span className="feature-tag">ANALYZE</span>

            <h3>Understand your spending</h3>

            <p>
              View your spending patterns through visual
              summaries, category breakdowns and monthly
              financial insights.
            </p>

            <span className="feature-arrow">↗</span>

          </article>

          <article className="feature-card">

            <div className="feature-icon">03</div>

            <span className="feature-tag">PLAN</span>

            <h3>Manage your budgets</h3>

            <p>
              Set monthly spending limits and monitor how
              much of your budget you have used.
            </p>

            <span className="feature-arrow">↗</span>

          </article>

          <article className="feature-card">

            <div className="feature-icon">04</div>

            <span className="feature-tag">IMPROVE</span>

            <h3>Build better habits</h3>

            <p>
              Use your financial information to make
              thoughtful spending decisions and develop
              healthier money habits.
            </p>

            <span className="feature-arrow">↗</span>

          </article>

        </div>

      </section>

      {/* HOW IT WORKS */}

      <section className="how-section" id="how-it-works">

        <div className="section-heading">

          <p className="section-eyebrow">GETTING STARTED</p>

          <h2>
            A clearer picture of your money
            <span> in four steps.</span>
          </h2>

          <p className="section-description">
            Managing your finances doesn't have to be complicated.
          </p>

        </div>

        <div className="steps">

          {[
            {
              number: '01',
              title: 'Create your account',
              description: 'Sign in securely using your email or phone number.'
            },
            {
              number: '02',
              title: 'Add your expenses',
              description: 'Record transactions and organize your spending.'
            },
            {
              number: '03',
              title: 'Set your budget',
              description: 'Decide how much you want to spend each month.'
            },
            {
              number: '04',
              title: 'Review your progress',
              description: 'Use your dashboard to understand your finances.'
            }
          ].map((step) => (

            <article className="step" key={step.number}>

              <div className="step-number">
                {step.number}
              </div>

              <h3>{step.title}</h3>

              <p>{step.description}</p>

            </article>

          ))}

        </div>

      </section>

      {/* CALL TO ACTION */}

      <section className="cta-section">

        <div className="cta-content">

          <p className="section-eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>

          <h2>
            Make every rupee
            <span> count.</span>
          </h2>

          <p>
            Start understanding your spending and take
            a more confident approach to managing money.
          </p>

          <button
            className="cta-btn"
            onClick={openAuth}
          >
            Get started with ExpenseMate
            <span>→</span>
          </button>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="footer landing-footer">

        <div className="footer-main">

          <a href="#home" className="logo">
            Expense<span>Mate.</span>
          </a>

          <p>
            A simpler way to track, plan and understand your money.
          </p>

          <button
            className="footer-top-link"
            onClick={() => window.scrollTo({
              top: 0,
              behavior: 'smooth'
            })}
          >
            Back to top ↑
          </button>

        </div>

        <div className="footer-bottom">
          <p>© 2026 ExpenseMate. All rights reserved.</p>
          <span>Personal finance made simple.</span>
        </div>

      </footer>

    </div>
  );
}

export default App;
