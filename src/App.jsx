import { useCallback, useEffect, useState } from "react";
import AuthScreen from "./features/auth/AuthScreen";
import DashboardPage from "./pages/DashboardPage";
import LoadingScreen from "./components/LoadingScreen";
import { getCurrentUser } from "./services/authService";

const TOKEN_KEY = "schooldesk_token";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    if (!token) return;

    getCurrentUser()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken("");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken("");
      setUser(null);
      setLoading(false);
    };
    window.addEventListener("schoolledger:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener(
        "schoolledger:unauthorized",
        handleUnauthorized,
      );
  }, []);

  const handleSignIn = ({ token: nextToken, user: nextUser }) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  };

  const handleSignOut = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setUser(null);
    setLoading(false);
  };

  const handleTermChanged = useCallback((currentTerm) => {
    setUser((currentUser) =>
      currentUser ? { ...currentUser, currentTerm } : currentUser,
    );
  }, []);

  if (loading) return <LoadingScreen label="Loading your school account..." />;
  if (!user) return <AuthScreen onSuccess={handleSignIn} />;
  return (
    <DashboardPage
      user={user}
      onSignOut={handleSignOut}
      onTermChanged={handleTermChanged}
    />
  );
}

export default App;
