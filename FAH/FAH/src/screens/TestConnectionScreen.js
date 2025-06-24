import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import axios from "axios";

export default function TestConnectionScreen() {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);

  const testConnection = async () => {
    setLoading(true);
    setResponse(null);
    setError(null);

    try {
      // Utilisez l'adresse IP et le port réels de votre backend
      const result = await axios.get("http://10.121.7.169:8000/api/test");
      console.log("API Response:", result.data);
      setResponse(result.data);
    } catch (err) {
      console.error("API Error:", err);
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>API Connection Test</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={testConnection}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.buttonText}>Test Backend Connection</Text>
        )}
      </TouchableOpacity>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Error</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {response && (
        <View style={styles.responseContainer}>
          <Text style={styles.responseTitle}>Success!</Text>
          <Text style={styles.responseText}>Message: {response.message}</Text>
          <Text style={styles.responseText}>
            Timestamp: {response.timestamp}
          </Text>
          <Text style={styles.responseText}>Server: {response.server}</Text>
        </View>
      )}

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>Connection Details:</Text>
        <Text style={styles.infoText}>• Frontend: exp://10.121.7.169:8088</Text>
        <Text style={styles.infoText}>• Backend: http://10.121.7.169:8000</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#333",
  },
  button: {
    backgroundColor: "#8B4513",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginBottom: 30,
    minWidth: 200,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorContainer: {
    backgroundColor: "#ffebee",
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#f44336",
    marginBottom: 20,
    width: "100%",
  },
  errorTitle: {
    color: "#d32f2f",
    fontWeight: "bold",
    marginBottom: 5,
    fontSize: 16,
  },
  errorText: {
    color: "#333",
  },
  responseContainer: {
    backgroundColor: "#e8f5e9",
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#4caf50",
    marginBottom: 20,
    width: "100%",
  },
  responseTitle: {
    color: "#2e7d32",
    fontWeight: "bold",
    marginBottom: 10,
    fontSize: 16,
  },
  responseText: {
    color: "#333",
    marginBottom: 5,
  },
  infoContainer: {
    backgroundColor: "#e3f2fd",
    padding: 15,
    borderRadius: 8,
    width: "100%",
    marginTop: 20,
  },
  infoTitle: {
    fontWeight: "bold",
    marginBottom: 10,
    fontSize: 16,
  },
  infoText: {
    marginBottom: 5,
  },
});
