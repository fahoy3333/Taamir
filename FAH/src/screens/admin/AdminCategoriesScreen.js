import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
  Modal,
  TextInput,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import api from "../../services/api";
import { useLanguage } from "../../context/LanguageContext";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AdminCategoriesScreen() {
  const navigation = useNavigation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  // const { language } = useLanguage(); // Désactivé, on garde uniquement le français
  // Toutes les chaînes, labels, titres, alertes doivent rester en français uniquement.
  // Commentez ou supprimez toute logique ou affichage en arabe/darija dans ce fichier et dans toute l'app.
  // Par exemple :
  // const label = language === "ar" ? "..." : "Texte en français";
  // devient :
  // const label = "Texte en français";

  const fetchCategories = useCallback(async () => {
    try {
      const response = await api.admin.categories.getAll();
      setCategories(response.categories || []);
    } catch (error) {
      console.error("❌ Failed to fetch categories:", error);
      Alert.alert("Erreur", "Impossible de charger les catégories.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    console.log("🔄 Refreshing categories...");
    fetchCategories();
  };

  const handleSaveCategory = async () => {
    if (!categoryName.trim()) {
      Alert.alert("Erreur", "Le nom de la catégorie est requis.");
      return;
    }

    try {
      if (currentCategory) {
        await api.admin.categories.update(currentCategory._id, {
          name: categoryName, // Envoyer uniquement 'name'
        });
        Alert.alert("Succès", "Catégorie mise à jour avec succès !");
      } else {
        await api.admin.categories.create({
          name: categoryName, // Envoyer uniquement 'name'
        });
        Alert.alert("Succès", "Catégorie créée avec succès !");
      }
      fetchCategories();
      setModalVisible(false);
      setCategoryName("");
      setCurrentCategory(null);
    } catch (error) {
      console.error("❌ Failed to save category:", error);
      Alert.alert("Erreur", "Impossible d'enregistrer la catégorie.");
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!id) {
      console.error("❌ Category ID is undefined. Cannot delete category.");
      Alert.alert("Erreur", "L'ID de la catégorie est invalide.");
      return;
    }

    Alert.alert(
      "Supprimer la catégorie",
      "Êtes-vous sûr de vouloir supprimer cette catégorie ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await api.admin.categories.delete(id);
              Alert.alert("Succès", "Catégorie supprimée avec succès !");
              fetchCategories();
            } catch (error) {
              console.error(
                `❌ Failed to delete category with ID ${id}:`,
                error.message
              );
              if (error.response?.status === 400) {
                Alert.alert("Erreur", "La catégorie contient des produits.");
              } else {
                Alert.alert("Erreur", "Impossible de supprimer la catégorie.");
              }
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>Chargement des catégories...</Text>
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
          <Text style={styles.title}>Catégories</Text>
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <Feather name="refresh-cw" size={20} color="#8B4513" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        >
          {categories.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Feather name="folder" size={48} color="#8B4513" />
              <Text style={styles.emptyText}>Aucune catégorie trouvée</Text>
              <Text style={styles.emptySubtext}>
                Commencez par ajouter une nouvelle catégorie
              </Text>
            </View>
          ) : (
            categories.map((category) => (
              <View key={category.id || category._id} style={styles.card}>
                <View style={styles.cardContent}>
                  <View style={styles.categoryIcon}>
                    <Feather name="folder" size={24} color="#8B4513" />
                  </View>
                  <Text style={styles.categoryName}>{category.name}</Text>
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => {
                      setCurrentCategory(category);
                      setCategoryName(category.name);
                      setModalVisible(true);
                    }}
                  >
                    <Feather name="edit-2" size={20} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteCategory(category._id)} // ✅ Use _id
                  >
                    <Feather name="trash-2" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setCurrentCategory(null);
            setCategoryName("");
            setModalVisible(true);
          }}
        >
          <Feather name="plus" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Ajouter une catégorie</Text>
        </TouchableOpacity>

        <Modal visible={modalVisible} animationType="slide" transparent={true}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {currentCategory
                    ? "Modifier la catégorie"
                    : "Nouvelle catégorie"}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setModalVisible(false);
                    setCategoryName("");
                    setCurrentCategory(null);
                  }}
                >
                  <Feather name="x" size={24} color="#8B4513" />
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nom de la catégorie</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Électronique, Vêtements..."
                  value={categoryName}
                  onChangeText={setCategoryName}
                />
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonSecondary]}
                  onPress={() => {
                    setModalVisible(false);
                    setCategoryName("");
                    setCurrentCategory(null);
                  }}
                >
                  <Text style={styles.modalButtonTextSecondary}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonPrimary]}
                  onPress={handleSaveCategory}
                >
                  <Text style={styles.modalButtonTextPrimary}>
                    {currentCategory ? "Modifier" : "Créer"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
  content: {
    flex: 1,
  },
  scrollContent: {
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
    alignItems: "center",
    padding: 16,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFF5EC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#594039",
    flex: 1,
  },
  cardActions: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#EFD3BF",
    padding: 12,
  },
  editButton: {
    flex: 1,
    backgroundColor: "#8B4513",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 8,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: "#A6522B",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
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
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    width: "100%",
    maxWidth: 500,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#8B4513",
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#594039",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#EFD3BF",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#594039",
    backgroundColor: "#FFF5EC",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 20,
  },
  modalButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginLeft: 12,
  },
  modalButtonPrimary: {
    backgroundColor: "#8B4513",
  },
  modalButtonSecondary: {
    backgroundColor: "#FFF5EC",
    borderWidth: 1,
    borderColor: "#8B4513",
  },
  modalButtonTextPrimary: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  modalButtonTextSecondary: {
    color: "#8B4513",
    fontWeight: "600",
    fontSize: 16,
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
