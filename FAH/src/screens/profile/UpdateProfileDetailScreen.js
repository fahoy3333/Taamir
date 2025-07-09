import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import { SafeAreaView } from "react-native-safe-area-context";

export default function UpdateProfileDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { type } = route.params || {};
  const { language } = useLanguage();
  const { updateProfile } = useAuth();
  const isArabic = language === "ar";

  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!value.trim()) {
      Alert.alert(
        isArabic ? "خطأ" : "Erreur",
        isArabic ? "يرجى إدخال قيمة صالحة" : "Veuillez entrer une valeur valide"
      );
      return;
    }

    setLoading(true);

    try {
      const updateData = {};
      if (type === "fullName") updateData.name_fr = value;
      if (type === "phoneNumber") updateData.phone_number = value;
      if (type === "password") updateData.password = value;

      await updateProfile(updateData);

      Alert.alert(
        isArabic ? "نجاح" : "Succès",
        isArabic
          ? "تم تحديث الملف الشخصي بنجاح"
          : "Profil mis à jour avec succès"
      );
      navigation.goBack();
    } catch (error) {
      console.error("❌ Error updating profile:", error.message);
      Alert.alert(
        isArabic ? "خطأ" : "Erreur",
        isArabic
          ? "حدث خطأ أثناء تحديث الملف الشخصي"
          : "Une erreur s'est produite lors de la mise à jour du profil"
      );
    } finally {
      setLoading(false);
    }
  };

  const getPlaceholder = () => {
    if (type === "fullName")
      return isArabic ? "أدخل الاسم الكامل" : "Entrez le nom complet";
    if (type === "phoneNumber")
      return isArabic ? "أدخل رقم الهاتف" : "Entrez le numéro de téléphone";
    if (type === "password")
      return isArabic
        ? "أدخل كلمة المرور الجديدة"
        : "Entrez le nouveau mot de passe";
    return "";
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>
          {type === "fullName" &&
            (isArabic ? "تحديث الاسم الكامل" : "Mettre à jour le nom complet")}
          {type === "phoneNumber" &&
            (isArabic
              ? "تحديث رقم الهاتف"
              : "Mettre à jour le numéro de téléphone")}
          {type === "password" &&
            (isArabic ? "تحديث كلمة المرور" : "Mettre à jour le mot de passe")}
        </Text>

        <TextInput
          style={styles.input}
          placeholder={getPlaceholder()}
          value={value}
          onChangeText={setValue}
          secureTextEntry={type === "password"}
          keyboardType={type === "phoneNumber" ? "phone-pad" : "default"}
        />

        <TouchableOpacity
          style={styles.updateButton}
          onPress={handleUpdate}
          disabled={loading}
        >
          <Text style={styles.updateButtonText}>
            {loading
              ? isArabic
                ? "جارٍ التحديث..."
                : "Mise à jour..."
              : isArabic
              ? "تحديث"
              : "Mettre à jour"}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF5EC",
    padding: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#8B4513",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: "#FFF",
    marginBottom: 20,
  },
  updateButton: {
    backgroundColor: "#8B4513",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  updateButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
