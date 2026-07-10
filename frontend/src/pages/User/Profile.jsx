import { useAuth } from "../../context/AuthContext";
import { FaUser, FaEnvelope, FaIdBadge } from "react-icons/fa";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your personal information.</p>
      </div>
      <div className="auth-card" style={{ maxWidth: "500px", margin: 0 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ width: "60px", height: "60px", borderRadius: "50%", background: "var(--color-primary-glow)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-primary)", fontSize: "1.5rem" }}>
              <FaUser />
            </div>
            <div>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 600 }}>{user?.name}</h2>
              <p style={{ color: "var(--color-text-secondary)" }}>Member since 2026</p>
            </div>
          </div>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem", background: "var(--color-bg-primary)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)" }}>
              <FaEnvelope style={{ color: "var(--color-primary)" }} />
              <div>
                <div style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>Email Address</div>
                <div>{user?.email}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem", background: "var(--color-bg-primary)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)" }}>
              <FaIdBadge style={{ color: "var(--color-primary)" }} />
              <div>
                <div style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>Role</div>
                <div style={{ textTransform: "capitalize" }}>{user?.role?.toLowerCase()}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
