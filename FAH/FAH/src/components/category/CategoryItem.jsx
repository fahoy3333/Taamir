"use client";

import { useState } from "react";
import {
  TouchableOpacity,
  Text,
  View,
  Image,
  StyleSheet,
  Dimensions,
} from "react-native";
import FilterModal from "../modals/FilterModal";
import { useLanguage } from "../../context/LanguageContext";

const screenWidth = Dimensions.get("window").width;
const itemWidth = (screenWidth - 40) / 2; // 2 columns + margin

export default function CategoryItem({ category }) {
  const [showFilter, setShowFilter] = useState(false);
  const { language } = useLanguage();

  // Language-based display
  const categoryName =
    language === "ar" ? category.name_ar || category.name : category.name;

  // Image path setup
  const imageName = category.image || "default.jpg";
  const imageSource = require(`../../../assets/categories/${imageName}`);

  return (
    <>
      <TouchableOpacity
        style={[styles.container, { width: itemWidth }]}
        onPress={() => setShowFilter(true)}
      >
        <View style={styles.imageWrapper}>
          <Image
            source={imageSource}
            style={styles.image}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.label}>{categoryName}</Text>
      </TouchableOpacity>

      <FilterModal
        visible={showFilter}
        onClose={() => setShowFilter(false)}
        category={category}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    margin: 5,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
  },
  imageWrapper: {
    width: 60,
    height: 60,
    marginBottom: 10,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
  },
});
