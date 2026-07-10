export default function Dashboard() {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Overview of E-Waste management activities.</p>
      </div>

      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-card-title">Total Centers</div>
          <div className="stat-card-value">12</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Pending Requests</div>
          <div className="stat-card-value">5</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Total Recycled (kg)</div>
          <div className="stat-card-value">1,240</div>
        </div>
      </div>
    </div>
  );
}
