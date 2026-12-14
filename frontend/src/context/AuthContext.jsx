
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "../services/api";

const AuthContext = createContext(null);

const TOKEN_KEY = "khelahobe_token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Restore the user's session when the application loads.
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem(TOKEN_KEY);

      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser(response.data.data);
      } catch (error) {
        console.error("Session restoration failed:", error);
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Log in an existing user.
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { user: loggedInUser, token } = response.data.data;

    // Show the welcome transition before mounting the authenticated dashboard.
    setIsLoggingIn(true);
    await new Promise((resolve) => window.setTimeout(resolve, 380));

    localStorage.setItem(TOKEN_KEY, token);
    setUser(loggedInUser);
    setIsLoggingIn(false);

    return loggedInUser;
  };


  // Register a new CUSTOMER or OWNER.
  const register = async ({
    name,
    email,
    phone,
    password,
    role,
    presentAddress,
    permanentAddress,
  }) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      phone,
      password,
      role,
      presentAddress: role === "OWNER" ? presentAddress : undefined,
      permanentAddress: role === "OWNER" ? permanentAddress : undefined,
    });

    return response.data.data;
  };


  // Log out the current user.
  const logout = async () => {
    if (isLoggingOut) return;

    // Keep the authenticated layout mounted while the sign-out transition plays.
    setIsLoggingOut(true);
    await new Promise((resolve) => window.setTimeout(resolve, 380));

    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setIsLoggingOut(false);
  };

  // Update the current user's information globally.
  const updateUser = (updatedUser) => {
    setUser((prevUser) => ({
      ...prevUser,
      ...updatedUser,
    }));
  };
  const value = {
    user,
    authLoading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
    isLoggingOut,
    isLoggingIn,
    updateUser,
  };
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Access authentication from any component.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
