import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "react-hot-toast";
import { awarenessService } from "../../services/awarenessService";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import {
  FaPlusCircle, FaTimes, FaTrashAlt, FaNewspaper,
  FaImage, FaVideo, FaBlog, FaEye, FaEyeSlash, FaEdit
} from "react-icons/fa";
import "./Awareness.css";

const TYPE_ICONS = { BLOG: <FaBlog />, IMAGE: <FaImage />, VIDEO: <FaVideo /> };
const TYPE_LABELS = { BLOG: "Blog", IMAGE: "Image", VIDEO: "Video" };

function stripHtml(html) {
  if (!html) return "";
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
}

export default function Awareness() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    title: "", content: "", type: "BLOG", isPublished: "true",
  });
  const [mediaFile, setMediaFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);

  const quillModules = useMemo(() => ({
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["blockquote", "code-block"],
      ["link", "image"],
      [{ color: [] }, { background: [] }],
      [{ align: [] }],
      ["clean"],
    ],
  }), []);

  const loadPosts = useCallback(async () => {
    try {
      const data = await awarenessService.getAllPosts();
      setPosts(data.posts || []);
    } catch {
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadPosts(); }, [loadPosts]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ title: "", content: "", type: "BLOG", isPublished: "true" });
    setMediaFile(null);
    setThumbnailFile(null);
    setModalOpen(true);
  };

  const openEditModal = (post) => {
    setEditingId(post.id);
    setFormData({
      title: post.title || "",
      content: post.content || "",
      type: post.type || "BLOG",
      isPublished: post.isPublished ? "true" : "false",
    });
    setMediaFile(null);
    setThumbnailFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", formData.title);
      fd.append("content", formData.content);
      fd.append("type", formData.type);
      fd.append("isPublished", formData.isPublished);
      if (mediaFile) fd.append("media", mediaFile);
      if (thumbnailFile) fd.append("thumbnail", thumbnailFile);

      if (editingId) {
        await awarenessService.updatePost(editingId, fd);
        toast.success("Post updated!");
      } else {
        await awarenessService.createPost(fd);
        toast.success("Post created!");
      }
      setModalOpen(false);
      setLoading(true);
      loadPosts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this post permanently?")) return;
    setDeletingId(id);
    try {
      await awarenessService.deletePost(id);
      toast.success("Post deleted");
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="awareness-page">
      <div className="centers-header">
        <div>
          <h1 className="page-title">Awareness Content</h1>
          <p className="page-subtitle">Manage awareness blogs, images, and videos for the landing page.</p>
        </div>
        <button className="add-center-btn" onClick={openCreateModal}>
          <FaPlusCircle /> <span>New Post</span>
        </button>
      </div>

      {/* Stats */}
      <div className="centers-stats">
        <div className="cstat">
          <FaNewspaper className="cstat-icon" />
          <div><span className="cstat-value">{posts.length}</span><span className="cstat-label">Total Posts</span></div>
        </div>
        <div className="cstat">
          <FaEye className="cstat-icon cstat-icon--green" />
          <div><span className="cstat-value">{posts.filter(p => p.isPublished).length}</span><span className="cstat-label">Published</span></div>
        </div>
        <div className="cstat">
          <FaVideo className="cstat-icon cstat-icon--cyan" />
          <div><span className="cstat-value">{posts.filter(p => p.type === "VIDEO").length}</span><span className="cstat-label">Videos</span></div>
        </div>
      </div>

      {/* Posts grid */}
      <div className="awareness-grid">
        {loading ? (
          <div className="centers-loader" style={{ gridColumn: "1 / -1" }}>
            <div className="btn-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
          </div>
        ) : posts.length === 0 ? (
          <div className="centers-empty" style={{ gridColumn: "1 / -1" }}>
            <FaNewspaper size={48} />
            <p>No awareness posts yet.</p>
            <button className="add-center-btn add-center-btn--sm" onClick={openCreateModal}>
              <FaPlusCircle /> Create First Post
            </button>
          </div>
        ) : (
          posts.map((post) => (
            <div className="aw-card" key={post.id}>
              {/* Preview */}
              <div className="aw-card-media">
                {post.type === "VIDEO" && post.mediaUrl ? (
                  <video src={awarenessService.getMediaUrl(post.mediaUrl)} className="aw-media" muted />
                ) : post.mediaUrl || post.thumbnailUrl ? (
                  <img src={awarenessService.getMediaUrl(post.thumbnailUrl || post.mediaUrl)} alt={post.title} className="aw-media" />
                ) : (
                  <div className="aw-media-placeholder">{TYPE_ICONS[post.type]}</div>
                )}
                <span className="aw-type-badge">{TYPE_ICONS[post.type]} {TYPE_LABELS[post.type]}</span>
              </div>

              {/* Info */}
              <div className="aw-card-body">
                <h3 className="aw-card-title">{post.title}</h3>
                {post.content && (() => { const text = stripHtml(post.content); return <p className="aw-card-excerpt">{text.substring(0, 100)}{text.length > 100 ? "..." : ""}</p>; })()}
                <div className="aw-card-footer">
                  <span className="aw-card-date">{new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  <div className="aw-card-actions">
                    <span className={`aw-publish-badge ${post.isPublished ? "" : "aw-publish-badge--draft"}`}>
                      {post.isPublished ? <><FaEye /> Live</> : <><FaEyeSlash /> Draft</>}
                    </span>
                    <button className="edit-btn" title="Edit" onClick={() => openEditModal(post)}>
                      <FaEdit />
                    </button>
                    <button className="delete-btn" disabled={deletingId === post.id} onClick={() => handleDelete(post.id)}>
                      {deletingId === post.id ? <div className="btn-spinner" style={{ width: 14, height: 14 }} /> : <FaTrashAlt />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Create/Edit Modal ── */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 className="modal-title">{editingId ? "Edit Post" : "New Awareness Post"}</h2>
                <p className="modal-subtitle">{editingId ? "Update your awareness content." : "Share content about e-waste awareness."}</p>
              </div>
              <button className="modal-close" onClick={() => setModalOpen(false)}><FaTimes /></button>
            </div>
            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="mf-group mf-full">
                <label className="mf-label">Title <span className="mf-req">*</span></label>
                <div className="mf-input-wrap">
                  <FaNewspaper className="mf-icon" />
                  <input type="text" className="mf-input" placeholder="Post title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
                </div>
              </div>

              <div className="mf-group">
                <label className="mf-label">Type</label>
                <div className="mf-input-wrap">
                  <FaBlog className="mf-icon" />
                  <select className="mf-input mf-select" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                    <option value="BLOG">Blog</option>
                    <option value="IMAGE">Image</option>
                    <option value="VIDEO">Video</option>
                  </select>
                </div>
              </div>

              <div className="mf-group">
                <label className="mf-label">Status</label>
                <div className="mf-input-wrap">
                  <FaEye className="mf-icon" />
                  <select className="mf-input mf-select" value={formData.isPublished} onChange={(e) => setFormData({ ...formData, isPublished: e.target.value })}>
                    <option value="true">Published</option>
                    <option value="false">Draft</option>
                  </select>
                </div>
              </div>

              <div className="mf-group mf-full">
                <label className="mf-label">Content</label>
                <div className="quill-wrap">
                  <ReactQuill
                    theme="snow"
                    value={formData.content}
                    onChange={(val) => setFormData({ ...formData, content: val })}
                    modules={quillModules}
                    placeholder="Write your blog content or description..."
                  />
                </div>
              </div>

              <div className="mf-group">
                <label className="mf-label">Media File (Image / Video) {editingId && <span className="mf-hint">Leave empty to keep current</span>}</label>
                <input type="file" className="mf-file-input" accept="image/*,video/*" onChange={(e) => setMediaFile(e.target.files[0])} />
              </div>

              <div className="mf-group">
                <label className="mf-label">Thumbnail (optional) {editingId && <span className="mf-hint">Leave empty to keep current</span>}</label>
                <input type="file" className="mf-file-input" accept="image/*" onChange={(e) => setThumbnailFile(e.target.files[0])} />
              </div>

              <div className="modal-actions mf-full">
                <button type="button" className="modal-cancel-btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="auth-submit-btn modal-submit" disabled={submitting}>
                  <span className="btn-content">{submitting ? <span className="btn-spinner" /> : editingId ? <><FaEdit /> Update</> : <><FaPlusCircle /> Publish</>}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
