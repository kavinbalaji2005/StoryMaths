import { useState, useEffect, createContext, useContext } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authAPI, auth as authStorage } from "@/lib/api";

// Create Auth Context
const AuthContext = createContext(null);

/**
 * Auth Provider Component
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(authStorage.getUser());
  const queryClient = useQueryClient();

  // Check if user is authenticated on mount
  const { data: userData, isLoading } = useQuery({
    queryKey: ["auth-user"],
    queryFn: () => authAPI.me(),
    enabled: !!authStorage.getToken(),
    retry: false,
    onSuccess: (data) => {
      setUser(data.user);
    },
    onError: () => {
      // Token is invalid, clear auth
      authStorage.clear();
      setUser(null);
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: authAPI.register,
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(["auth-user"], { user: data.user });
    },
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: authAPI.login,
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(["auth-user"], { user: data.user });
    },
  });

  // Logout function
  const logout = () => {
    authAPI.logout();
    setUser(null);
    queryClient.clear();
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout,
    isTeacher: user?.role === "teacher" || user?.role === "admin",
    isAdmin: user?.role === "admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to use auth context
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

/**
 * Hook for login
 */
export function useLogin() {
  const { login } = useAuth();
  return useMutation({
    mutationFn: login,
  });
}

/**
 * Hook for register
 */
export function useRegister() {
  const { register } = useAuth();
  return useMutation({
    mutationFn: register,
  });
}
