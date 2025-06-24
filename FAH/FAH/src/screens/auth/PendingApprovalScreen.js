"use client";

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  TouchableOpacity,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useLanguage } from "../../context/LanguageContext";
import api from "../../services/api"; // Corrected import path

export default function PendingApprovalScreen() {
  const { language } = useLanguage();
  const navigation = useNavigation();
  const route = useRoute();

  const userId = route?.params?.userId; // Receive only the userId
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const intervalId = setInterval(async () => {
      try {
        const response = await api.users.getStatus(userId);
        if (response.status === "approved") {
          clearInterval(intervalId);
          navigation.reset({ index: 0, routes: [{ name: "Home" }] });
        }
      } catch (error) {
        console.error("Error checking approval status:", error);
      }
    }, 5000);

    return () => clearInterval(intervalId);
  }, [userId]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>🕒</Text>
      </View>
      <Text style={styles.title}>
        {language === "fr" ? "En attente d'approbation" : "في انتظار الموافقة"}
      </Text>
      <Text style={styles.message}>
        {language === "fr"
          ? "Merci de votre inscription ! L’équipe Taamire vous contactera dans les 24 heures pour finaliser votre compte."
          : "شكراً لتسجيلك! سيتواصل فريق تعمير معك خلال 24 ساعة لإتمام حسابك."}
      </Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          navigation.reset({ index: 0, routes: [{ name: "Welcome" }] })
        }
      >
        <Text style={styles.buttonText}>
          {language === "fr"
            ? "Retour à l'accueil"
            : "العودة إلى الصفحة الرئيسية"}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12, // Added marginTop
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  icon: {
    fontSize: 40,
    color: "#8B4513",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 30,
  },
  button: {
    backgroundColor: "#8B4513",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
