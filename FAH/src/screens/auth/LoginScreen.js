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

  const [phone, setPhone] = useState(""); // Default admin credentials
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isRTL = language === "ar" || language === "ma";

  const handleLogin = async () => {
    if (!phone || !password) {
      Alert.alert(t("error"), t("fillAllFields"));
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
        Alert.alert(t("error"), response?.error || t("incorrectCredentials"));
      }
    } catch (error) {
      Alert.alert(t("error"), t("networkError"));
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

          <Text style={styles.title}>{t("login")}</Text>

          <TextInput
            style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
            placeholder={t("phoneNumber")}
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
              placeholder={t("password")}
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
              <Text style={styles.buttonText}>{t("login")}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}>
            <Text style={styles.linkText}>{t("forgotPassword")}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
            <Text style={styles.linkText}>{t("dontHaveAccount")}</Text>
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
