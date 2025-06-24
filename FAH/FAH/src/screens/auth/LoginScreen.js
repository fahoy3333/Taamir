import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

const LoginScreen = ({ route }) => {
  const { login, user } = useAuth();
  const { t, language, changeLanguage } = useLanguage();
  const navigation = useNavigation();

  const [phone, setPhone] = useState("9999"); // Default admin credentials
  const [password, setPassword] = useState("admin123");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isRTL = language === "ar";

  const handleLogin = async () => {
    if (!phone || !password) {
      Alert.alert(
        language === "fr" ? "Champs requis" : "الحقول مطلوبة",
        language === "fr"
          ? "Veuillez entrer le numéro et le mot de passe."
          : "يرجى إدخال رقم الهاتف وكلمة المرور."
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await login({ phone_number: phone, password });

      if (response?.success && response?.user) {
        const { role, status } = response.user;

        if (status === "pending") {
          navigation.reset({ index: 0, routes: [{ name: "PendingApproval" }] });
        } else if (role === "admin" || role === "subadmin") {
          navigation.reset({ index: 0, routes: [{ name: "AdminNavigator" }] });
        } else {
          navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
        }
      } else {
        Alert.alert(
          language === "fr" ? "Erreur" : "خطأ",
          response?.error ||
            (language === "fr"
              ? "Identifiants incorrects"
              : "بيانات الدخول غير صحيحة")
        );
      }
    } catch (error) {
      Alert.alert(
        language === "fr" ? "Erreur réseau" : "خطأ في الشبكة",
        error?.message ||
          (language === "fr"
            ? "Une erreur est survenue."
            : "حدث خطأ أثناء تسجيل الدخول.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={[styles.backButton, isRTL ? { right: 20 } : { left: 20 }]}
            onPress={() => navigation.goBack()}
          >
            <Feather
              name={isRTL ? "arrow-right" : "arrow-left"}
              marginTop={30}
              size={24}
              color="#8b5e3c"
            />
          </TouchableOpacity>

          <Image
            source={require("../../../assets/icon.png")}
            style={styles.logo}
          />

          <Text style={styles.title}>
            {language === "fr" ? "Se connecter" : "تسجيل الدخول"}
          </Text>

          <TextInput
            style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
            placeholder={
              language === "fr" ? "Numéro de téléphone" : "رقم الهاتف"
            }
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />

          <View style={styles.passwordContainer}>
            <TextInput
              style={[
                styles.passwordInput,
                { textAlign: isRTL ? "right" : "left" },
              ]}
              placeholder={language === "fr" ? "Mot de passe" : "كلمة المرور"}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Feather
                name={showPassword ? "eye" : "eye-off"}
                size={20}
                color="#8b5e3c"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={handleLogin}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {language === "fr" ? "Connexion" : "تسجيل الدخول"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
            <Text style={styles.linkText}>
              {language === "fr"
                ? "Vous n'avez pas de compte ? Créer un compte"
                : "ليس لديك حساب؟ إنشاء حساب"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  backButton: {
    position: "absolute",
    top: 20,
    zIndex: 10,
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#8b5e3c",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 24,
    color: "#4b3d2f",
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderColor: "#ddd",
    borderWidth: 1,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    height: 50,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderColor: "#ddd",
    borderWidth: 1,
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
  },
  button: {
    backgroundColor: "#8b5e3c",
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 20,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "600",
  },
  linkText: {
    color: "#8b5e3c",
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
});
