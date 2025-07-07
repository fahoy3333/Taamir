/**
 * API Debugger Utility
 *
 * This utility helps diagnose API connection issues by testing various endpoint combinations
 */

import axios from "axios";

// Base server URL
const SERVER_URL = "http://10.121.7.169:8000";

/**
 * Test API connectivity with various endpoint combinations
 */
export const debugApiConnection = async () => {
  console.log("=== API CONNECTION DEBUGGER ===");
  console.log(`Testing server: ${SERVER_URL}`);

  // Test endpoints with and without /api prefix
  const endpoints = [
    { path: "/api/auth/token", method: "GET" },
    { path: "/auth/token", method: "GET" },
    { path: "/api/categories", method: "GET" },
    { path: "/categories", method: "GET" },
    { path: "/api/health", method: "GET" },
    { path: "/health", method: "GET" },
    { path: "/", method: "GET" },
  ];

  const results = [];

  for (const endpoint of endpoints) {
    try {
      const url = `${SERVER_URL}${endpoint.path}`;
      console.log(`Testing ${endpoint.method} ${url}`);

      const response = await axios({
        method: endpoint.method,
        url,
        timeout: 5000,
      });

      results.push({
        endpoint: endpoint.path,
        status: response.status,
        success: true,
        data: response.data,
      });

      console.log(`✅ ${endpoint.path}: ${response.status}`);
    } catch (error) {
      results.push({
        endpoint: endpoint.path,
        status: error.response?.status || "Network Error",
        success: false,
        error: error.message,
      });

      console.log(
        `❌ ${endpoint.path}: ${error.response?.status || "Network Error"}`
      );
    }
  }

  console.log("=== DEBUG RESULTS ===");
  console.log(JSON.stringify(results, null, 2));

  return results;
};

/**
 * Test login endpoint specifically
 */
export const debugLoginEndpoint = async (phoneNumber, password) => {
  console.log("=== LOGIN ENDPOINT DEBUGGER ===");

  // Test different URL combinations for login
  const loginEndpoints = ["/api/auth/token", "/auth/token"];

  const results = [];

  for (const endpoint of loginEndpoints) {
    try {
      const url = `${SERVER_URL}${endpoint}`;
      console.log(`Testing POST ${url}`);

      const formData = new URLSearchParams();
      formData.append("username", phoneNumber);
      formData.append("password", password);

      const response = await axios.post(url, formData, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        timeout: 5000,
      });

      results.push({
        endpoint,
        status: response.status,
        success: true,
        data: response.data,
      });

      console.log(`✅ ${endpoint}: ${response.status}`);
    } catch (error) {
      results.push({
        endpoint,
        status: error.response?.status || "Network Error",
        success: false,
        error: error.message,
        details: error.response?.data,
      });

      console.log(
        `❌ ${endpoint}: ${error.response?.status || "Network Error"}`
      );
    }
  }

  console.log("=== LOGIN DEBUG RESULTS ===");
  console.log(JSON.stringify(results, null, 2));

  return results;
};

/**
 * Add this to your login screen to debug login issues
 */
export const addLoginDebugging = (phoneNumber, password) => {
  // First test general API connectivity
  debugApiConnection().then(() => {
    // Then test login endpoints specifically
    if (phoneNumber && password) {
      debugLoginEndpoint(phoneNumber, password);
    } else {
      console.log("No credentials provided for login debugging");
    }
  });
};
