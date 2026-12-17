import { useEffect, useState } from "react";
import { getActiveBranches } from "../services/branchService.js";

function OwnerBranchesPage({
  organization,
  onSelectBranch,
  onOpenCentralSupply
}) {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBranches() {
      try {
        setLoading(true);
        setError("");

        const data = await getActiveBranches(organization.id);

        if (active) {
          setBranches(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load branches.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadBranches();

    return () => {
      active = false;
    };
  }, [organization.id]);

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h2>Owner Control Center</h2>
          <p>All Branches / Dameewwan Hunda</p>
        </div>

        <span className="branch-label">Primary Owner</span>
      </div>

      <div className="owner-branches-intro">
        <h3>Select a Branch</h3>
        <p>
          Choose a branch to open its business workspace.
        </p>
      </div>

      {loading && <p>Loading branches...</p>}

      {error && (
        <div className="login-error">
          {error}
        </div>
      )}

      {!loading && !error && branches.length === 0 && (
        <p>No active branches found.</p>
      )}

      <div className="module-grid">
        {branches.map((branch) => (
          <button
            type="button"
            className="module-card owner-branch-card"
            key={branch.id}
            onClick={() => onSelectBranch(branch)}
          >
            <span className="module-icon">🏢</span>

            <h3>{branch.branch_name}</h3>

            <span className="module-translation">
              {branch.branch_code}
            </span>

            <p>
              {branch.address || "Ajahib Business Branch"}
            </p>

            <span className="module-action">
              Open Workspace →
            </span>
          </button>
        ))}

        <button
          type="button"
          className="module-card"
          onClick={onOpenCentralSupply}
        >
          <span className="module-icon">🏬</span>

          <h3>Central Supply</h3>

          <span className="module-translation">
            Kuusaa Giddugaleessaa
          </span>

          <p>
            Manage central purchasing and supply.
          </p>

          <span className="module-action">
            Open Workspace →
          </span>
        </button>
      </div>
    </div>
  );
}

export default OwnerBranchesPage;