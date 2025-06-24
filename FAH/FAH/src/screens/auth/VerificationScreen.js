"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";

export default function VerificationScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { phoneNumber } = route.params || {};
  const { t } = useLanguage();
  const { verifyCode, resendVerificationCode } = useAuth();

  const [code, setCode] = useState("");
  const [countdown, setCountdown] = useState(60);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleVerify = async () => {
    if (!code || code.length < 6) {
      Alert.alert(t("error"), t("invalidVerificationCode"));
      return;
    }

    setIsLoading(true);

    try {
      const result = await verifyCode({
        phone_number: phoneNumber,
        verification_code: code,
      });

      if (result.success) {
        Alert.alert(t("success"), t("verificationSuccessful"), [
          {
            text: "OK",
            onPress: () =>
              navigation.reset({
                index: 0,
                routes: [{ name: "PendingApproval" }],
              }),
          },
        ]);
      } else {
        Alert.alert(t("error"), result.error || t("verificationFailed"));
      }
    } catch (error) {
      console.error("Verification error:", error);
      const errorMessage =
        error.response?.data?.detail || t("verificationFailed");
      Alert.alert(t("error"), errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;

    setIsResending(true);

    try {
      const result = await resendVerificationCode(phoneNumber);

      if (result.success) {
        setCountdown(60);
        Alert.alert(t("success"), t("codeSentAgain"));
      } else {
        Alert.alert(t("error"), result.error || t("resendFailed"));
      }
    } catch (error) {
      console.error("Resend code error:", error);
      const errorMessage = error.response?.data?.detail || t("resendFailed");
      Alert.alert(t("error"), errorMessage);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Feather name="arrow-left" size={24} color="#8B4513" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t("verification")}</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Feather name="shield" size={60} color="#8B4513" />
        </View>

        <Text style={styles.title}>{t("verificationCode")}</Text>
        <Text style={styles.description}>
          {t("enterVerificationCode")}
          {phoneNumber ? ` (${phoneNumber})` : ""}
        </Text>

        <View style={styles.codeContainer}>
          <TextInput
            style={styles.codeInput}
            placeholder="000000"
            keyboardType="number-pad"
            maxLength={6}
            value={code}
            onChangeText={setCode}
          />
        </View>

        <TouchableOpacity
          style={styles.verifyButton}
          onPress={handleVerify}
          disabled={isLoading}
        >
          <Text style={styles.verifyButtonText}>
            {isLoading ? t("verifying") : t("verify")}
          </Text>
        </TouchableOpacity>

        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>{t("noCodeReceived")}</Text>
          {countdown > 0 ? (
            <Text style={styles.countdownText}>
              {t("resendIn")} {countdown}s
            </Text>
          ) : (
            <TouchableOpacity onPress={handleResendCode} disabled={isResending}>
              <Text style={styles.resendButton}>
                {isResending ? t("sending") : t("resendCode")}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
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
    marginTop: Platform.OS === "android" ? 40 : 0,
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
  content: {
    flex: 1,
    padding: 20,
    alignItems: "center",
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#FFF5F1",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
  },
  codeContainer: {
    width: "100%",
    marginBottom: 30,
  },
  codeInput: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    fontSize: 18,
    textAlign: "center",
    letterSpacing: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  verifyButton: {
    backgroundColor: "#8B4513",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    width: "100%",
    marginBottom: 20,
  },
  verifyButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  resendContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  resendText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  countdownText: {
    fontSize: 14,
    color: "#999",
  },
  resendButton: {
    fontSize: 14,
    color: "#8B4513",
    fontWeight: "bold",
  },
});
