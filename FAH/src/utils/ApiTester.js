import api from "../services/api"; // Mise à jour pour utiliser api.js
import { Alert } from "react-native";

/**
 * Test API connectivity with various endpoints
 */
export const testApiConnectivity = async () => {
  console.log("=== API CONNECTION DEBUGGER ===");

  // Test endpoints
  const endpoints = [
    "/",
    "/health",
    "/test",
    "/categories",
    "/categories-test",
    "/auth/token",
    "/users",
  ];

  const results = [];

  for (const endpoint of endpoints) {
    try {
      console.log(`Testing GET ${endpoint}`);
      const response = await api.get(endpoint, { timeout: 5000 });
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
      });
      console.log(
        `❌ ${endpoint}: ${error.response?.status || "Network Error"}`
      );
    }
  }

  console.log("=== DEBUG RESULTS ===");
  console.log(JSON.stringify(results, null, 2));

  // Display results in an alert
  const resultText = results
    .map((r) => `${r.success ? "✅" : "❌"} ${r.endpoint}: ${r.status}`)
    .join("\n");

  Alert.alert("API Connection Test", resultText, [{ text: "OK" }]);

  return results;
};

/**
 * Test a specific API endpoint
 */
export const testEndpoint = async (endpoint, method = "GET", data = null) => {
  try {
    console.log(`Testing ${method} ${endpoint}`);

    let response;
    if (method.toUpperCase() === "GET") {
      response = await api.get(endpoint);
    } else if (method.toUpperCase() === "POST") {
      response = await api.post(endpoint, data);
    }

    console.log(`Success: ${endpoint}`, response.data);
    return {
      success: true,
      status: response.status,
      data: response.data,
    };
  } catch (error) {
    console.error(`Error testing ${endpoint}:`, error);
    return {
      success: false,
      status: error.response?.status || "Network Error",
      error: error.message,
      details: error.response?.data,
    };
  }
};

/**
 * Test login endpoint specifically
 */
export const testLoginEndpoint = async (phoneNumber, password) => {
  try {
    const formData = new URLSearchParams();
    formData.append("username", phoneNumber);
    formData.append("password", password);

    const response = await api.post("/auth/token", formData, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    console.log("Login test successful:", response.data);
    return {
      success: true,
      status: response.status,
      data: response.data,
    };
  } catch (error) {
    console.error("Login test failed:", error);
    return {
      success: false,
      status: error.response?.status || "Network Error",
      error: error.message,
      details: error.response?.data,
    };
  }
};
