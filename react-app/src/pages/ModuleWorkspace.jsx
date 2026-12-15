
function ModuleWorkspace({ module, onBack }) {
  if (!module) return null;

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h2>{module.title}</h2>
          <p>{module.subtitle}</p>
        </div>

        <span className="branch-label">
          Workspace
        </span>
      </div>

      <div className="owner-branches-intro">
        <h3>{module.title}</h3>
        <p>{module.description}</p>
      </div>

      <button
        type="button"
        className="switch-branch-button"
        onClick={onBack}
      >
        ← Back to Dashboard
      </button>
    </div>
  );
}

export default ModuleWorkspace;
