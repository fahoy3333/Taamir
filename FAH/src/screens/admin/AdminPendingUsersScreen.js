// 📄 AdminPendingUsersScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import api from "../../services/api";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AdminPendingUsersScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPendingUsers = async () => {
    try {
      const response = await api.admin.users.getPending();
      setPendingUsers(response.users || []);
    } catch (error) {
      if (error.message.includes("Refresh token missing or expired")) {
        Alert.alert(
          "Session expirée",
          "Votre session a expiré. Veuillez vous reconnecter."
        );
      } else {
        console.error("❌ Failed to fetch pending users:", error.message);
        Alert.alert(
          "Erreur de chargement",
          "Impossible de charger les utilisateurs en attente."
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPendingUsers();
  };

  const approveUser = async (id) => {
    try {
      await api.admin.users.approve(id);
      Alert.alert("Succès", "L'utilisateur a été approuvé avec succès !");
      fetchPendingUsers();
    } catch (error) {
      console.error("Erreur lors de l'approbation :", error);
      Alert.alert("Erreur", "Impossible d'approuver cet utilisateur.");
    }
  };

  const rejectUser = async (id) => {
    if (!id) {
      Alert.alert(
        "Erreur",
        "ID de l'utilisateur manquant. Impossible de rejeter."
      );
      return;
    }

    Alert.alert(
      "Rejeter l'utilisateur",
      "Êtes-vous sûr de vouloir rejeter cet utilisateur ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Rejeter",
          style: "destructive",
          onPress: async () => {
            try {
              await api.admin.users.reject(id);
              Alert.alert("Succès", "Utilisateur rejeté avec succès !");
              fetchPendingUsers(); // Refresh the list after rejection
            } catch (error) {
              console.error(
                `❌ Error rejecting user with ID ${id}:`,
                error.message
              );
              Alert.alert("Erreur", "Impossible de rejeter cet utilisateur.");
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  if (user?.role !== "admin") {
    return (
      <SafeAreaView style={styles.restrictedContainer}>
        <View style={styles.restrictedContent}>
          <Feather name="alert-circle" size={48} color="#A6522B" />
          <Text style={styles.restrictedText}>Accès restreint</Text>
          <Text style={styles.restrictedSubtext}>
            Vous n'avez pas les permissions nécessaires pour accéder à cette
            section.
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const renderItem = ({ item }) => {
    const userId = item.id || item._id;

    return (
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
            <Text style={styles.statusText}>En attente</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          {item.company && (
            <>
              <Text style={styles.label}>Entreprise</Text>
              <Text style={styles.value}>{item.company}</Text>
            </>
          )}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.approveBtn}
            onPress={() => approveUser(userId)}
          >
            <Feather name="check" size={20} color="#fff" />
            <Text style={styles.buttonText}>Approuver</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rejectBtn}
            onPress={() => rejectUser(userId)}
          >
            <Feather name="x" size={20} color="#fff" />
            <Text style={styles.buttonText}>Rejeter</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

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
          <Text style={styles.title}>Utilisateurs en attente</Text>
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <Feather name="refresh-cw" size={20} color="#8B4513" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={pendingUsers}
          keyExtractor={(item) => item.id || item._id} // Ajout d'une clé unique
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="users" size={48} color="#8B4513" />
              <Text style={styles.emptyText}>Aucun utilisateur en attente</Text>
              <Text style={styles.emptySubtext}>
                Tous les utilisateurs ont été traités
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
  approveBtn: {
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
  rejectBtn: {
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
  restrictedContainer: {
    flex: 1,
    backgroundColor: "#FFF5EC",
  },
  restrictedContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    paddingTop: Platform.OS === "android" ? 40 : 0,
  },
  restrictedText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#A6522B",
    marginTop: 16,
  },
  restrictedSubtext: {
    fontSize: 16,
    color: "#7D6B63",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: "#8B4513",
    paddingHorizontal: 24,
    paddingVertical: 12,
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
  backButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
