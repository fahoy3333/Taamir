"use client";
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Platform,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";
// import { useLanguage } from "../../context/LanguageContext"; // Désactivé, on garde uniquement le français

export default function WelcomeScreen() {
  const navigation = useNavigation();
  // const { language, changeLanguage, t } = useLanguage(); // Désactivé, on garde uniquement le français

  const handleGuestMode = async () => {
    try {
      await AsyncStorage.setItem("guest_mode", "true");
      navigation.reset({
        index: 0,
        routes: [{ name: "RestrictedNavigator" }],
      });
    } catch (error) {
      console.error("❌ Failed to enable guest mode:", error);
    }
  };

  return (
    <ImageBackground
      source={{
        uri: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1470&auto=format&fit=crop",
      }}
      style={styles.backgroundImage}
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.container}>
          {/* 🌍 Language Switch - Désactivé */}
          {/*
          <View style={styles.languageContainer}>
            <TouchableOpacity
              style={[
                styles.languageButton,
                language === "fr" && styles.activeLanguage,
              ]}
              onPress={() => changeLanguage("fr")}
            >
              <Text
                style={[
                  styles.languageText,
                  language === "fr" && styles.activeLanguageText,
                ]}
              >
                Français
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.languageButton,
                language === "ar" && styles.activeLanguage,
              ]}
              onPress={() => changeLanguage("ar")}
            >
              <Text
                style={[
                  styles.languageText,
                  language === "ar" && styles.activeLanguageText,
                ]}
              >
                العربية
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.languageButton,
                language === "ma" && styles.activeLanguage,
              ]}
              onPress={() => changeLanguage("ma")}
            >
              <Text
                style={[
                  styles.languageText,
                  language === "ma" && styles.activeLanguageText,
                ]}
              >
                الدارجة
              </Text>
            </TouchableOpacity>
          </View>
          */}
          {/* 🏗️ Logo + Tagline */}
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Image
                source={require("../../../assets/icon.png")}
                style={styles.logoImage}
              />
            </View>
            <Text style={styles.appName}>Taamire</Text>
            <Text style={styles.tagline}>
              <Text style={styles.boldText}>Bienvenue sur Taamire</Text>
            </Text>
          </View>
          {/* 👤 Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate("Login")}
            >
              {/* <Text style={styles.buttonText}>{t("login")}</Text> */}
              <Text style={styles.buttonText}>Se connecter</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.signupButton]}
              onPress={() => navigation.navigate("Signup")}
            >
              {/* <Text style={styles.signupButtonText}>{t("register")}</Text> */}
              <Text style={styles.signupButtonText}>Créer un compte</Text>
            </TouchableOpacity>
            {/*
            <TouchableOpacity
              style={styles.button}
              onPress={() => changeLanguage && changeLanguage("ar")}
            >
              <Text style={styles.buttonText}>العربية</Text>
            </TouchableOpacity>
            */}
          </View>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  container: {
    flex: 1,
    justifyContent: "space-between",
    padding: 30,
    paddingTop: Platform.OS === "android" ? 40 : 0,
  },
  languageContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  languageButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginHorizontal: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#FFF",
  },
  activeLanguage: {
    backgroundColor: "#8B4513",
    borderColor: "#8B4513",
  },
  languageText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "500",
  },
  activeLanguageText: {
    color: "#FFF",
    fontWeight: "bold",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 40,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: "hidden",
    backgroundColor: "#FFF5F1",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  logoImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  appName: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 10,
  },
  tagline: {
    fontSize: 16,
    color: "#FFF",
    textAlign: "center",
  },
  boldText: {
    fontWeight: "bold",
    color: "#FFF",
  },
  buttonContainer: {
    width: "100%",
    marginBottom: 50,
  },
  button: {
    backgroundColor: "#8B4513",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginBottom: 15,
    bottom: 200
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  signupButton: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  signupButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  skipButton: {
    alignItems: "center",
    marginTop: 10,
  },
  skipButtonText: {
    color: "#FFF",
    fontSize: 14,
    textDecorationLine: "underline",
  },
});
