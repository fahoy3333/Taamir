import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const { width } = Dimensions.get("window");
const CARD_MARGIN = 10;
const CARD_WIDTH = (width - (40 + CARD_MARGIN * 2)) / 2;

export default function AdminDashboardScreen() {
  const navigation = useNavigation();
  const { user, logoutAndClear } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // useEffect(() => {
  //   if (!user) {
  //     console.warn("⚠️ User not authenticated. Redirecting to login.");
  //     navigation.reset({
  //       index: 0,
  //       routes: [{ name: "Login", params: { isReAuth: true } }],
  //     });
  //   }
  // }, [user]);

  const fetchPendingUsers = useCallback(() => {
    const fetchData = async () => {
      try {
        if (user?.user_id === "local-superadmin") {
          console.log("🔒 Skipping API fetch for local super admin");
          setPendingCount(5);
          return;
        }

        const response = await api.admin.users.getPending();
        setPendingCount(response?.length || 0);
      } catch (err) {
        console.error("❌ Failed to load pending users:", err.message);
      }
    };

    fetchData();
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        try {
          if (user?.user_id === "local-superadmin") {
            console.log("🔒 Skipping API fetch for local super admin");
            setPendingCount(5);
            return;
          }

          const response = await api.admin.users.getPending();
          setPendingCount(response?.length || 0);
        } catch (err) {
          console.error("❌ Failed to load pending users:", err.message);
        }
      };

      fetchData();
    }, [user])
  );

  const handleLogout = useCallback(async () => {
    Alert.alert("Déconnexion", "Êtes-vous sûr de vouloir vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Oui",
        onPress: () => {
          navigation.reset({ index: 0, routes: [{ name: "Welcome" }] });

          setTimeout(async () => {
            try {
              setIsLoading(true);
              await logoutAndClear();
            } catch (error) {
              console.error("Logout error:", error);
              // Alert.alert("Erreur", "Échec de la déconnexion");
            } finally {
              setIsLoading(false);
            }
          }, 100);
        },
      },
    ]);
  }, [logoutAndClear, navigation]);


  const menuItems = [
    ...(user?.role === "admin"
      ? [
          {
            title: `Utilisateurs en attente (${pendingCount})`,
            icon: "users",
            color: "#F3BE95",
            onPress: () => navigation.navigate("AdminPendingUsers"),
          },
          {
            title: "Utilisateurs",
            icon: "user",
            color: "#EFD3BF",
            onPress: () => navigation.navigate("AdminUsers"),
          },
          {
            title: "Sous-admins",
            icon: "shield",
            color: "#FAE9DD",
            onPress: () => navigation.navigate("AdminSubadminPermissions"),
          },
        ]
      : []),
    {
      title: "Catégories",
      icon: "grid",
      color: "#F3BE95",
      onPress: () => navigation.navigate("AdminCategories"),
    },
    {
      title: "Produits",
      icon: "package",
      color: "#EFD3BF",
      onPress: () => navigation.navigate("AdminProducts"),
    },
    {
      title: "Entreprises",
      icon: "briefcase",
      color: "#FAE9DD",
      onPress: () => navigation.navigate("AdminCompanies"),
    },
  ];

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#A6522B" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View
        style={[
          styles.header,
          { marginTop: Platform.OS === "android" ? 40 : 0 },
        ]}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Tableau de bord</Text>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            disabled={isLoading}
          >
            <Feather name="log-out" size={24} color="#8B4513" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>
            Bienvenue,{" "}
            <Text style={styles.nameText}>{user?.name || "Admin"}</Text>
          </Text>
          <Text style={styles.subtitleText}>
            Gérez votre application depuis ce tableau de bord
          </Text>
        </View>

        <View style={styles.menuGrid}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuItem, { backgroundColor: item.color }]}
              onPress={item.onPress}
            >
              <View style={styles.iconContainer}>
                <Feather name={item.icon} size={28} color="#8B4513" />
              </View>
              <Text style={styles.menuItemText}>{item.title}</Text>
              <View style={styles.menuItemArrow}>
                <Feather name="chevron-right" size={20} color="#8B4513" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12, // Added marginTop
    flex: 1,
    backgroundColor: "#FFF5EC",
  },
  header: {
    backgroundColor: "#FAE9DD",
    paddingBottom: 15,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 3,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 15,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#8B4513",
  },
  logoutButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: "#FFF5EC",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 3,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  welcomeSection: {
    marginBottom: 30,
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 3,
  },
  welcomeText: {
    fontSize: 20,
    color: "#594039",
  },
  nameText: {
    color: "#8B4513",
    fontWeight: "bold",
  },
  subtitleText: {
    fontSize: 16,
    color: "#7D6B63",
    marginTop: 5,
  },
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  menuItem: {
    width: CARD_WIDTH,
    padding: 15,
    marginBottom: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 3,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 2,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8B4513",
    marginBottom: 5,
  },
  menuItemArrow: {
    position: "absolute",
    bottom: 15,
    right: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF5EC",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#8B4513",
  },
});
