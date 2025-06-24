import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import api from "../../services/api";

export default function AdminProductsScreen() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.admin.products.getAll();
      setProducts(response);
    } catch (error) {
      console.error("❌ Error fetching products:", error.message);
      Alert.alert("Erreur", "Impossible de récupérer les produits.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id) {
      Alert.alert("Erreur", "ID de produit manquant. Impossible de supprimer.");
      return;
    }
    try {
      await api.admin.products.delete(id);
      Alert.alert("Succès", "Produit supprimé avec succès.");
      fetchProducts(); // Refresh the list after deletion
    } catch (error) {
      console.error(`❌ Error deleting product ${id}:`, error.message);
      Alert.alert("Erreur", "Impossible de supprimer le produit.");
    }
  };

  const handleModify = async (id, updatedData) => {
    if (!id) {
      Alert.alert("Erreur", "ID de produit manquant. Impossible de modifier.");
      return;
    }
    try {
      await api.admin.products.update(id, updatedData);
      Alert.alert("Succès", "Produit modifié avec succès.");
      fetchProducts(); // Refresh the list after modification
    } catch (error) {
      console.error(`❌ Error modifying product ${id}:`, error.message);
      Alert.alert("Erreur", "Impossible de modifier le produit.");
    }
  };

  const renderProductItem = ({ item }) => (
    <View style={styles.productItem}>
      <Text style={styles.productName}>{item.name}</Text>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.modifyButton}
          onPress={() => handleModify(item.id, { name: "Updated Product" })}
        >
          <Feather name="edit" size={20} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
        >
          <Feather name="trash-2" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B4513" />
        <Text style={styles.loadingText}>Chargement des produits...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={products}
      keyExtractor={(item) => item.id}
      renderItem={renderProductItem}
      contentContainerStyle={styles.listContainer}
      ListEmptyComponent={() => (
        <Text style={styles.emptyText}>Aucun produit trouvé.</Text>
      )}
    />
  );
}

const styles = StyleSheet.create({
  productItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  productName: {
    fontSize: 16,
    color: "#333",
  },
  actions: {
    flexDirection: "row",
  },
  modifyButton: {
    backgroundColor: "#FFA500",
    padding: 8,
    borderRadius: 8,
    marginRight: 8,
  },
  deleteButton: {
    backgroundColor: "#FF3B30",
    padding: 8,
    borderRadius: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF5EC",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#8B4513",
  },
  listContainer: {
    padding: 16,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
    color: "#8B4513",
  },
});
