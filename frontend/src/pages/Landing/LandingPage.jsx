import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { awarenessService } from "../../services/awarenessService";
import { marketplaceService } from "../../services/marketplaceService";
import {
  FaRecycle, FaMapMarkerAlt, FaGift, FaShieldAlt,
  FaArrowRight, FaPlay, FaNewspaper, FaImage, FaVideo,
  FaRupeeSign, FaCoins, FaShoppingCart
} from "react-icons/fa";
import "./Landing.css";

const FEATURES = [
  { icon: <FaMapMarkerAlt />, title: "Locate Centers", desc: "Find verified e-waste collection facilities near you with our interactive map." },
  { icon: <FaRecycle />, title: "Easy Recycling", desc: "Schedule a pickup or drop-off in minutes. Track your request in real-time." },
  { icon: <FaGift />, title: "Earn Rewards", desc: "Get reward points for every item you recycle. Redeem them for exciting benefits." },
  { icon: <FaShieldAlt />, title: "Certified Disposal", desc: "All our partner facilities follow certified eco-friendly disposal standards." },
];

const TYPE_ICON = { BLOG: <FaNewspaper />, IMAGE: <FaImage />, VIDEO: <FaVideo /> };

function stripHtml(html) {
  if (!html) return "";
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
}

export default function LandingPage() {
  const [posts, setPosts] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [aData, pData] = await Promise.all([
          awarenessService.getPublishedPosts(),
          marketplaceService.getProducts(),
        ]);
        setPosts(aData.posts || []);
        setProducts(pData.products || []);
      } catch {} finally { setLoading(false); }
    };
    fetchData();
  }, []);

  return (
    <div className="landing">
      {/* ── Navbar ── */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="landing-brand"><FaRecycle /> EcoRecycle</Link>
          <div className="landing-nav-links">
            <a href="#features">Features</a>
            <Link to="/awareness">Awareness</Link>
            <Link to="/login" className="landing-cta-sm">Sign In</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-glow hero-glow--1" />
        <div className="hero-glow hero-glow--2" />
        <div className="hero-content">
          <span className="hero-chip"><FaRecycle /> E-Waste Management Platform</span>
          <h1 className="hero-title">
            Recycle Responsibly.<br />
            <span className="hero-gradient">Save The Planet.</span>
          </h1>
          <p className="hero-subtitle">
            Join thousands of eco-conscious citizens. Dispose of your electronic waste safely, track your contribution, and earn rewards while making a real difference.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="hero-btn hero-btn--primary">
              Get Started <FaArrowRight />
            </Link>
            <Link to="/login" className="hero-btn hero-btn--ghost">
              Sign In
            </Link>
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><span className="hero-stat-val">1,200+</span><span className="hero-stat-label">Items Recycled</span></div>
            <div className="hero-stat-divider" />
            <div className="hero-stat"><span className="hero-stat-val">50+</span><span className="hero-stat-label">Collection Centers</span></div>
            <div className="hero-stat-divider" />
            <div className="hero-stat"><span className="hero-stat-val">800+</span><span className="hero-stat-label">Active Users</span></div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="features-section" id="features">
        <div className="section-container">
          <span className="section-chip">Why Choose Us</span>
          <h2 className="section-title">Everything You Need for Responsible E-Waste Disposal</h2>
          <div className="features-grid">
            {FEATURES.map((f, i) => (
              <div className="feature-card" key={i}>
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Awareness ── */}
      <section className="awareness-section" id="awareness">
        <div className="section-container">
          <span className="section-chip">Learn &amp; Act</span>
          <h2 className="section-title">E-Waste Awareness</h2>
          <div className="section-header-row">
            <p className="section-subtitle">Stay informed about the impact of electronic waste and how you can help.</p>
            {posts.length > 0 && <Link to="/awareness" className="view-all-link">View All Content <FaArrowRight /></Link>}
          </div>

          {loading ? (
            <div className="awareness-loading">
              <div className="btn-spinner" style={{ width: 28, height: 28, borderWidth: 3 }} />
            </div>
          ) : posts.length === 0 ? (
            <p className="awareness-empty">New content coming soon. Stay tuned!</p>
          ) : (
            <div className="awareness-landing-grid">
              {posts.slice(0, 3).map((post) => {
                const mediaUrl = awarenessService.getMediaUrl(post.thumbnailUrl || post.mediaUrl);
                return (
                  <Link to={`/awareness?post=${post.id}`} className="al-card" key={post.id} style={{ textDecoration: 'none' }}>
                    <div className="al-card-media">
                      {post.type === "VIDEO" && post.mediaUrl ? (
                        <div className="al-video-wrap">
                          <video src={awarenessService.getMediaUrl(post.mediaUrl)} className="al-media" muted />
                          <div className="al-play-overlay"><FaPlay /></div>
                        </div>
                      ) : mediaUrl ? (
                        <img src={mediaUrl} alt={post.title} className="al-media" />
                      ) : (
                        <div className="al-media-ph">{TYPE_ICON[post.type]}</div>
                      )}
                      <span className="al-type">{TYPE_ICON[post.type]} {post.type}</span>
                    </div>
                    <div className="al-card-body">
                      <h3 className="al-title">{post.title}</h3>
                      {post.content && (() => {
                        const text = stripHtml(post.content);
                        return <p className="al-excerpt">{text.length > 120 ? text.substring(0, 120) + "..." : text}</p>;
                      })()}
                      <div className="al-meta">
                        <span>{post.author?.name || "Admin"}</span>
                        <span>{new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
      {/* ── Marketplace Preview ── */}
      {products.length > 0 && (
        <section className="features-section" id="marketplace">
          <div className="section-container">
            <span className="section-chip">Shop Green</span>
            <div className="section-header-row">
              <h2 className="section-title">Recycled Products Marketplace</h2>
              <Link to="/register" className="view-all-link"><FaShoppingCart /> Shop Now</Link>
            </div>
            <div className="mp-landing-grid">
              {products.slice(0, 4).map((p) => {
                const t = p.media?.[0];
                return (
                  <Link to={`/marketplace/${p.id}`} className="mp-landing-card" key={p.id}>
                    <div className="mp-landing-img">
                      {t ? <img src={marketplaceService.getMediaUrl(t.mediaUrl)} alt={p.name} /> : <div className="aw-media-placeholder"><FaShoppingCart /></div>}
                    </div>
                    <div className="mp-landing-info">
                      <h4>{p.name}</h4>
                      <p className="mp-landing-cat">{p.category}</p>
                      <div className="mp-landing-price"><FaRupeeSign /> {parseFloat(p.price).toFixed(0)} <span className="mp-landing-pts"><FaCoins /> {p.pointsPrice || Math.round(parseFloat(p.price) * 10)} pts</span></div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ── */}
      <section className="cta-section">
        <div className="section-container cta-inner">
          <h2 className="cta-title">Ready to Make a Difference?</h2>
          <p className="cta-subtitle">Join EcoRecycle today and turn your old electronics into a greener future.</p>
          <Link to="/register" className="hero-btn hero-btn--primary hero-btn--lg">
            Create Free Account <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <div className="section-container footer-inner">
          <div className="footer-brand"><FaRecycle /> EcoRecycle</div>
          <p className="footer-copy">© {new Date().getFullYear()} EcoRecycle. Built for a greener planet.</p>
        </div>
      </footer>
    </div>
  );
}
