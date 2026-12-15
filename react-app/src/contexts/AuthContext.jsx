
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

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      const { data, error } = await getCurrentSession();

      if (mounted) {
        setSession(error ? null : data.session);
        setLoading(false);
      }
    }

    loadSession();

    const { data } = listenToAuthChanges(
      (_event, newSession) => {
        if (mounted) {
          setSession(newSession);
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ session, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
