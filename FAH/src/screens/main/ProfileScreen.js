import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Modal,
  Image,
  Alert,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 40;

export default function ProfileScreen() {
  const { authTokens, user, logoutAndClear } = useAuth();
  const navigation = useNavigation();
  const { language } = useLanguage();
  const [isModalVisible, setModalVisible] = useState(false);

  const isArabic = language === "ar";

  const handleLogout = useCallback(async () => {
    console.log("🔒 Logging out...");
    Alert.alert("Déconnexion", "Êtes-vous sûr de vouloir vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Oui",
        onPress: () => {
          navigation.reset({ index: 0, routes: [{ name: "Welcome" }] });

          setTimeout(async () => {
            try {
              //setIsLoading(true);
              await logoutAndClear();
            } catch (error) {
              console.error("Logout error:", error);
              // Alert.alert("Erreur", "Échec de la déconnexion");
            } finally {
              //setIsLoading(false);
            }
          }, 100);
        },
      },
    ]);
  }, [logoutAndClear, navigation]);

  const handleShowPrivacyPolicy = () => {
    try {
      setModalVisible(true);
    } catch (error) {
      console.warn(
        "⚠️ Suppressed error showing privacy policy:",
        error.message
      );
    }
  };

  const handleNavigateToCart = () => {
    try {
      navigation.navigate("CartScreen"); // Navigate to the Cart screen
    } catch (error) {
      console.warn(
        "⚠️ Suppressed error navigating to CartScreen:",
        error.message
      );
    }
  };

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "TA";

  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={["#FFD5C2", "#FFC5AB"]} style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.userStatus}>
              {isArabic ? "متصل" : "Connecté"}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {isArabic ? "ملفي الشخصي" : "Mon Profil"}
          </Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate("EditProfileScreen")}
          >
            <LinearGradient
              colors={["#8B4513", "#594039"]}
              style={styles.editGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.editButtonText}>
                {isArabic ? "تعديل الملف الشخصي" : "Modifier le profil"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {isArabic ? "طلباتي" : "Mes Commandes"}
          </Text>
          <TouchableOpacity
            style={styles.ordersButton}
            onPress={handleNavigateToCart}
          >
            <LinearGradient
              colors={["#8B4513", "#594039"]}
              style={styles.ordersGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.ordersButtonText}>
                {isArabic ? "عرض السلة" : "Voir le panier"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {user?.role === "owner" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {isArabic ? "مشاريعي" : "Mes Projets"}
            </Text>
            <TouchableOpacity
              style={styles.ordersButton}
              onPress={() => {
                navigation.navigate("ClientProjectsScreen", { userId: user?.user_id });
              }}
            >
              <LinearGradient
                colors={["#8B4513", "#594039"]}
                style={styles.ordersGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.ordersButtonText}>
                  {isArabic ? "عرض مشاريعي" : "Voir mes projets"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={styles.downloadButton}
          onPress={handleShowPrivacyPolicy}
        >
          <LinearGradient
            colors={["#8B4513", "#594039"]}
            style={styles.downloadGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.downloadButtonText}>
              {isArabic
                ? "عرض سياسة الخصوصية"
                : "Afficher la politique de confidentialité"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={["#FF6B6B", "#FF3B30"]}
            style={styles.logoutGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.logoutButtonText}>
              {isArabic ? "تسجيل الخروج" : "Déconnexion"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <Image
            source={require("../../../assets/privacy-policy.png")}
            style={styles.modalImage}
            resizeMode="contain"
          />
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setModalVisible(false)}
          >
            <Text style={styles.closeButtonText}>
              {isArabic ? "إغلاق" : "Fermer"}
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF5EC",
  },
  header: {
    padding: 25,
    paddingTop: Platform.OS === "android" ? 60 : 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#8B4513",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFF",
  },
  userInfo: {
    flex: 1,
    marginLeft: 20,
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#8B4513",
    marginBottom: 5,
  },
  userStatus: {
    fontSize: 16,
    color: "#594039",
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 25,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    overflow: "hidden",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#8B4513",
    padding: 15,
  },
  logoutButton: {
    marginTop: 10,
    marginBottom: 30,
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 7,
  },
  logoutGradient: {
    padding: 18,
    alignItems: "center",
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  downloadButton: {
    marginTop: 10,
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 7,
    bottom: 10,
  },
  downloadGradient: {
    padding: 18,
    alignItems: "center",
  },
  downloadButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#FFF5EC",
  },
  authCard: {
    width: CARD_WIDTH,
    padding: 25,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  blockedText: {
    fontSize: 18,
    color: "#8B4513",
    textAlign: "center",
    lineHeight: 24,
  },
  editButton: {
    marginTop: 10,
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 7,
  },
  editGradient: {
    padding: 18,
    alignItems: "center",
  },
  editButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  ordersButton: {
    marginTop: 10,
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 7,
  },
  ordersGradient: {
    padding: 18,
    alignItems: "center",
  },
  ordersButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.8)",
  },
  modalImage: {
    width: "90%",
    height: "70%",
  },
  closeButton: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#8B4513",
    borderRadius: 10,
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
