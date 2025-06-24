"use client";

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { useLanguage } from "../../context/LanguageContext";
import { useFilter } from "../../context/FilterContext";

export default function CategorySelector({ category }) {
  const navigation = useNavigation();
  const { t } = useLanguage();
  const { setSelectedCategory } = useFilter();

  // Handle icon display - if category has a React component icon, use it
  // otherwise use Feather icon based on the icon string
  const renderIcon = () => {
    if (React.isValidElement(category.icon)) {
      return category.icon;
    }
    return <Feather name={category.icon || "box"} size={40} color="#8B4513" />;
  };

  const handlePress = () => {
    console.log("Category selected:", JSON.stringify(category, null, 2));
    setSelectedCategory(category);

    // Try navigating directly to the screen component name
    // instead of the screen name in the navigator
    navigation.navigate("CategoryDetailScreen", { category });
  };

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <View style={styles.iconContainer}>{renderIcon()}</View>
      <Text style={styles.name} numberOfLines={2}>
        {category.name}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    margin: 4,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    minHeight: 120,
  },
  iconContainer: {
    marginBottom: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
  },
});
