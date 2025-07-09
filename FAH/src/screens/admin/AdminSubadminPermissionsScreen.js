import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import api from "../../services/api";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AdminSubadminPermissionsScreen() {
  const navigation = useNavigation();
  const [subadmins, setSubadmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [accessRights, setAccessRights] = useState([]);
  const [currentSubadmin, setCurrentSubadmin] = useState(null);

  const fetchSubadmins = async () => {
    try {
      const response = await api.admin.users.getAll();
      const filteredSubadmins = response?.users?.filter(
        (user) => user.role === "subadmin"
      );
      setSubadmins(filteredSubadmins || []);
    } catch (error) {
      console.error("❌ Failed to fetch subadmins:", error);
      Alert.alert("Erreur", "Impossible de charger les sous-admins.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchSubadmins();
  };

  const createSubadmin = async () => {
    if (!name || !phoneNumber || !password) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs obligatoires.");
      return;
    }

    try {
      const subadminData = {
        name,
        phone_number: phoneNumber,
        password,
        role: "subadmin",
        status: "active",
        access_rights: accessRights,
      };
      await api.admin.users.create(subadminData);
      Alert.alert("Succès", "Sous-admin créé avec succès !");
      fetchSubadmins();
      setModalVisible(false);
      resetForm();
    } catch (error) {
      console.error("❌ Failed to create subadmin:", error);
      Alert.alert("Erreur", "Impossible de créer le sous-admin.");
    }
  };

  const updateSubadminAccess = async () => {
    if (!accessRights.length) {
      Alert.alert("Erreur", "Veuillez spécifier au moins un droit d'accès.");
      return;
    }

    try {
      await api.admin.users.update(currentSubadmin.id, {
        access_rights: accessRights,
      });
      Alert.alert("Succès", "Droits d'accès mis à jour avec succès !");
      fetchSubadmins();
      setEditModalVisible(false);
      resetForm();
    } catch (error) {
      console.error("❌ Failed to update subadmin access:", error);
      Alert.alert("Erreur", "Impossible de mettre à jour les droits d'accès.");
    }
  };

  const deleteSubadmin = async (id) => {
    if (!id) {
      console.error("❌ Subadmin ID is undefined. Cannot delete subadmin.");
      Alert.alert("Erreur", "L'ID du sous-admin est invalide.");
      return;
    }

    Alert.alert(
      "Supprimer le sous-admin",
      "Êtes-vous sûr de vouloir supprimer ce sous-admin ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await api.admin.users.delete(id);
              Alert.alert("Succès", "Sous-admin supprimé avec succès !");
              fetchSubadmins();
            } catch (error) {
              console.error(
                `❌ Failed to delete subadmin with ID ${id}:`,
                error.message
              );
              Alert.alert("Erreur", "Impossible de supprimer ce sous-admin.");
            }
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setName("");
    setPhoneNumber("");
    setPassword("");
    setAccessRights([]);
    setCurrentSubadmin(null);
  };

  useEffect(() => {
    fetchSubadmins();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.userInfo}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.phone}>
            <Feather name="phone" size={14} color="#8B4513" />{" "}
            {item.phone_number}
          </Text>
        </View>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>Sous-admin</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.label}>Droits d'accès</Text>
        <Text style={styles.value}>
          {item.access_rights?.join(", ") || "Aucun droit spécifié"}
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => {
            setCurrentSubadmin(item);
            setAccessRights(item.access_rights || []);
            setEditModalVisible(true);
          }}
        >
          <Feather name="edit-2" size={20} color="#fff" />
          <Text style={styles.buttonText}>Modifier</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteSubadmin(item.id)}
        >
          <Feather name="trash-2" size={20} color="#fff" />
          <Text style={styles.buttonText}>Supprimer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>Chargement des sous-admins...</Text>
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
          <Text style={styles.title}>Sous-admins</Text>
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <Feather name="refresh-cw" size={20} color="#8B4513" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={subadmins}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="users" size={48} color="#8B4513" />
              <Text style={styles.emptyText}>Aucun sous-admin trouvé</Text>
              <Text style={styles.emptySubtext}>
                Ajoutez des sous-admins pour déléguer des accès
              </Text>
            </View>
          }
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Feather name="plus" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Ajouter un sous-admin</Text>
        </TouchableOpacity>

        {/* Create Subadmin Modal */}
        <Modal visible={modalVisible} animationType="slide" transparent={true}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Créer un sous-admin</Text>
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
                <Text style={styles.inputLabel}>Nom</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nom du sous-admin"
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Numéro de téléphone</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+33 6 XX XX XX XX"
                  keyboardType="phone-pad"
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mot de passe</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Mot de passe sécurisé"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Droits d'accès</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: products, categories, orders"
                  value={accessRights.join(", ")}
                  onChangeText={(text) =>
                    setAccessRights(text.split(",").map((item) => item.trim()))
                  }
                />
                <Text style={styles.inputHelper}>
                  Séparez les droits par des virgules
                </Text>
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
                  onPress={createSubadmin}
                >
                  <Text style={styles.modalButtonTextPrimary}>Créer</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Edit Access Rights Modal */}
        <Modal
          visible={editModalVisible}
          animationType="slide"
          transparent={true}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  Modifier les droits d'accès
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setEditModalVisible(false);
                    resetForm();
                  }}
                >
                  <Feather name="x" size={24} color="#8B4513" />
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Droits d'accès</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: products, categories, orders"
                  value={accessRights.join(", ")}
                  onChangeText={(text) =>
                    setAccessRights(text.split(",").map((item) => item.trim()))
                  }
                />
                <Text style={styles.inputHelper}>
                  Séparez les droits par des virgules
                </Text>
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonSecondary]}
                  onPress={() => {
                    setEditModalVisible(false);
                    resetForm();
                  }}
                >
                  <Text style={styles.modalButtonTextSecondary}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonPrimary]}
                  onPress={updateSubadminAccess}
                >
                  <Text style={styles.modalButtonTextPrimary}>Enregistrer</Text>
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
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EFD3BF",
  },
  userInfo: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    color: "#594039",
    marginBottom: 4,
  },
  phone: {
    fontSize: 14,
    color: "#7D6B63",
    flexDirection: "row",
    alignItems: "center",
  },
  statusBadge: {
    backgroundColor: "#F3BE95",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: "#8B4513",
    fontSize: 12,
    fontWeight: "600",
  },
  cardBody: {
    padding: 16,
  },
  label: {
    fontSize: 12,
    color: "#7D6B63",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 16,
    color: "#594039",
    marginBottom: 12,
  },
  buttonContainer: {
    flexDirection: "row",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#EFD3BF",
  },
  editButton: {
    flex: 1,
    backgroundColor: "#8B4513",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: "#A6522B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    marginLeft: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  buttonText: {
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
  inputHelper: {
    fontSize: 12,
    color: "#7D6B63",
    marginTop: 4,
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
