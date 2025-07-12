"use client";

import React, { createContext, useState, useEffect, useContext } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import apiService from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authTokens, setAuthTokens] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshIntervalId, setRefreshIntervalId] = useState(null);

  useEffect(() => {
    const loadStoredData = async () => {
      console.log("📦 Checking AsyncStorage...");
      try {
        const storedTokens = await AsyncStorage.getItem("authTokens");
        const storedUser = await AsyncStorage.getItem("user");

        if (storedTokens) {
          setAuthTokens(JSON.parse(storedTokens));
          console.log("✅ Tokens:", storedTokens);
        }
        if (storedUser) {
          setUser(JSON.parse(storedUser));
          console.log("✅ User:", storedUser);
        }
      } catch (error) {
        console.error("❌ Failed loading auth data:", error);
      } finally {
        setLoading(false);
        console.log("✅ Finished loading auth context");
      }
    };

    loadStoredData();
  }, []);

  const login = async (credentials) => {
    try {
      const response = await apiService.auth.login(credentials);
      const { access_token, refresh_token, user } = response || {};

      if (!access_token || !refresh_token || !user) {
        console.error("❌ Missing login fields:", response);
        throw new Error("Token or user missing from login response.");
      }

      setUser(user);
      const tokens = { access_token, refresh_token };
      setAuthTokens(tokens);

      await AsyncStorage.setItem("auth_token", access_token);
      await AsyncStorage.setItem("refresh_token", refresh_token);
      await AsyncStorage.setItem("authTokens", JSON.stringify(tokens));
      await AsyncStorage.setItem("user", JSON.stringify(user));

      console.log("✅ Logged in");
      console.log("✅ Tokens:", tokens);
      return { success: true, user };
    } catch (error) {
      console.error("❌ Login error:", error?.message);

      if (error.response?.status === 500) {
        Alert.alert("Erreur Serveur", "Une erreur interne s'est produite.");
      } else if (error.message === "Network Error") {
        Alert.alert("Erreur Réseau", "Vérifiez votre connexion Internet.");
      } else {
        Alert.alert(
          "Erreur",
          error?.response?.data?.detail || "Échec de la connexion."
        );
      }

      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    Alert.alert("Déconnexion", "Êtes-vous sûr de vouloir vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Oui",
        onPress: async () => {
          try {
            setUser(null);
            setAuthTokens(null);
            await AsyncStorage.clear();
            console.log("✅ Déconnexion réussie");
          } catch (error) {
            console.error("❌ Logout error:", error);
          }
        },
      },
    ]);
  };

  const logoutAndClear = async () => {
    try {
      setUser(null);
      setAuthTokens(null);
      await AsyncStorage.clear();
      console.log("✅ Déconnexion réussie");
      return true;
    } catch (error) {
      console.error("❌ Logout error:", error);
      return false;
    }
  };

  // Token refresher
  const updateToken = async () => {
    if (!authTokens?.refresh_token) {
      console.warn("⚠️ No refresh token. Logging out.");
      await logout();
      return;
    }

    try {
      const refreshed = await apiService.auth.refreshToken(
        authTokens.refresh_token
      );
      const { access_token, refresh_token } = refreshed;

      if (access_token && refresh_token) {
        const newTokens = { access_token, refresh_token };
        setAuthTokens(newTokens);

        await AsyncStorage.setItem("auth_token", access_token);
        await AsyncStorage.setItem("refresh_token", refresh_token);
        await AsyncStorage.setItem("authTokens", JSON.stringify(newTokens));

        console.log("🔁 Token refreshed");
      } else {
        console.warn("⚠️ Incomplete refresh response. Logging out.");
        await logout();
      }
    } catch (error) {
      console.error("❌ Refresh error:", error?.message || error);
      if (error?.response?.status === 401) {
        Alert.alert("Session expirée", "Veuillez vous reconnecter.");
        await logout();
      }
    }
  };

  // Automatic refresh handler
  useEffect(() => {
    if (loading) return;

    if (authTokens?.refresh_token && user?.status === "approved") {
      updateToken();
      const intervalId = setInterval(updateToken, 4 * 60 * 60 * 1000); // 4 hours
      setRefreshIntervalId(intervalId);
      return () => clearInterval(intervalId);
    } else if (refreshIntervalId) {
      clearInterval(refreshIntervalId);
      setRefreshIntervalId(null);
    }
  }, [loading, user]);

  // Registration handler
  const register = async (userData) => {
    try {
      const result = await apiService.auth.register(userData);
      if (result.success) {
        console.log("✅ Inscription réussie");
        return { success: true };
      }
      throw new Error("Échec de l'inscription");
    } catch (err) {
      console.error("❌ Registration failed:", err.message);
      if (err.message === "Network Error") {
        Alert.alert("Erreur Réseau", "Impossible de se connecter.");
      } else {
        Alert.alert("Erreur", "Échec de l'inscription");
      }
      return { success: false };
    }
  };

  const updateProfile = async (data) => {
    try {
      const updatedUser = await apiService.auth.updateProfile(data);
      if (updatedUser) {
        const newUser = updatedUser.user || updatedUser;
        setUser(newUser);
        await AsyncStorage.setItem("user", JSON.stringify(newUser));
        return { success: true };
      }
      throw new Error("No user returned");
    } catch (err) {
      console.error("❌ Profile update error:", err.message);
      Alert.alert("Erreur", "Échec de la mise à jour du profil");
      return { success: false };
    }
  };

  const contextData = {
    authTokens,
    user,
    login,
    logout,
    logoutAndClear,
    register,
    updateProfile,
    loading,
    isAuthenticated: !!authTokens,
    isAdmin: user?.role === "admin",
    isSubadmin: user?.role === "subadmin",
    isDeveloper: user?.role === "developpeur",
    isTachrone: user?.role === "tachrone",
    isSupplier: user?.role === "fournisseur",
    isCompany: user?.role === "fournisseur",
    isDeveloppeur: user?.role === "developpeur",
    isTachrone: user?.role === "tachrone",
    isFournisseur: user?.role === "fournisseur",
    isPending: user?.status === "pending",
  };

  return (
    <AuthContext.Provider value={contextData}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
