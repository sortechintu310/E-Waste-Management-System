import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  FaMapMarkedAlt, FaRecycle, FaUser, FaTachometerAlt,
  FaPlusSquare, FaListAlt, FaBullhorn, FaShoppingCart, FaStore, FaTruck
} from "react-icons/fa";

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  const userLinks = [
    { path: "/dashboard/user/locate", label: "Locate Center", icon: <FaMapMarkedAlt /> },
    { path: "/dashboard/user/recycle", label: "Recycle", icon: <FaRecycle /> },
    { path: "/dashboard/user/marketplace", label: "Marketplace", icon: <FaShoppingCart /> },
    { path: "/dashboard/user/orders", label: "My Orders", icon: <FaTruck /> },
    { path: "/dashboard/user/profile", label: "My Profile", icon: <FaUser /> },
  ];

  const adminLinks = [
    { path: "/dashboard/admin/dashboard", label: "Dashboard", icon: <FaTachometerAlt /> },
    { path: "/dashboard/admin/add-center", label: "Add Center", icon: <FaPlusSquare /> },
    { path: "/dashboard/admin/requests", label: "Recycle Requests", icon: <FaListAlt /> },
    { path: "/dashboard/admin/awareness", label: "Awareness", icon: <FaBullhorn /> },
    { path: "/dashboard/admin/products", label: "Products", icon: <FaStore /> },
  ];

  const links = user?.role === "ADMIN" ? adminLinks : userLinks;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <FaRecycle /> E-Waste
      </div>
      <nav className="sidebar-nav">
        {links.map((link) => {
          const isActive = location.pathname.startsWith(link.path);
          return (
            <Link to={link.path} key={link.path} className={`nav-item ${isActive ? "active" : ""}`}>
              <span className="nav-item-icon">{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
