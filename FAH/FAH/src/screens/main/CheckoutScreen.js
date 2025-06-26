"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Linking,
} from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { useLanguage } from "../../context/LanguageContext";
import { professionals } from "../../data/professionals";

export default function CheckoutScreen({ route }) {
  const { t, language } = useLanguage();
  const { fullName, phoneNumber, cartItems } = route.params || {};
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [deliveryTime, setDeliveryTime] = useState("");
  const [address, setAddress] = useState("");
  const [ipAddress, setIpAddress] = useState("");

  useEffect(() => {
    NetInfo.fetch().then((state) => {
      const ip = state.details?.ipAddress || "";
      setIpAddress(ip);
    });
  }, []);

  const openWhatsApp = () => {
    const base = "https://wa.me/+212777442901";
    let text = language === "ar"
      ? `*طلبية من ${fullName}*\n\n`
      : `*Commande de ${fullName}*\n\n`;
    cartItems?.forEach((item) => {
      text += `- ${item.productName}: ${item.quantity} x ${item.price} MAD\n`;
    });
    text += `\nPayment: ${paymentMethod}\nTime: ${deliveryTime}\nAddress: ${address}\nIP: ${ipAddress}`;
    Linking.openURL(`${base}?text=${encodeURIComponent(text)}`);
  };

  if (step === 1) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>{t("paymentMethod")}</Text>
        <TouchableOpacity
          style={[styles.option, paymentMethod === "cod" && styles.selected]}
          onPress={() => setPaymentMethod("cod")}
        >
          <Text style={styles.optionText}>{t("cashOnDelivery")}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.option, paymentMethod === "paypal" && styles.selected]}
          onPress={() => setPaymentMethod("paypal")}
        >
          <Text style={styles.optionText}>{t("paypal")}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.option, paymentMethod === "other" && styles.selected]}
          onPress={() => setPaymentMethod("other")}
        >
          <Text style={styles.optionText}>{t("otherPayment")}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.button}
          onPress={() => paymentMethod && setStep(2)}
        >
          <Text style={styles.buttonText}>{t("continue")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (step === 2) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{t("deliveryTime")}</Text>
        <TextInput
          style={styles.input}
          value={deliveryTime}
          onChangeText={setDeliveryTime}
          placeholder={t("deliveryTime")}
        />
        <Text style={styles.title}>{t("address")}</Text>
        <TextInput
          style={styles.input}
          value={address}
          onChangeText={setAddress}
          placeholder={t("address")}
        />
        <Text style={styles.ip}>{ipAddress}</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => setStep(3)}
        >
          <Text style={styles.buttonText}>{t("continue")}</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{t("professionals")}</Text>
      {professionals.map((pro) => (
        <View key={pro.id} style={styles.proItem}>
          <Text style={styles.proName}>{pro.name}</Text>
        </View>
      ))}
      <TouchableOpacity style={styles.button} onPress={openWhatsApp}>
        <Text style={styles.buttonText}>{t("whatsapp")}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#FFF5EC",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  option: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 10,
  },
  selected: {
    backgroundColor: "#E8E8E8",
  },
  optionText: {
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#25D366",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
  },
  ip: {
    textAlign: "center",
    marginBottom: 10,
    color: "#666",
  },
  proItem: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  proName: {
    fontSize: 16,
  },
});
