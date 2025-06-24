"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import NetInfo from "@react-native-community/netinfo";
import api from "../services/api"; // Mise à jour pour utiliser api.js

export default function NetworkStatus() {
  const [isConnected, setIsConnected] = useState(true);
  const [isServerReachable, setIsServerReachable] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Subscribe to network state updates
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);

      if (state.isConnected) {
        checkServerReachability();
      } else {
        setIsServerReachable(false);
        setIsVisible(true);
      }
    });

    // Check server reachability on mount
    checkServerReachability();

    // Cleanup subscription
    return () => unsubscribe();
  }, []);

  const checkServerReachability = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      // Use the base URL without the 'api/' part for the health check
      const healthCheckUrl = "http://10.121.7.169:8080/health"; // Updated to match the backend URL

      const response = await fetch(healthCheckUrl, {
        method: "GET",
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      setIsServerReachable(response.ok);
      setIsVisible(!response.ok);
    } catch (error) {
      console.error("Server reachability check failed:", error);
      setIsServerReachable(false);
      setIsVisible(true);
    }
  };

  const retry = () => {
    if (isConnected) {
      checkServerReachability();
    }
  };

  if (!isVisible) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Feather
          name={isConnected ? "server" : "wifi-off"}
          size={20}
          color="#fff"
        />
        <Text style={styles.text}>
          {!isConnected
            ? "Pas de connexion internet"
            : !isServerReachable
            ? "Impossible de se connecter au serveur"
            : "Connecté"}
        </Text>
        <TouchableOpacity onPress={retry} style={styles.retryButton}>
          <Feather name="refresh-cw" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FF3B30",
    zIndex: 999,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginTop: Platform.OS === "ios" ? 40 : 0,
  },
  text: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
    marginLeft: 8,
    flex: 1,
  },
  retryButton: {
    padding: 8,
  },
});
