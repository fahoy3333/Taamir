import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useLanguage } from "../../context/LanguageContext";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditProfileScreen() {
  const navigation = useNavigation();
  const { language } = useLanguage();
  const isArabic = language === "ar";

  const navigateToUpdate = (type) => {
    navigation.navigate("UpdateProfileDetailScreen", { type });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {isArabic ? "تعديل الملف الشخصي" : "Modifier le profil"}
        </Text>
      </View>

      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => navigateToUpdate("fullName")}
        >
          <Text style={styles.optionText}>
            {isArabic ? "تحديث الاسم الكامل" : "Mettre à jour le nom complet"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => navigateToUpdate("phoneNumber")}
        >
          <Text style={styles.optionText}>
            {isArabic
              ? "تحديث رقم الهاتف"
              : "Mettre à jour le numéro de téléphone"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => navigateToUpdate("password")}
        >
          <Text style={styles.optionText}>
            {isArabic ? "تحديث كلمة المرور" : "Mettre à jour le mot de passe"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 25,
    flex: 1,
    backgroundColor: "#FFF5EC",
    padding: 20,
  },
  header: {
    marginTop: 100,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#8B4513",
    textAlign: "center",
    marginBottom: 10,
  },
  optionsContainer: {
    flex: 1,
    justifyContent: "center",
    marginBottom: 250,
  },
  optionButton: {
    backgroundColor: "#8B4513",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    alignItems: "center",
  },
  optionText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
