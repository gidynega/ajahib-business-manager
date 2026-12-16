
function CentralSupplyDashboard({ onBack }) {
  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h2>Central Supply</h2>
          <p>Owner workspace — Ajahib Business Manager</p>
        </div>

        <button
          type="button"
          className="switch-branch-button"
          onClick={onBack}
        >
          ← Dashboard
        </button>
      </div>

      <div className="module-grid">
        <div className="module-card">
          <div className="module-icon">🛒</div>
          <h3>Purchase Orders</h3>
          <p>Manage purchases from suppliers.</p>
        </div>

        <div className="module-card">
          <div className="module-icon">🏬</div>
          <h3>Central Stock</h3>
          <p>View goods held in central inventory.</p>
        </div>

        <div className="module-card">
          <div className="module-icon">📋</div>
          <h3>Supply Requests</h3>
          <p>Manage branch supply requests.</p>
        </div>
      </div>
    </div>
  );
}

export default CentralSupplyDashboard;
