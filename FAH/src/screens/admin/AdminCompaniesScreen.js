import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Alert,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Image,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import api from "../../services/api";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AdminCompaniesScreen() {
  const navigation = useNavigation();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentCompany, setCurrentCompany] = useState(null);
  const [companyName, setCompanyName] = useState("");
  const [companyCategory, setCompanyCategory] = useState("");
  const [companyLogo, setCompanyLogo] = useState(null);

  const fetchCompanies = useCallback(async () => {
    try {
      const response = await api.admin.companies.getAll();
      setCompanies(response.companies || []);
    } catch (error) {
      console.error("❌ Failed to fetch companies:", error);
      Alert.alert("Erreur", "Impossible de charger les entreprises.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchCompanies();
  };

  const handleSaveCompany = async () => {
    const data = {
      name: companyName,
      description: companyDescription,
      category_id: selectedCategoryId,
    };
    // 👇 ADD THIS HERE:
    console.log("🛠️ Editing company with ID:", company?._id);
    try {
      if (company?._id) {
        await api.admin.companies.update(company._id, data); // ✅ Update
      } else {
        await api.admin.companies.create(data); // ✅ Create
      }

      Alert.alert("Succès", "Entreprise enregistrée !");
      fetchCompanies(); // or refresh list
      closeModal(); // close modal or reset form
    } catch (error) {
      console.error("❌ Failed to save company:", error);
      Alert.alert("Erreur", "Impossible d'enregistrer l'entreprise.");
    }
  };

  const handleDeleteCompany = async (id) => {
    if (!id) {
      console.error("❌ Company ID is undefined. Cannot delete company.");
      Alert.alert(
        "Erreur",
        "L'ID de l'entreprise est invalide. Impossible de supprimer l'entreprise."
      );
      return;
    }

    Alert.alert(
      "Supprimer l'entreprise",
      "Êtes-vous sûr de vouloir supprimer cette entreprise ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await api.admin.companies.delete(id); // ✅ Ensure the correct ID is passed
              Alert.alert("Succès", "Entreprise supprimée avec succès !");
              fetchCompanies(); // Refresh the list after deletion
            } catch (error) {
              console.error(
                `❌ Failed to delete company with ID ${id}:`,
                error.message
              );
              Alert.alert(
                "Erreur",
                "Impossible de supprimer l'entreprise. Veuillez réessayer."
              );
            }
          },
        },
      ]
    );
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setCompanyLogo(result.assets[0].uri);
    }
  };

  const resetForm = () => {
    setCompanyName("");
    setCompanyCategory("");
    setCompanyLogo(null);
    setCurrentCompany(null);
  };

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>Chargement des entreprises...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        {item.logo ? (
          <Image source={{ uri: item.logo }} style={styles.logo} />
        ) : (
          <View style={styles.logoPlaceholder}>
            <Feather name="briefcase" size={24} color="#8B4513" />
          </View>
        )}
        <View style={styles.companyInfo}>
          <Text style={styles.companyName}>{item.name}</Text>
          <Text style={styles.companyCategory}>
            {item.category || "Catégorie non spécifiée"}
          </Text>
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => {
            setCurrentCompany(item);
            setCompanyName(item.name);
            setCompanyCategory(item.category || "");
            setCompanyLogo(item.logo);
            setModalVisible(true);
          }}
        >
          <Feather name="edit-2" size={20} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteCompany(item._id)} // Pass `_id` directly
        >
          <Feather name="trash-2" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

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
          <Text style={styles.title}>Entreprises</Text>
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <Feather name="refresh-cw" size={20} color="#8B4513" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={companies}
          keyExtractor={(item) => item.id || item._id} // Ajout d'une clé unique
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="briefcase" size={48} color="#8B4513" />
              <Text style={styles.emptyText}>Aucune entreprise trouvée</Text>
              <Text style={styles.emptySubtext}>
                Commencez par ajouter une nouvelle entreprise
              </Text>
            </View>
          }
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            resetForm();
            setModalVisible(true);
          }}
        >
          <Feather name="plus" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Ajouter une entreprise</Text>
        </TouchableOpacity>

        <Modal visible={modalVisible} animationType="slide" transparent={true}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {currentCompany
                    ? "Modifier l'entreprise"
                    : "Nouvelle entreprise"}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setModalVisible(false);
                    resetForm();
                  }}
                >
                  <Feather name="x" size={24} color="#8B4513" />
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nom de l'entreprise</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Apple, Google..."
                  value={companyName}
                  onChangeText={setCompanyName}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Catégorie</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Technologie, Services..."
                  value={companyCategory}
                  onChangeText={setCompanyCategory}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Logo de l'entreprise</Text>
                <TouchableOpacity
                  style={styles.imagePickerButton}
                  onPress={pickImage}
                >
                  <Feather
                    name={companyLogo ? "edit-2" : "upload"}
                    size={20}
                    color="#8B4513"
                  />
                  <Text style={styles.imagePickerText}>
                    {companyLogo ? "Modifier le logo" : "Ajouter un logo"}
                  </Text>
                </TouchableOpacity>
                {companyLogo && (
                  <Image source={{ uri: companyLogo }} style={styles.preview} />
                )}
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonSecondary]}
                  onPress={() => {
                    setModalVisible(false);
                    resetForm();
                  }}
                >
                  <Text style={styles.modalButtonTextSecondary}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonPrimary]}
                  onPress={handleSaveCompany}
                >
                  <Text style={styles.modalButtonTextPrimary}>
                    {currentCompany ? "Modifier" : "Créer"}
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
    alignItems: "center",
    padding: 16,
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  logoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFF5EC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#594039",
    marginBottom: 4,
  },
  companyCategory: {
    fontSize: 14,
    color: "#7D6B63",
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
  imagePickerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    backgroundColor: "#FFF5EC",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#8B4513",
    borderStyle: "dashed",
  },
  imagePickerText: {
    marginLeft: 8,
    fontSize: 16,
    color: "#8B4513",
    fontWeight: "600",
  },
  preview: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignSelf: "center",
    marginTop: 16,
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
