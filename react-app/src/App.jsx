
import MainLayout from "./layouts/MainLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import { useAuth } from "./contexts/AuthContext.jsx";
import { signOut } from "./services/authService.js";

function App() {
  const {
    user,
    organizationAccess,
    accessError,
    loading
  } = useAuth();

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
          {accessError || "Your organization access could not be verified."}
        </p>
        <button onClick={() => signOut()}>
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <MainLayout>
      <Dashboard />
    </MainLayout>
  );
}

export default App;
