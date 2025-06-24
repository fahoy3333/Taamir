"use client";

import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { testApiConnectivity, testEndpoint } from "../../utils/ApiTester";

export default function ApiTestScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [customUrl, setCustomUrl] = useState(
    "http://10.121.7.169:8000/api/categories"
  );

  const runApiTest = async () => {
    setLoading(true);
    try {
      const testResults = await testApiConnectivity();
      setResults(testResults);
    } catch (error) {
      console.error("Error running API test:", error);
      setResults(["Error running tests: " + error.message]);
    } finally {
      setLoading(false);
    }
  };

  const testCustomUrl = async () => {
    setLoading(true);
    try {
      const result = await testEndpoint(customUrl);
      setResults([
        `Testing: ${customUrl}`,
        `Status: ${
          result.success ? "✅ " + result.status : "❌ " + result.status
        }`,
        `Response: ${JSON.stringify(
          result.success ? result.data : result.details,
          null,
          2
        )}`,
      ]);
    } catch (error) {
      console.error("Error testing custom URL:", error);
      setResults(["Error testing URL: " + error.message]);
    } finally {
      setLoading(false);
    }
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
        <Text style={styles.headerTitle}>API Test</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.customUrlContainer}>
          <TextInput
            style={styles.urlInput}
            value={customUrl}
            onChangeText={setCustomUrl}
            placeholder="Enter URL to test"
          />
          <TouchableOpacity
            style={styles.testButton}
            onPress={testCustomUrl}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Test URL</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.runTestButton, loading && styles.disabledButton]}
          onPress={runApiTest}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Run Full API Test</Text>
          {loading && (
            <ActivityIndicator color="#fff" style={{ marginLeft: 10 }} />
          )}
        </TouchableOpacity>

        <ScrollView style={styles.resultsContainer}>
          {results.length > 0 ? (
            results.map((result, index) => (
              <Text key={index} style={styles.resultText}>
                {result}
              </Text>
            ))
          ) : (
            <Text style={styles.noResultsText}>
              Press "Run API Test" to check connectivity to your backend server.
            </Text>
          )}
        </ScrollView>
      </View>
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
  content: {
    flex: 1,
    padding: 16,
  },
  customUrlContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  urlInput: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  testButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 8,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  runTestButton: {
    backgroundColor: "#8B4513",
    borderRadius: 8,
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginBottom: 16,
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  resultsContainer: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  resultText: {
    fontFamily: "monospace",
    fontSize: 14,
    marginBottom: 4,
  },
  noResultsText: {
    color: "#666",
    textAlign: "center",
    marginTop: 20,
  },
});
