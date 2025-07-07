"use client";

import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";

export default function CompanyItem({ company, onPress }) {
  // Ensure company is treated as a string
  const companyName =
    typeof company === "string" ? company : company.name || "";

  // Skip rendering if company name is empty
  if (!companyName) return null;

  return (
    <TouchableOpacity
      style={styles.companyItem}
      onPress={() => onPress(companyName)}
    >
      <View style={styles.companyHeader}>
        <Text style={styles.companyName}>{companyName}</Text>
        <Feather name="chevron-right" size={20} color="#333" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  companyItem: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  companyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  companyName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000000", // Explicitly black
  },
});
