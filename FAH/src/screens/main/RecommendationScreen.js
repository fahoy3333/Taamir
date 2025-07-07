/*
"use client";

import React, { useState } from "react";
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import Header from "../../components/ui/Header.jsx";
import { useLanguage } from "../../context/LanguageContext";
import api from "../../services/api";

export default function RecommendationScreen() {
  const { language, t } = useLanguage();
  const [propertyType, setPropertyType] = useState("apartment");
  const [results, setResults] = useState(null);

  const fetchRecommendations = async () => {
    try {
      const data = await api.recommendations.get({
        property_type: propertyType,
      });
      setResults(data);
    } catch (error) {
      console.error("Failed to load recommendations", error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t("recommendations")}</Text>
        <Text style={styles.label}>{t("propertyType")}</Text>
        <View style={styles.row}>
          <TouchableOpacity
            style={[
              styles.option,
              propertyType === "apartment" && styles.selected,
            ]}
            onPress={() => setPropertyType("apartment")}
          >
            <Text style={styles.optionText}>{t("apartment")}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.option, propertyType === "house" && styles.selected]}
            onPress={() => setPropertyType("house")}
          >
            <Text style={styles.optionText}>{t("house")}</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.button} onPress={fetchRecommendations}>
          <Text style={styles.buttonText}>{t("getRecommendations")}</Text>
        </TouchableOpacity>

        {results && (
          <View style={styles.results}>
            <Text style={styles.section}>{t("recommendedProducts")}</Text>
            {results.products.map((p) => (
              <Text key={p.id} style={styles.item}>
                - {language === "ar" ? p.name_ar : p.name_fr}
              </Text>
            ))}
            <Text style={styles.section}>{t("recommendedCompanies")}</Text>
            {results.companies.map((c) => (
              <Text key={c.id} style={styles.item}>
                - {c.name}
              </Text>
            ))}
            <Text style={styles.section}>{t("recommendedTechnicians")}</Text>
            {results.technicians.map((tch) => (
              <Text key={tch.id} style={styles.item}>
                - {tch.name}
              </Text>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF5EC" },
  content: { padding: 16 },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  label: { fontSize: 16, marginBottom: 8 },
  row: { flexDirection: "row", marginBottom: 16 },
  option: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: "#8B4513",
    alignItems: "center",
    marginRight: 8,
  },
  optionText: { color: "#8B4513" },
  selected: { backgroundColor: "#D3B8AE" },
  button: {
    backgroundColor: "#8B4513",
    padding: 12,
    alignItems: "center",
    borderRadius: 4,
  },
  buttonText: { color: "white", fontWeight: "bold" },
  results: { marginTop: 20 },
  section: { fontSize: 18, fontWeight: "bold", marginTop: 10 },
  item: { fontSize: 16, marginLeft: 8, marginTop: 4 },
});
*/
