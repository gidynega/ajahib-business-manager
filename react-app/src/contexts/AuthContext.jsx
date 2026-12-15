
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  getCurrentSession,
  listenToAuthChanges
} from "../services/authService.js";

import {
  getOrganizationAccess
} from "../services/organizationService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [organizationAccess, setOrganizationAccess] = useState(null);
  const [accessError, setAccessError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let requestId = 0;

    async function processSession(newSession) {
      const currentRequest = ++requestId;

      if (!mounted) return;

      setSession(newSession);
      setOrganizationAccess(null);
      setAccessError(null);

      if (!newSession?.user) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const access = await getOrganizationAccess(
          newSession.user.id
        );

        if (mounted && currentRequest === requestId) {
          setOrganizationAccess(access);
        }
      } catch (error) {
        if (mounted && currentRequest === requestId) {
          setAccessError(
            error?.message || "Organization access failed."
          );
        }
      } finally {
        if (mounted && currentRequest === requestId) {
          setLoading(false);
        }
      }
    }

    const { data } = listenToAuthChanges(
      (_event, newSession) => {
        void processSession(newSession);
      }
    );

    getCurrentSession().then(({ data: sessionData, error }) => {
      if (!mounted) return;

      if (error) {
        setAccessError(error.message);
        setLoading(false);
        return;
      }

      void processSession(sessionData.session);
    });

    return () => {
      mounted = false;
      requestId++;
      data.subscription.unsubscribe();
    };
  }, []);

  const user = session?.user || null;

  const value = {
    session,
    user,
    organizationAccess,
    organization: organizationAccess?.organization || null,
    membership: organizationAccess?.membership || null,
    isOwner: organizationAccess?.isOwner || false,
    branch: organizationAccess?.branch || null,
    accessError,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
