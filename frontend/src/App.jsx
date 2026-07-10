import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Toaster } from "react-hot-toast";

// Public Pages
import LandingPage from "./pages/Landing/LandingPage";
import AwarenessPage from "./pages/Awareness/AwarenessPage";
import ProductDetail from "./pages/Marketplace/ProductDetail";

// Auth Pages
import LoginPage from "./pages/Auth/LoginPage";
import RegisterPage from "./pages/Auth/RegisterPage";

// Layout
import Layout from "./components/Layout/Layout";

// Admin Pages
import AdminDashboard from "./pages/Admin/Dashboard";
import AdminAddCenter from "./pages/Admin/AddCenter";
import AdminRequests from "./pages/Admin/Requests";
import AdminAwareness from "./pages/Admin/Awareness";
import AdminProducts from "./pages/Admin/Products";

// User Pages
import UserLocateCenter from "./pages/User/LocateCenter";
import UserRecycle from "./pages/User/Recycle";
import UserProfile from "./pages/User/Profile";
import UserMarketplace from "./pages/User/Marketplace";
import UserMyOrders from "./pages/User/MyOrders";

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, loading, user } = useAuth();
  
  if (loading) return <div className="page-loader"><div className="btn-spinner" style={{ width: 32, height: 32 }} /></div>;
  
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === "ADMIN" ? "/dashboard/admin/dashboard" : "/dashboard/user/locate"} replace />;
  }

  return children;
}

function GuestRoute({ children }) {
  const { isAuthenticated, loading, user } = useAuth();
  
  if (loading) return <div className="page-loader"><div className="btn-spinner" style={{ width: 32, height: 32 }} /></div>;
  
  if (isAuthenticated) {
    return <Navigate to={user?.role === "ADMIN" ? "/dashboard/admin/dashboard" : "/dashboard/user/locate"} replace />;
  }
  
  return children;
}

function DashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={user?.role === "ADMIN" ? "/dashboard/admin/dashboard" : "/dashboard/user/locate"} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ style: { background: "#1a2332", color: "#f1f5f9", border: "1px solid rgba(255,255,255,0.08)" } }} />
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/awareness" element={<AwarenessPage />} />
          <Route path="/marketplace/:id" element={<ProductDetail />} />

          {/* Guest Routes */}
          <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
          
          {/* Protected Routes inside Layout */}
          <Route path="/dashboard" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            {/* Redirect base dashboard path based on role */}
            <Route index element={<DashboardRedirect />} />
            
            {/* Admin Routes */}
            <Route path="admin/dashboard" element={<ProtectedRoute allowedRoles={["ADMIN"]}><AdminDashboard /></ProtectedRoute>} />
            <Route path="admin/add-center" element={<ProtectedRoute allowedRoles={["ADMIN"]}><AdminAddCenter /></ProtectedRoute>} />
            <Route path="admin/requests" element={<ProtectedRoute allowedRoles={["ADMIN"]}><AdminRequests /></ProtectedRoute>} />
            <Route path="admin/awareness" element={<ProtectedRoute allowedRoles={["ADMIN"]}><AdminAwareness /></ProtectedRoute>} />
            <Route path="admin/products" element={<ProtectedRoute allowedRoles={["ADMIN"]}><AdminProducts /></ProtectedRoute>} />
            
            {/* User Routes */}
            <Route path="user/locate" element={<ProtectedRoute allowedRoles={["USER"]}><UserLocateCenter /></ProtectedRoute>} />
            <Route path="user/recycle" element={<ProtectedRoute allowedRoles={["USER"]}><UserRecycle /></ProtectedRoute>} />
            <Route path="user/profile" element={<ProtectedRoute allowedRoles={["USER", "ADMIN"]}><UserProfile /></ProtectedRoute>} />
            <Route path="user/marketplace" element={<ProtectedRoute allowedRoles={["USER"]}><UserMarketplace /></ProtectedRoute>} />
            <Route path="user/orders" element={<ProtectedRoute allowedRoles={["USER"]}><UserMyOrders /></ProtectedRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}