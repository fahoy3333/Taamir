"use client";

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  Platform,
  Linking,
  TextInput,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useLanguage } from "../../context/LanguageContext";
import { useCart } from "../../context/CartContext";
import { useState } from "react";

export default function CartScreen() {
  const navigation = useNavigation();
  const { language } = useLanguage();
  const { cartItems, clearCart } = useCart();

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const groupedItems = cartItems.reduce((acc, item) => {
    const groupKey = `${item.company}-${item.categoryId}`;
    if (!acc[groupKey]) acc[groupKey] = [];
    acc[groupKey].push(item);
    return acc;
  }, {});

  const totalQuantity = cartItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  );

  const totalPrice = cartItems.reduce(
    (sum, item) =>
      sum + Math.max(1, Number(item.quantity) || 0) * (Number(item.price) || 0),
    0
  );

  const handleSendToTaamir = async () => {
    if (!fullName.trim() || !phoneNumber.trim()) {
      Alert.alert(
        language === "ar" ? "خطأ" : "Erreur",
        language === "ar"
          ? "يرجى إدخال الاسم الكامل ورقم الهاتف"
          : "Veuillez entrer votre nom complet et votre numéro de téléphone"
      );
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert(
        language === "ar" ? "خطأ" : "Erreur",
        language === "ar" ? "سلة التسوق فارغة" : "Votre panier est vide"
      );
      return;
    }

    let message =
      language === "ar"
        ? `*طلبية من ${fullName}*\n\n`
        : `*Commande de ${fullName}*\n\n`;

    message +=
      language === "ar"
        ? `*تفاصيل المستخدم:*\n- الاسم: ${fullName}\n- الهاتف: ${phoneNumber}\n\n`
        : `*Détails de l'utilisateur:*\n- Nom: ${fullName}\n- Téléphone: ${phoneNumber}\n\n`;

    Object.entries(groupedItems).forEach(([groupKey, items]) => {
      const [company] = groupKey.split("-");
      message += `*${company}*\n`;
      items.forEach((item) => {
        message += `- ${item.productName}: ${
          item.quantity
        } x ${item.price.toFixed(2)} MAD\n`;
      });
      message += "\n";
    });

    message +=
      language === "ar"
        ? `*إجمالي الكمية*: ${totalQuantity}\n*إجمالي السعر*: ${totalPrice.toFixed(
            2
          )} MAD\n`
        : `*Quantité totale*: ${totalQuantity}\n*Prix total*: ${totalPrice.toFixed(
            2
          )} MAD\n`;

    const whatsappUrl = `https://wa.me/+212777442901?text=${encodeURIComponent(
      message
    )}`;

    try {
      await Linking.openURL(whatsappUrl);
    } catch (error) {
      console.warn("⚠️ Suppressed error opening WhatsApp:", error.message);
      Alert.alert(
        language === "ar" ? "خطأ" : "Erreur",
        language === "ar"
          ? "تعذر فتح WhatsApp. يرجى المحاولة مرة أخرى."
          : "Impossible d'ouvrir WhatsApp. Veuillez réessayer."
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Feather
            name={language === "ar" ? "arrow-right" : "arrow-left"}
            size={24}
            color="#8B4513"
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {language === "ar" ? "السلة" : "Panier"}
        </Text>
        {cartItems.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={clearCart}>
            <Feather name="trash-2" size={20} color="#FF3B30" />
          </TouchableOpacity>
        )}
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="shopping-cart" size={64} color="#ccc" />
          <Text style={styles.emptyText}>
            {language === "ar" ? "سلة التسوق فارغة" : "Votre panier est vide"}
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollContainer}>
          {Object.entries(groupedItems).map(([groupKey, items]) => {
            const [company] = groupKey.split("-");
            return (
              <View key={groupKey} style={styles.companySection}>
                <Text style={styles.companyName}>{company}</Text>
                {items.map((item) => (
                  <View key={item.productId || item.id} style={styles.cartItem}>
                    <View style={styles.cartItemDetails}>
                      <Text style={styles.itemName}>{item.productName}</Text>
                      <Text style={styles.itemPrice}>
                        {language === "ar" ? "السعر" : "Prix"}:{" "}
                        {Number(item.price).toFixed(2)} MAD
                      </Text>
                      <Text style={styles.itemQuantity}>
                        {language === "ar" ? "الكمية" : "Quantité"}:{" "}
                        {Number(item.quantity)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            );
          })}

          {/* User Input Section */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>
              {language === "ar" ? "الاسم الكامل" : "Nom complet"}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={
                language === "ar"
                  ? "أدخل اسمك الكامل"
                  : "Entrez votre nom complet"
              }
              value={fullName}
              onChangeText={setFullName}
            />
            <Text style={styles.inputLabel}>
              {language === "ar" ? "رقم الهاتف" : "Numéro de téléphone"}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={
                language === "ar"
                  ? "أدخل رقم هاتفك"
                  : "Entrez votre numéro de téléphone"
              }
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
            />
          </View>
        </ScrollView>
      )}

      <View style={styles.summaryContainer}>
        <Text style={styles.summaryText}>
          {language === "ar" ? "إجمالي الكمية" : "Quantité totale"}:{" "}
          {totalQuantity}
        </Text>
        <Text style={styles.summaryText}>
          {language === "ar" ? "إجمالي السعر" : "Prix total"}:{" "}
          {totalPrice.toFixed(2)} MAD
        </Text>
      </View>

      <TouchableOpacity
        style={styles.whatsappButton}
        onPress={handleSendToTaamir}
      >
        <Feather name="send" size={20} color="#fff" />
        <Text style={styles.buttonText}>
          {language === "ar" ? "إرسال إلى تعمير" : "Envoyer à Taamire"}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 25,
    flex: 1,
    backgroundColor: "#FFF5EC",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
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
  clearButton: {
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
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    marginTop: 16,
    marginBottom: 20,
  },
  scrollContainer: {
    flex: 1,
  },
  companySection: {
    backgroundColor: "white",
    margin: 16,
    marginTop: 8,
    marginBottom: 8,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  companyName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#8B4513",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  cartItemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  itemPrice: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  itemQuantity: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  inputSection: {
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    margin: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    backgroundColor: "#f9f9f9",
    fontSize: 14,
    color: "#333",
  },
  summaryContainer: {
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  summaryText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  whatsappButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#25D366",
    borderRadius: 12,
    padding: 16,
    margin: 16,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
});
