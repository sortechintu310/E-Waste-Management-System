import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { awarenessService } from "../../services/awarenessService";
import {
  FaRecycle, FaArrowLeft, FaNewspaper, FaImage, FaVideo,
  FaPlay, FaCalendarAlt, FaUser, FaTimes
} from "react-icons/fa";
import "./AwarenessPage.css";

const TYPE_ICON = { BLOG: <FaNewspaper />, IMAGE: <FaImage />, VIDEO: <FaVideo /> };
const TYPE_LABEL = { BLOG: "Blog", IMAGE: "Image", VIDEO: "Video" };
const FILTERS = ["ALL", "BLOG", "IMAGE", "VIDEO"];

function stripHtml(html) {
  if (!html) return "";
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
}

export default function AwarenessPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [selectedPost, setSelectedPost] = useState(null);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await awarenessService.getPublishedPosts();
        setPosts(data.posts || []);

        // If there's a post ID in the URL, auto-open it
        const postId = searchParams.get("post");
        if (postId && data.posts) {
          const found = data.posts.find((p) => p.id === postId);
          if (found) setSelectedPost(found);
        }
      } catch {
        // fail silently
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, [searchParams]);

  const filtered = filter === "ALL" ? posts : posts.filter((p) => p.type === filter);

  return (
    <div className="landing aw-page">
      {/* ── Navbar ── */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="landing-brand"><FaRecycle /> EcoRecycle</Link>
          <div className="landing-nav-links">
            <Link to="/">Home</Link>
            <Link to="/login" className="landing-cta-sm">Sign In</Link>
          </div>
        </div>
      </nav>

      {/* ── Header ── */}
      <section className="awp-header">
        <div className="section-container">
          <Link to="/" className="awp-back"><FaArrowLeft /> Back to Home</Link>
          <h1 className="awp-title">E-Waste Awareness</h1>
          <p className="awp-subtitle">
            Learn about the environmental impact of electronic waste and discover how responsible recycling can make a difference.
          </p>

          {/* Filter pills */}
          <div className="awp-filters">
            {FILTERS.map((f) => (
              <button
                key={f}
                className={`awp-filter ${filter === f ? "awp-filter--active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f === "ALL" ? "All" : <>{TYPE_ICON[f]} {TYPE_LABEL[f]}</>}
                <span className="awp-filter-count">
                  {f === "ALL" ? posts.length : posts.filter((p) => p.type === f).length}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Content Grid ── */}
      <section className="awp-content">
        <div className="section-container">
          {loading ? (
            <div className="awareness-loading">
              <div className="btn-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="awp-empty">
              <FaNewspaper size={48} />
              <p>No {filter !== "ALL" ? filter.toLowerCase() : ""} content available yet.</p>
            </div>
          ) : (
            <div className="awp-grid">
              {filtered.map((post) => {
                const mediaUrl = awarenessService.getMediaUrl(post.thumbnailUrl || post.mediaUrl);
                return (
                  <article
                    className="al-card awp-card"
                    key={post.id}
                    onClick={() => setSelectedPost(post)}
                  >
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
                      <span className="al-type">{TYPE_ICON[post.type]} {TYPE_LABEL[post.type]}</span>
                    </div>
                    <div className="al-card-body">
                      <h3 className="al-title">{post.title}</h3>
                      {post.content && (() => {
                        const text = stripHtml(post.content);
                        return (
                          <p className="al-excerpt">
                            {text.length > 140 ? text.substring(0, 140) + "..." : text}
                          </p>
                        );
                      })()}
                      <div className="al-meta">
                        <span><FaUser style={{ marginRight: 4 }} />{post.author?.name || "Admin"}</span>
                        <span><FaCalendarAlt style={{ marginRight: 4 }} />{new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── Detail Modal ── */}
      {selectedPost && (
        <div className="awp-modal-overlay" onClick={() => setSelectedPost(null)}>
          <div className="awp-modal" onClick={(e) => e.stopPropagation()}>
            <button className="awp-modal-close" onClick={() => setSelectedPost(null)}><FaTimes /></button>

            {/* Media */}
            {selectedPost.type === "VIDEO" && selectedPost.mediaUrl ? (
              <div className="awp-modal-media">
                <video
                  src={awarenessService.getMediaUrl(selectedPost.mediaUrl)}
                  className="awp-modal-video"
                  controls
                  autoPlay
                />
              </div>
            ) : (selectedPost.mediaUrl || selectedPost.thumbnailUrl) ? (
              <div className="awp-modal-media">
                <img
                  src={awarenessService.getMediaUrl(selectedPost.mediaUrl || selectedPost.thumbnailUrl)}
                  alt={selectedPost.title}
                  className="awp-modal-img"
                />
              </div>
            ) : null}

            {/* Body */}
            <div className="awp-modal-body">
              <span className="awp-modal-type">{TYPE_ICON[selectedPost.type]} {TYPE_LABEL[selectedPost.type]}</span>
              <h2 className="awp-modal-title">{selectedPost.title}</h2>
              <div className="awp-modal-meta">
                <span><FaUser /> {selectedPost.author?.name || "Admin"}</span>
                <span><FaCalendarAlt /> {new Date(selectedPost.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
              </div>
              {selectedPost.content && (
                <div
                  className="awp-modal-content rich-content"
                  dangerouslySetInnerHTML={{ __html: selectedPost.content }}
                />
              )}
            </div>
          </div>
        </div>
      )}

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
