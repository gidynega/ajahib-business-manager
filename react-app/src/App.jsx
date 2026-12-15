
import { useEffect, useState } from "react";

import MainLayout from "./layouts/MainLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import OwnerBranchesPage from "./pages/OwnerBranchesPage.jsx";

import { useAuth } from "./contexts/AuthContext.jsx";
import { signOut } from "./services/authService.js";

function App() {
  const {
    user,
    organizationAccess,
    organization,
    isOwner,
    branch,
    accessError,
    loading
  } = useAuth();

  const [selectedBranch, setSelectedBranch] = useState(null);
useEffect(() => {
  setSelectedBranch(null);
}, [user?.id]);

  if (loading) {
    return (
      <div className="app-message">
        <h2>AJAHIB</h2>
        <p>Checking your account...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  if (accessError || !organizationAccess) {
    return (
      <div className="app-message">
        <h2>Access Verification Failed</h2>
        <p>
          {accessError ||
            "Your organization access could not be verified."}
        </p>
        <button onClick={() => signOut()}>
          Sign Out
        </button>
      </div>
    );
  }

  // Owners must select a branch manually.
  if (isOwner && !selectedBranch) {
    return (
      <MainLayout>
        <OwnerBranchesPage
          organization={organization}
          onSelectBranch={setSelectedBranch}
        />
      </MainLayout>
    );
  }

  // Employees always use their assigned branch.
  const activeBranch = isOwner ? selectedBranch : branch;

  return (
  <MainLayout
    branch={activeBranch}
    onBackToBranches={
      isOwner ? () => setSelectedBranch(null) : undefined
    }
  >
    <Dashboard
  branch={activeBranch}
  organization={organization}
/>
  </MainLayout>
);
}

export default App;
