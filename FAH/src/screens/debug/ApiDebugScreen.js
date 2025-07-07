"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import axios from "axios";

export default function ApiDebugScreen({ navigation }) {
  const [apiStatus, setApiStatus] = useState({});
  const [loading, setLoading] = useState(true);
  const [serverUrl, setServerUrl] = useState("http://10.121.7.169:8000");

  // List of endpoints to test
  const endpoints = [
    { name: "API Root", path: "/" },
    { name: "Health Check", path: "/health" },
    { name: "Debug Info", path: "/api/debug" },
    { name: "Categories", path: "/api/categories" },
    {
      name: "Auth Register",
      path: "/api/auth/register",
      method: "POST",
      data: { test: true },
    },
  ];

  useEffect(() => {
    testApiConnections();
  }, []);

  const testApiConnections = async () => {
    setLoading(true);
    const results = {};

    for (const endpoint of endpoints) {
      try {
        const method = endpoint.method || "GET";
        const url = `${serverUrl}${endpoint.path}`;

        console.log(`Testing ${method} ${url}`);

        let response;
        if (method === "GET") {
          response = await axios.get(url, { timeout: 5000 });
        } else if (method === "POST") {
          response = await axios.post(url, endpoint.data || {}, {
            timeout: 5000,
          });
        }

        results[endpoint.path] = {
          status: "success",
          statusCode: response.status,
          data: response.data,
        };
      } catch (error) {
        console.error(`Error testing ${endpoint.path}:`, error);
        results[endpoint.path] = {
          status: "error",
          statusCode: error.response?.status || "N/A",
          message: error.message,
          details: error.response?.data || {},
        };
      }
    }

    setApiStatus(results);
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Feather name="arrow-left" size={24} color="#8B4513" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>API Debug</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={testApiConnections}
        >
          <Feather name="refresh-cw" size={24} color="#8B4513" />
        </TouchableOpacity>
      </View>

      <View style={styles.serverInfo}>
        <Text style={styles.serverUrl}>Server: {serverUrl}</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>Testing API connections...</Text>
        </View>
      ) : (
        <ScrollView style={styles.resultsContainer}>
          {endpoints.map((endpoint, index) => {
            const result = apiStatus[endpoint.path];
            const isSuccess = result?.status === "success";

            return (
              <View key={index} style={styles.endpointCard}>
                <View style={styles.endpointHeader}>
                  <Text style={styles.endpointName}>{endpoint.name}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      isSuccess ? styles.successBadge : styles.errorBadge,
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {isSuccess ? "SUCCESS" : "ERROR"}
                    </Text>
                  </View>
                </View>

                <Text style={styles.endpointPath}>
                  {endpoint.method || "GET"} {endpoint.path}
                </Text>

                <Text style={styles.statusCode}>
                  Status: {result?.statusCode || "Unknown"}
                </Text>

                {!isSuccess && (
                  <Text style={styles.errorMessage}>
                    {result?.message || "Unknown error"}
                  </Text>
                )}

                <View style={styles.responseContainer}>
                  <Text style={styles.responseLabel}>Response:</Text>
                  <Text style={styles.responseData}>
                    {JSON.stringify(
                      isSuccess ? result?.data : result?.details,
                      null,
                      2
                    )}
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12, // Added marginTop
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  serverInfo: {
    padding: 16,
    backgroundColor: "#fff",
    marginBottom: 8,
  },
  serverUrl: {
    fontSize: 16,
    color: "#333",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  resultsContainer: {
    flex: 1,
    padding: 8,
  },
  endpointCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  endpointHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  endpointName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  successBadge: {
    backgroundColor: "#4CAF50",
  },
  errorBadge: {
    backgroundColor: "#F44336",
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  endpointPath: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  statusCode: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  errorMessage: {
    fontSize: 14,
    color: "#F44336",
    marginBottom: 8,
  },
  responseContainer: {
    marginTop: 8,
    padding: 8,
    backgroundColor: "#f9f9f9",
    borderRadius: 4,
  },
  responseLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  responseData: {
    fontSize: 12,
    fontFamily: "monospace",
    color: "#333",
  },
});
