import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { useLanguage } from "../../context/LanguageContext";

const icons = {
  "agregats.jpg": require("../../assets/categories/agregats.jpg"),
  "bitume.jpg": require("../../assets/categories/bitume.jpg"),
  "boisMadrier.jpg": require("../../assets/categories/boisMadrier.jpg"),
  "briqueRouge.jpg": require("../../assets/categories/briqueRouge.jpg"),
  "ciment.jpg": require("../../assets/categories/ciment.jpg"),
  "cimentColle.jpg": require("../../assets/categories/cimentColle.jpg"),
  "ferAcier.jpg": require("../../assets/categories/ferAcier.jpg"),
  "filAttache.jpg": require("../../assets/categories/filAttache.jpg"),
  "isolation.jpg": require("../../assets/categories/isolation.jpg"),
  "poutrelleTreillis.jpg": require("../../assets/categories/poutrelleTreillis.jpg"),
};

export default function CategoryItem({ category, onPress }) {
  const { language } = useLanguage();

  if (!category) {
    console.error("❌ Missing category data:", category);
    return null;
  }

  const { name_fr, name_ar, icon } = category;
  const displayName = language === "ar" ? name_ar : name_fr;
  const imageSource = icons[icon];

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {imageSource ? (
        <Image source={imageSource} style={styles.icon} />
      ) : (
        <View style={styles.placeholderIcon}>
          <Text style={styles.placeholderText}>?</Text>
        </View>
      )}
      <Text style={styles.name}>{displayName || "Sans nom"}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    margin: 10,
    padding: 8,
    backgroundColor: "#fff",
    borderRadius: 12,
    elevation: 2,
  },
  icon: {
    width: 60,
    height: 60,
    resizeMode: "contain",
    marginBottom: 6,
  },
  placeholderIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  placeholderText: {
    fontSize: 22,
    color: "#999",
  },
  name: {
    fontSize: 13,
    fontWeight: "600",
    color: "#7B3F00",
    textAlign: "center",
  },
});
