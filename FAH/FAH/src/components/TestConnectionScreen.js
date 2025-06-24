import React, { useState } from "react";
import { View, Button, Text, StyleSheet } from "react-native";
import api from "../../../src/services/api";

export default function TestConnectionScreen() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const testConnection = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get("/health");
      setResult(response.data); // Vérifiez si la réponse est correcte
    } catch (error) {
      setError("Impossible de se connecter à l'API.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Button
        title={loading ? "Testing..." : "Test API Connection"}
        onPress={testConnection}
        disabled={loading}
      />

      {error && <Text style={styles.errorText}>{error}</Text>}

      {result && (
        <View style={styles.resultContainer}>
          <Text style={styles.successText}>Connection Successful!</Text>
          <Text>Message: {result.message}</Text>
          <Text>Timestamp: {result.timestamp}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  errorText: {
    color: "red",
    marginTop: 20,
  },
  resultContainer: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#f0f0f0",
    borderRadius: 5,
  },
  successText: {
    color: "green",
    fontWeight: "bold",
    marginBottom: 10,
  },
});
