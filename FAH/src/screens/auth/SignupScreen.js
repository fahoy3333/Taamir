"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  Alert,
  Modal,
  FlatList,
  Image,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useLanguage } from "../../context/LanguageContext";
import apiService from "../../services/api";
import countryCodes from "../../utils/countryCodes";

const roles = [
  {
    key: "developpeur",
    title: { fr: "Développeur immobilier", ar: "Développeur" },
    description: { fr: "Je possède ou gère des projets immobiliers.", ar: "" },
  },
  {
    key: "tachrone",
    title: { fr: "Tachrone", ar: "Tachrone" },
    description: { fr: "Entreprise chargée des travaux de construction.", ar: "" },
  },
  {
    key: "fournisseur",
    title: { fr: "Fournisseur", ar: "Fournisseur" },
    description: { fr: "Je vends des matériaux de construction ou de rénovation.", ar: "" },
  },
];

export default function SignupScreen() {
  const navigation = useNavigation();
  const { t, language, changeLanguage } = useLanguage();
  const isArabic = language === "ar" || language === "ma";

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [countryCode, setCountryCode] = useState("+212");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userType, setUserType] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [developerSubType, setDeveloperSubType] = useState("");
  const [ice, setIce] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCountryModalVisible, setIsCountryModalVisible] = useState(false);
  const [role, setRole] = useState("user");

  const handleSignup = async () => {
    if (!phoneNumber || !password || !fullName) {
      Alert.alert(
        isArabic ? "خطأ" : "Erreur",
        isArabic
          ? "يرجى ملء جميع الحقول المطلوبة"
          : "Veuillez remplir tous les champs requis"
      );
      return;
    }

    try {
      const data = {
        phone_number: phoneNumber,
        password,
        role,
        name_ar: fullName,
        name_fr: fullName,
      };
      if (role === "fournisseur" && companyName) {
        data.company_name = companyName;
      }
      if (role === "developpeur") {
        data.subType = developerSubType;
        if (developerSubType === "entreprise") {
          if (companyName) data.company_name = companyName;
          if (ice) data.ice = ice;
        }
      }

      console.log("📤 Sending registration data:", data);

      const response = await apiService.auth.register(data);
      if (response.success) {
        Alert.alert(
          isArabic ? "نجاح" : "Succès",
          isArabic
            ? "تم التسجيل بنجاح! يمكنك الآن تسجيل الدخول."
            : "Inscription réussie ! Vous pouvez maintenant vous connecter.",
          [
            {
              text: "OK",
              onPress: () => {
                Keyboard.dismiss(); // ✅ dismiss keyboard
                setTimeout(() => {
                  navigation.navigate("Login"); // ✅ delay to prevent flicker
                }, 100);
              },
            },
          ]
        );
      }
    } catch (error) {
      console.error("❌ Signup error:", error.message);
      Alert.alert(
        isArabic ? "خطأ" : "Erreur",
        isArabic
          ? "حدث خطأ أثناء التسجيل. حاول مرة أخرى."
          : "Une erreur s'est produite lors de l'inscription. Veuillez réessayer."
      );
    }
  };

  const toggleLanguage = () => {
    changeLanguage(language === "fr" ? "ar" : "fr");
  };

  const selectCountryCode = (code) => {
    setCountryCode(code);
    setIsCountryModalVisible(false);
  };

  const textAlign = isArabic ? "right" : "left";
  const flexDirection = isArabic ? "row-reverse" : "row";

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView style={styles.safeArea}>
          <View
            style={[
              styles.header,
              { marginTop: Platform.OS === "android" ? 40 : 0 },
              { flexDirection },
            ]}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Feather
                name={isArabic ? "arrow-right" : "arrow-left"}
                size={24}
                color="#8B4513"
              />
            </TouchableOpacity>
            <Image
              source={require("../../../assets/icon.png")}
              style={styles.headerLogo}
            />
            {/* 
            <TouchableOpacity
              style={styles.languageButton}
              onPress={toggleLanguage}
            >
              <Text style={styles.languageButtonText}>Français</Text>
            </TouchableOpacity>
            */}
          </View>
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.sectionTitle}>
              {isArabic ? "من أنت؟" : "Qui êtes-vous ?"}
            </Text>

            <View style={styles.userTypeContainer}>
            {roles.map((role) => (
              <TouchableOpacity
                key={role.key}
                style={[
                  styles.userTypeButton,
                  userType === role.key && styles.selectedUserType,
                ]}
                onPress={() => {
                  setUserType(role.key);
                  setRole(role.key);
                  if (role.key !== "developpeur") {
                    setDeveloperSubType("");
                  }
                }}
              >
                  <Feather
                    name={
                      role.key === "developpeur"
                        ? "home"
                        : role.key === "fournisseur"
                        ? "package"
                        : "briefcase"
                    }
                    size={24}
                    color={userType === role.key ? "#fff" : "#8B4513"}
                  />
                  <Text
                    style={[
                      styles.userTypeTitle,
                      userType === role.key && styles.selectedUserTypeText,
                    ]}
                  >
                    {role.title[language]}
                  </Text>
                  <Text
                    style={[
                      styles.userTypeDesc,
                      userType === role.key && styles.selectedUserTypeText,
                    ]}
                  >
                    {role.description[language]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {userType === "developpeur" && (
              <View style={styles.subTypeContainer}>
                <TouchableOpacity
                  style={[
                    styles.subTypeButton,
                    developerSubType === "entreprise" && styles.selectedSubType,
                  ]}
                  onPress={() => setDeveloperSubType("entreprise")}
                >
                  <Text
                    style={[
                      styles.subTypeText,
                      developerSubType === "entreprise" && styles.selectedSubTypeText,
                    ]}
                  >
                    {isArabic ? "شركة" : "Entreprise"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.subTypeButton,
                    developerSubType === "particulier" && styles.selectedSubType,
                  ]}
                  onPress={() => setDeveloperSubType("particulier")}
                >
                  <Text
                    style={[
                      styles.subTypeText,
                      developerSubType === "particulier" && styles.selectedSubTypeText,
                    ]}
                  >
                    {isArabic ? "فرد" : "Particulier"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {(userType === "fournisseur" || (userType === "developpeur" && developerSubType === "entreprise")) && (
              <View style={styles.inputContainer}>
                <Feather
                  name="briefcase"
                  size={20}
                  color="#666"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.input, { textAlign }]}
                  placeholder={isArabic ? "اسم الشركة" : "Nom de l'entreprise"}
                  value={companyName}
                  onChangeText={setCompanyName}
                />
              </View>
            )}

            {userType === "developpeur" && developerSubType === "entreprise" && (
              <View style={styles.inputContainer}>
                <Feather
                  name="hash"
                  size={20}
                  color="#666"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.input, { textAlign }]}
                  placeholder={isArabic ? "ICE" : "ICE"}
                  value={ice}
                  onChangeText={setIce}
                />
              </View>
            )}

            <View style={styles.formContainer}>
              <View style={styles.inputContainer}>
                <Feather
                  name="user"
                  size={20}
                  color="#666"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.input, { textAlign }]}
                  placeholder={
                    isArabic ? "أدخل اسمك الكامل" : "Entrez votre nom complet"
                  }
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>

              <View style={[styles.phoneInputContainer, { flexDirection }]}>
                <TouchableOpacity
                  style={styles.countryCodeContainer}
                  onPress={() => setIsCountryModalVisible(true)}
                >
                  <Text style={styles.countryCodeText}>{countryCode}</Text>
                </TouchableOpacity>
                <TextInput
                  style={[styles.phoneInput, { textAlign }]}
                  placeholder={
                    isArabic
                      ? "أدخل رقم هاتفك"
                      : "Entrez votre numéro de téléphone"
                  }
                  keyboardType="phone-pad"
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                />
              </View>

              <View style={styles.inputContainer}>
                <Feather
                  name="lock"
                  size={20}
                  color="#666"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.input, { textAlign }]}
                  placeholder={
                    isArabic ? "أدخل كلمة المرور" : "Entrez votre mot de passe"
                  }
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              </View>

              <View style={styles.inputContainer}>
                <Feather
                  name="lock"
                  size={20}
                  color="#666"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.input, { textAlign }]}
                  placeholder={
                    isArabic
                      ? "تأكيد كلمة المرور"
                      : "Confirmez votre mot de passe"
                  }
                  secureTextEntry
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
              </View>

              <Text style={styles.passwordRequirements}>
                {isArabic
                  ? "يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل، بما في ذلك أحرف وأرقام ورموز."
                  : "Le mot de passe doit contenir au moins 8 caractères, incluant des lettres, des chiffres et des caractères spéciaux."}
              </Text>

              <TouchableOpacity
                style={styles.signupButton}
                onPress={handleSignup}
                disabled={isLoading}
              >
                <Text style={styles.signupButtonText}>
                  {isLoading
                    ? isArabic
                      ? "جاري الإنشاء..."
                      : "Création..."
                    : isArabic
                    ? "إنشاء حساب"
                    : "Créer un compte"}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {isArabic
                  ? "هل لديك حساب بالفعل؟"
                  : "Vous avez déjà un compte ?"}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                <Text style={styles.loginText}>
                  {isArabic ? "تسجيل الدخول" : "Connexion"}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          <Modal
            visible={isCountryModalVisible}
            animationType="slide"
            transparent={true}
          >
            <View style={styles.modalContainer}>
              <FlatList
                data={countryCodes}
                keyExtractor={(item) => item.code}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.countryItem}
                    onPress={() => selectCountryCode(item.dial_code)}
                  >
                    <Text style={styles.countryText}>
                      {item.flag} {item.name} ({item.dial_code})
                    </Text>
                  </TouchableOpacity>
                )}
              />
              <TouchableOpacity
                style={styles.closeModalButton}
                onPress={() => setIsCountryModalVisible(false)}
              >
                <Text style={styles.closeModalText}>
                  {isArabic ? "إغلاق" : "Fermer"}
                </Text>
              </TouchableOpacity>
            </View>
          </Modal>
        </SafeAreaView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  headerLogo: {
    width: 40,
    height: 40,
  },
  languageButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    backgroundColor: "#8B4513",
  },
  languageButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  content: {
    flex: 1,
    padding: 20,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
  },
  userTypeContainer: {
    marginBottom: 30,
  },
  userTypeButton: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: "#f0f0f0",
  },
  selectedUserType: {
    backgroundColor: "#8B4513",
    borderColor: "#8B4513",
  },
  userTypeTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginTop: 10,
    marginBottom: 5,
  },
  userTypeDesc: {
    fontSize: 14,
    color: "#666",
  },
  selectedUserTypeText: {
    color: "#fff",
  },
  formContainer: {
    marginTop: 20,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 15,
    paddingHorizontal: 15,
    height: 55,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    textAlign: "left",
  },
  phoneInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 15,
    paddingHorizontal: 15,
    height: 55,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  countryCodeContainer: {
    backgroundColor: "#f0f0f0",
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  countryCodeText: {
    fontSize: 16,
    color: "#333",
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  signupButton: {
    backgroundColor: "#8B4513",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginBottom: 20,
  },
  signupButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  passwordRequirements: {
    fontSize: 12,
    color: "#666",
    marginBottom: 20,
    lineHeight: 18,
    textAlign: "left",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  footerText: {
    color: "#666",
    fontSize: 14,
    marginRight: 5,
  },
  loginText: {
    color: "#8B4513",
    fontSize: 14,
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  countryItem: {
    padding: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    width: "90%",
  },
  countryText: {
    fontSize: 16,
    color: "#333",
  },
  closeModalButton: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#8B4513",
    borderRadius: 5,
  },
  closeModalText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  subTypeContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 15,
  },
  subTypeButton: {
    flex: 1,
    padding: 10,
    marginHorizontal: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#8B4513",
  },
  selectedSubType: {
    backgroundColor: "#8B4513",
  },
  subTypeText: {
    textAlign: "center",
    color: "#8B4513",
  },
  selectedSubTypeText: {
    color: "#fff",
  },
});
