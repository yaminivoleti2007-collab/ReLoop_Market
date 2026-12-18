
import {
  Recycle,
  Leaf,
  ArrowRight,
  ShieldCheck,
  Package,
  Handshake,
  Search,
  Globe,
  CheckCircle
} from "lucide-react";

import "./LandingPage.css";

function LandingPage({ onLogin, onRegister }) {
  return (
    <div className="landing-page">

      {/* NAVBAR */}
      <nav className="landing-navbar">
        <div className="landing-logo">
          <div className="landing-logo-icon">
            <Recycle size={26} strokewidth={2.5}/>
          </div>
          <div>
            <h2>ReLoop</h2>
            <span>MARKET</span>
          </div>
        </div>

        <div className="landing-nav-links">
          <a href="#home">Home</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#materials">Materials</a>
          <a href="#about">About</a>
        </div>

        <div className="landing-nav-actions">
          <button className="landing-login" onClick={onLogin}>
            Login
          </button>
          <button className="landing-register" onClick={onRegister}>
            Get Started
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="landing-hero" id="home">

        <div className="hero-content">
          <span className="hero-tag">
            <Leaf size={16} />
            BUILDING A CIRCULAR ECONOMY
          </span>

          <h1>
            Turn Waste Into
            <span> Opportunity.</span>
          </h1>

          <p>
            ReLoop Market connects material suppliers with businesses
            looking for reusable resources. Give materials a second life
            and create a more sustainable future.
          </p>

          <div className="hero-buttons">
            <button onClick={onRegister} className="hero-primary">
              Join ReLoop Market
              <ArrowRight size={19} />
            </button>

            <button onClick={onLogin} className="hero-secondary">
              Explore Marketplace
            </button>
          </div>

          <div className="hero-trust">
            <ShieldCheck size={19} />
            <span>Connecting suppliers, buyers and verified businesses</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-circle"></div>

          <div className="hero-main-icon">
            <Recycle size={115} strokeWidth={1.4} />
          </div>

          <div className="floating-card floating-card-one">
            <Package size={22} />
            <div>
              <strong>Reusable Materials</strong>
              <span>Give resources another life</span>
            </div>
          </div>

          <div className="floating-card floating-card-two">
            <Leaf size={22} />
            <div>
              <strong>Sustainable Future</strong>
              <span>Reduce material waste</span>
            </div>
          </div>
        </div>

      </section>

      {/* FEATURES */}
      <section className="landing-features" id="about">
        <div className="landing-section-heading">
          <span>WHY RELOOP MARKET?</span>
          <h2>Making Material Reuse Easier</h2>
          <p>
            One marketplace. Multiple opportunities.
            A better way to reuse valuable materials.
          </p>
        </div>

        <div className="landing-feature-grid">

          <div className="landing-feature-card">
            <div className="feature-icon">
              <Package size={27} />
            </div>
            <h3>List Materials</h3>
            <p>
              Suppliers can list reusable materials with quantities,
              descriptions and transparent pricing.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="feature-icon">
              <Search size={27} />
            </div>
            <h3>Discover Resources</h3>
            <p>
              Buyers can explore available materials and find
              resources suitable for their businesses.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="feature-icon">
              <Handshake size={27} />
            </div>
            <h3>Connect and Exchange</h3>
            <p>
              Submit exchange requests, negotiate and coordinate
              material handovers.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="feature-icon">
              <ShieldCheck size={27} />
            </div>
            <h3>Verified Network</h3>
            <p>
              Network verifiers review supplier applications
              and reported material listings.
            </p>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="landing-how" id="how-it-works">
        <div className="landing-section-heading">
          <span>SIMPLE PROCESS</span>
          <h2>How ReLoop Market Works</h2>
          <p>Three simple steps to turn unused materials into opportunities.</p>
        </div>

        <div className="landing-steps">

          <div className="landing-step">
            <div className="step-number">01</div>
            <Package size={34} />
            <h3>Suppliers List</h3>
            <p>
              Suppliers add reusable materials, quantity,
              location and price.
            </p>
          </div>

          <div className="step-arrow">
            <ArrowRight size={27} />
          </div>

          <div className="landing-step">
            <div className="step-number">02</div>
            <Search size={34} />
            <h3>Buyers Discover</h3>
            <p>
              Buyers browse available resources and
              send exchange requests.
            </p>
          </div>

          <div className="step-arrow">
            <ArrowRight size={27} />
          </div>

          <div className="landing-step">
            <div className="step-number">03</div>
            <Handshake size={34} />
            <h3>Exchange Materials</h3>
            <p>
              Suppliers and buyers coordinate exchanges
              and record handovers.
            </p>
          </div>

        </div>
      </section>

      {/* MATERIAL CATEGORIES */}
      <section className="landing-materials" id="materials">
        <div className="landing-section-heading">
          <span>REUSE MORE, WASTE LESS</span>
          <h2>Materials That Matter</h2>
          <p>
            A marketplace for reusable resources across different industries.
          </p>
        </div>

        <div className="material-category-grid">
          <div className="material-category">
            <span>♻️</span>
            <h3>Plastic</h3>
            <p>Reusable plastic materials</p>
          </div>

          <div className="material-category">
            <span>🔩</span>
            <h3>Metal</h3>
            <p>Recoverable metal resources</p>
          </div>

          <div className="material-category">
            <span>📦</span>
            <h3>Paper</h3>
            <p>Paper and cardboard materials</p>
          </div>

          <div className="material-category">
            <span>🍾</span>
            <h3>Glass</h3>
            <p>Reusable glass resources</p>
          </div>

          <div className="material-category">
            <span>🧵</span>
            <h3>Textile</h3>
            <p>Fabric and textile waste</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="landing-cta">
        <div>
          <span>BE PART OF THE CHANGE</span>
          <h2>Let's Give Materials a Second Life.</h2>
          <p>
            Join a growing network that believes resources should
            be reused, not wasted.
          </p>

          <button onClick={onRegister}>
            Get Started Today
            <ArrowRight size={19} />
          </button>
        </div>

        <div className="cta-icon">
          <Globe size={95} />
          <CheckCircle size={34} />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="footer-brand">
          <Recycle size={23} />
          <strong>ReLoop Market</strong>
        </div>

        <p>Give materials a second life. Build a sustainable future.</p>

        <span>© 2026 ReLoop Market. All rights reserved.</span>
      </footer>

    </div>
  );
}

export default LandingPage;
