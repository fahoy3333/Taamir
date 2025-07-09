import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import api from "../../services/api";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AdminUsersScreen() {
  const navigation = useNavigation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchApprovedUsers = async () => {
    try {
      const response = await api.admin.users.getAll();
      setUsers(response?.users || []);
    } catch (error) {
      console.error("❌ Failed to fetch users:", error);
      Alert.alert("Erreur", "Impossible de charger les utilisateurs.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchApprovedUsers();
  };

  const deleteUser = async (id) => {
    if (!id) {
      console.error("❌ User ID is undefined. Cannot delete user.");
      Alert.alert("Erreur", "L'ID de l'utilisateur est invalide.");
      return;
    }

    Alert.alert(
      "Supprimer l'utilisateur",
      "Êtes-vous sûr de vouloir supprimer cet utilisateur ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await api.admin.users.delete(id);
              Alert.alert("Succès", "Utilisateur supprimé avec succès !");
              fetchApprovedUsers();
            } catch (error) {
              console.error(
                `❌ Failed to delete user with ID ${id}:`,
                error.message
              );
              Alert.alert("Erreur", "Impossible de supprimer cet utilisateur.");
            }
          },
        },
      ]
    );
  };

  const approveUser = async (id) => {
    if (!id) {
      Alert.alert(
        "Erreur",
        "ID de l'utilisateur manquant. Impossible d'accepter."
      );
      return;
    }

    Alert.alert(
      "Accepter l'utilisateur",
      "Êtes-vous sûr de vouloir accepter cet utilisateur ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Accepter",
          style: "default",
          onPress: async () => {
            try {
              await api.admin.users.approve(id);
              Alert.alert("Succès", "Utilisateur accepté avec succès !");
              fetchApprovedUsers(); // Refresh the list after approval
            } catch (error) {
              console.error(
                `❌ Error approving user with ID ${id}:`,
                error.message
              );
              Alert.alert("Erreur", "Impossible d'accepter cet utilisateur.");
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    fetchApprovedUsers();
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
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: item.role === "admin" ? "#F3BE95" : "#EFD3BF" },
          ]}
        >
          <Text style={styles.statusText}>{item.role}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.label}>Statut</Text>
        <Text style={styles.value}>{item.status}</Text>

        {item.company && (
          <>
            <Text style={styles.label}>Entreprise</Text>
            <Text style={styles.value}>{item.company}</Text>
          </>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => {
            console.log("👤 User item:", item);
            deleteUser(item.id || item._id);
          }}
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
          <Text style={styles.loadingText}>Chargement des utilisateurs...</Text>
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
          <Text style={styles.title}>Utilisateurs approuvés</Text>
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <Feather name="refresh-cw" size={20} color="#8B4513" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={users}
          keyExtractor={(item) => item.id || item._id} // Ajout d'une clé unique
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="users" size={48} color="#8B4513" />
              <Text style={styles.emptyText}>Aucun utilisateur trouvé</Text>
              <Text style={styles.emptySubtext}>
                La liste des utilisateurs est vide
              </Text>
            </View>
          }
        />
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
    paddingBottom: 40,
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
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: "#8B4513",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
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
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#EFD3BF",
  },
  deleteButton: {
    backgroundColor: "#A6522B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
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
