import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from "react-native";
import api from "../../services/api";
import { useLanguage } from "../../context/LanguageContext";

export default function TechnicianListScreen() {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTechs = async () => {
      try {
        const data = await api.technicians.list();
        setTechnicians(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error loading technicians", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTechs();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.name}</Text>
      <Text>{isArabic ? "الهاتف" : "Téléphone"}: {item.phone}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#8B4513" />
      ) : (
        <FlatList data={technicians} keyExtractor={(i) => i.id} renderItem={renderItem} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f5f5f5" },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  name: { fontWeight: "bold", marginBottom: 5 },
});
