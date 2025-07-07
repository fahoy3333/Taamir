"use client";

import { View, Text, Modal, TouchableOpacity, Linking } from "react-native";
import { Feather } from "@expo/vector-icons";
// Import language context
import { useLanguage } from "../../context/LanguageContext";

export default function CustomerSupportModal({ visible, onClose }) {
  // Handle phone call action
  const handlePhoneCall = () => {
    Linking.openURL("tel:+212723073617");
  };

  // Handle WhatsApp message action
  const handleWhatsApp = () => {
    const message =
      language === "ar"
        ? "مرحبًا، أحتاج إلى مساعدة مع تطبيق تعمير."
        : "Bonjour, j'ai besoin d'aide avec l'application TAAMIR.";
    Linking.openURL(
      `whatsapp://send?phone=+212723073617&text=${encodeURIComponent(message)}`
    ).catch((err) => {
      console.error("Error opening WhatsApp:", err);
    });
  };

  // Add this inside the component before the return statement
  const { t, language } = useLanguage();

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          {/* Modal header with title and close button */}
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Feather name="headphones" size={24} color="#8B4513" />
              {/* Update the title text */}
              <Text style={styles.title}>
                {language === "ar" ? "هل تحتاج إلى مساعدة؟" : "Besoin d'aide ?"}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          {/* Call support button */}
          <TouchableOpacity style={styles.callButton} onPress={handlePhoneCall}>
            <Feather name="phone" size={24} color="#8B4513" />
            {/* Update the call button text */}
            <Text style={styles.buttonText}>
              {language === "ar" ? "اتصل بنا" : "Nous appeler"}
            </Text>
          </TouchableOpacity>

          {/* WhatsApp support button */}
          <TouchableOpacity
            style={styles.whatsappButton}
            onPress={handleWhatsApp}
          >
            <Feather name="message-circle" size={24} color="#25D366" />
            {/* Update the WhatsApp button text */}
            <Text style={styles.buttonText}>
              {language === "ar" ? "واتساب" : "WhatsApp"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = {
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    width: "85%",
    maxWidth: 400,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginLeft: 10,
  },
  callButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },
  whatsappButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F8E8",
    borderRadius: 10,
    padding: 16,
  },
  buttonText: {
    fontSize: 16,
    color: "#333",
    marginLeft: 12,
    fontWeight: "500",
  },
};
