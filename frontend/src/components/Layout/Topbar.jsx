import { useAuth } from "../../context/AuthContext";
import { FaSignOutAlt, FaUserCircle } from "react-icons/fa";

export default function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar-left">
        {/* Can add a mobile menu toggle here in the future */}
      </div>
      <div className="topbar-right">
        <div className="user-profile-btn">
          <FaUserCircle size={20} />
          <span>{user?.name}</span>
        </div>
        <button onClick={logout} className="auth-submit-btn" style={{ padding: "0.5rem 1rem", width: "auto", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </header>
  );
}
