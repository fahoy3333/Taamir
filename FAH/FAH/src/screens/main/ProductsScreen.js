"use client";

import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  FlatList,
  ActivityIndicator,
  Text,
  Alert,
  StyleSheet,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useCart } from "../../context/CartContext";
import api from "../../services/api";
import Header from "../../components/ui/Header";
import BottomNavigation from "../../components/BottomNavigation";
import ProductItem from "../../components/product/ProductItem";

export default function ProductsScreen() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const navigation = useNavigation();
  const route = useRoute();
  const { companyId, categoryId } = route.params;

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.admin.products.getAll({ companyId });
        setProducts(response || []);
      } catch (error) {
        console.error("❌ Failed to fetch products:", error);
        Alert.alert(
          "Erreur",
          "Impossible de charger les produits. Veuillez réessayer plus tard."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [companyId]);

  const handleAddToCart = (product) => {
    addToCart({
      ...product,
      company: companyId,
      categoryId,
    });
    Alert.alert("Ajouté", "Produit ajouté au panier.");
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Produits" showBackButton />

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>Chargement des produits...</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) =>
            item?._id?.toString() ||
            item?.id?.toString() ||
            Math.random().toString()
          }
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <ProductItem
              product={item}
              onAdd={() => handleAddToCart(item)}
              showAddButton={true}
            />
          )}
          ListEmptyComponent={() => (
            <Text style={styles.emptyText}>Aucun produit trouvé</Text>
          )}
        />
      )}

      <BottomNavigation activeTab="Home" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12, // Added marginTop
    flex: 1,
    backgroundColor: "#F9F9F9",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: "#999",
    fontSize: 16,
  },
});
