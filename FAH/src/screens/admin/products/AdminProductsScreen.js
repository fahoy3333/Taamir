import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  Platform,
  Image,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../../context/AuthContext";
import api from "../../../services/api";
import { SafeAreaView } from "react-native-safe-area-context";

const MATERIAL_UNITS = {
  BAGS: "sacs",
  TONS: "tonnes",
  CUBIC_METERS: "m³",
  PIECES: "pcs",
  SQUARE_METERS: "m²",
  KILOGRAMS: "kg",
};

export default function AdminProductsScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState({});
  const [companies, setCompanies] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchProductsAndRelations = useCallback(async () => {
    setError(null);
    try {
      const [productsResponse, categoriesResponse, companiesResponse] =
        await Promise.all([
          api.admin.products.getAll(),
          api.admin.categories.getAll(),
          api.admin.companies.getAll(),
        ]);

      const categoriesMap = {};
      categoriesResponse.categories.forEach((category) => {
        categoriesMap[category._id] = category.name_fr;
      });

      const companiesMap = {};
      companiesResponse.companies.forEach((company) => {
        companiesMap[company._id] = company.name;
      });

      setProducts(productsResponse.products || []);
      setCategories(categoriesMap);
      setCompanies(companiesMap);
    } catch (error) {
      console.error(
        "❌ Failed to fetch products, categories, or companies:",
        error
      );
      setError("Impossible de charger les produits.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProductsAndRelations();
  };

  useEffect(() => {
    if (!user || user.role !== "admin") {
      Alert.alert(
        "Accès refusé",
        "Vous n'avez pas les permissions nécessaires."
      );
      navigation.goBack();
      return;
    }
    fetchProductsAndRelations();
  }, [fetchProductsAndRelations, user, navigation]);

  const handleDelete = async (id) => {
    if (!id) {
      console.error("❌ Product ID is undefined. Cannot delete product.");
      Alert.alert("Erreur", "L'ID du produit est invalide.");
      return;
    }

    Alert.alert(
      "Supprimer le produit",
      "Êtes-vous sûr de vouloir supprimer ce produit ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await api.admin.products.delete(id);
              Alert.alert("Succès", "Produit supprimé avec succès !");
              fetchProductsAndRelations();
            } catch (error) {
              console.error(
                `❌ Failed to delete product with ID ${id}:`,
                error.message
              );
              Alert.alert("Erreur", "Impossible de supprimer le produit.");
            }
          },
        },
      ]
    );
  };

  const handleModify = async (id, updatedData) => {
    // Correction stricte : refuse tout appel sans id string non vide et données non vides
    let idToSend = id;
    if (typeof id === "object" && id !== null && id.toString) {
      idToSend = id.toString();
    }
    const validId = typeof idToSend === "string" && idToSend.trim().length > 0;
    const validData =
      updatedData &&
      typeof updatedData === "object" &&
      !Array.isArray(updatedData) &&
      Object.keys(updatedData).length > 0;

    if (!validId) {
      Alert.alert(
        "Erreur",
        "L'ID du produit est manquant ou invalide. Impossible d'enregistrer."
      );
      return;
    }
    if (!validData) {
      Alert.alert(
        "Erreur",
        "Aucune donnée à enregistrer. Modifiez au moins un champ avant de sauvegarder."
      );
      return;
    }

    try {
      await api.admin.products.update(idToSend, updatedData);
      Alert.alert("Succès", "Produit modifié avec succès !");
      fetchProductsAndRelations();
    } catch (error) {
      console.error(
        `❌ Failed to modify product with ID ${idToSend}:`,
        error.message
      );
      Alert.alert("Erreur", "Impossible de modifier le produit.");
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>Chargement des produits...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.mainContent}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Feather name="arrow-left" size={24} color="#8B4513" />
          </TouchableOpacity>
          <Text style={styles.title}>Matériaux de Construction</Text>
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <Feather name="refresh-cw" size={20} color="#8B4513" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={products}
          keyExtractor={(item) => item._id} // ✅ Use _id
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardContent}>
                {item.image ? (
                  <Image
                    source={{ uri: item.image }}
                    style={styles.productImage}
                  />
                ) : (
                  <View style={styles.productIcon}>
                    <Feather name="package" size={24} color="#8B4513" />
                  </View>
                )}
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{item.name_fr}</Text>
                  <Text style={styles.productCategory}>
                    {categories[item.category_id] || "Catégorie non spécifiée"}
                  </Text>
                  <Text style={styles.productCompany}>
                    {companies[item.company_id] || "Entreprise non spécifiée"}
                  </Text>
                  <View style={styles.productDetails}>
                    <View style={styles.detailItem}>
                      <Feather name="tag" size={16} color="#7D6B63" />
                      <Text style={styles.detailText}>
                        {item.price} MAD/{item.unit || "unité"}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Feather name="box" size={16} color="#7D6B63" />
                      <Text style={styles.detailText}>
                        Stock: {item.stock || 0} {item.unit || "unités"}
                      </Text>
                    </View>
                  </View>
                  {item.specifications && (
                    <View style={styles.specificationsList}>
                      {Object.entries(item.specifications).map(
                        ([key, value]) => (
                          <Text key={key} style={styles.specText}>
                            {key}: {value}
                          </Text>
                        )
                      )}
                    </View>
                  )}
                </View>
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() =>
                    navigation.navigate("EditProduct", {
                      product: item,
                      categories,
                      companies,
                      units: MATERIAL_UNITS,
                      onGoBack: fetchProductsAndRelations,
                    })
                  }
                >
                  <Feather name="edit-2" size={20} color="#fff" />
                  <Text style={styles.actionButtonText}>Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(item._id)} // ✅ Use _id
                >
                  <Feather name="trash-2" size={20} color="#fff" />
                  <Text style={styles.actionButtonText}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="package" size={48} color="#8B4513" />
              <Text style={styles.emptyText}>Aucun matériau trouvé</Text>
              <Text style={styles.emptySubtext}>
                Commencez par ajouter un nouveau matériau
              </Text>
            </View>
          }
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={() =>
            navigation.navigate("AddProduct", {
              categories,
              companies,
              units: MATERIAL_UNITS,
            })
          }
        >
          <Feather name="plus" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Ajouter un matériau</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12, // Added marginTop
    flex: 1,
    backgroundColor: "#FFF5EC",
  },
  mainContent: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? 40 : 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#FAE9DD",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 3,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFF5EC",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  refreshBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFF5EC",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#8B4513",
    flex: 1,
    textAlign: "center",
  },
  listContent: {
    padding: 16,
    paddingBottom: 90,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 3,
    borderWidth: 1,
    borderColor: "rgba(139, 69, 19, 0.1)",
  },
  cardContent: {
    flexDirection: "row",
    padding: 16,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 16,
  },
  productIcon: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: "#FFF5EC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#594039",
    marginBottom: 4,
  },
  productCategory: {
    fontSize: 14,
    color: "#7D6B63",
    marginBottom: 2,
  },
  productCompany: {
    fontSize: 14,
    color: "#7D6B63",
    marginBottom: 8,
  },
  productDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    fontSize: 14,
    color: "#594039",
    fontWeight: "500",
  },
  specificationsList: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#EFD3BF",
  },
  specText: {
    fontSize: 12,
    color: "#7D6B63",
    marginBottom: 2,
  },
  cardActions: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#EFD3BF",
    padding: 12,
  },
  editButton: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#8B4513",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  deleteButton: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#A6522B",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    marginLeft: 8,
  },
  addButton: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#8B4513",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#8B4513",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#7D6B63",
    marginTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF5EC",
    paddingTop: Platform.OS === "android" ? 40 : 0,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#8B4513",
  },
});
