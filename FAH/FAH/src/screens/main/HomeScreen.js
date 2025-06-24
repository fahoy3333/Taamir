"use client";

import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  FlatList,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
  I18nManager,
} from "react-native";
import Header from "../../components/ui/Header.jsx";
import SearchBar from "../../components/ui/SearchBar.jsx";
import { useFilter } from "../../context/FilterContext";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useNavigation } from "@react-navigation/native";
import api from "../../services/api";

export default function HomeScreen() {
  const { searchQuery, setSearchQuery } = useFilter();
  const { isAuthenticated } = useAuth();
  const { language } = useLanguage();
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.categories.getAll();
        console.log("Fetched categories:", response);
        setCategories(response || []);
        setFilteredCategories(response || []);
      } catch (error) {
        console.error("❌ Failed to fetch categories:", error);
        Alert.alert(
          language === "ar" ? "خطأ" : "Erreur",
          language === "ar"
            ? "تعذر تحميل الفئات. حاول مرة أخرى لاحقًا."
            : "Impossible de charger les catégories. Veuillez réessayer plus tard."
        );
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) fetchCategories();
    else setLoading(false);
  }, [isAuthenticated, language]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = categories.filter((category) => {
        const name = language === "ar" ? category.name_ar : category.name_fr;
        return name.toLowerCase().includes(searchQuery.toLowerCase());
      });
      setFilteredCategories(filtered);
    } else {
      setFilteredCategories(categories);
    }
  }, [searchQuery, categories, language]);

  useEffect(() => {
    if (language === "ar") {
      I18nManager.forceRTL(true);
    } else {
      I18nManager.forceRTL(false);
    }
  }, [language]);

  const handleCategoryPress = (category) => {
    if (!category || !category.id) {
      Alert.alert(
        language === "ar" ? "خطأ" : "Erreur",
        language === "ar"
          ? "بيانات الفئة مفقودة."
          : "Les données de la catégorie sont manquantes."
      );
      return;
    }
    navigation.navigate("Companies", { category });
  };

  const renderCategoryRow = ({ item }) => {
    const imagePath = getCategoryImage(item.icon);
    const displayName = language === "ar" ? item.name_ar : item.name_fr;

    return (
      <TouchableOpacity
        key={item.id || item._id}
        style={styles.categoryItem}
        onPress={() => handleCategoryPress(item)}
      >
        <Image source={imagePath} style={styles.image} />
        <Text style={styles.categoryName}>{displayName}</Text>
      </TouchableOpacity>
    );
  };

  const getCategoryImage = (filename) => {
    const map = {
      "agreggats.jpg": require("../../../assets/categories/agreggats.jpg"),
      "bitume.jpg": require("../../../assets/categories/bitume.jpg"),
      "boisMadrier.jpg": require("../../../assets/categories/boisMadrier.jpg"),
      "briqueRouge.jpg": require("../../../assets/categories/briqueRouge.jpg"),
      "ciment.jpg": require("../../../assets/categories/ciment.png"),
      "cimentColle.jpg": require("../../../assets/categories/Ciment Colle.png"),
      "ferAcier.jpg": require("../../../assets/categories/ferAcier.jpg"),
      "filAttache.jpg": require("../../../assets/categories/filAttache.jpg"),
      "isolation.jpg": require("../../../assets/categories/isolation.png"),
      "poutrelleTreillis.jpg": require("../../../assets/categories/poutrelleTreillis.jpg"),
    };

    return map[filename] || require("../../../assets/icon.png");
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>
            {language === "ar"
              ? "جارٍ تحميل الفئات..."
              : "Chargement des catégories..."}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder={
          language === "ar"
            ? "ابحث عن الفئات..."
            : "Rechercher des catégories..."
        }
      />
      <FlatList
        data={filteredCategories}
        renderItem={renderCategoryRow}
        keyExtractor={(item) => item.id || item._id}
        contentContainerStyle={styles.categoriesContainer}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {language === "ar" ? "لا توجد فئات" : "Aucune catégorie trouvée"}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF5EC",
  },
  categoriesContainer: {
    flexGrow: 1,
    paddingBottom: 30,
    paddingHorizontal: 16,
  },
  categoryItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 24,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#D3B8AE",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 140,
    resizeMode: "cover",
  },
  categoryName: {
    position: "absolute",
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    width: "100%",
    paddingVertical: 8,
    bottom: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#8B4513",
    fontSize: 16,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
    marginTop: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#8B4513",
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 20,
  },
});
