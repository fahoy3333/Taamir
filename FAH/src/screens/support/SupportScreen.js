"use client";

/**
 * SupportScreen Component
 *
 * This screen provides direct support access via WhatsApp.
 * It allows users to:
 * - Select a support topic
 * - Enter a message
 * - Send the message directly to the support WhatsApp number
 */

import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  SafeAreaView,
  Platform,
  Linking,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";

// Support WhatsApp number
const SUPPORT_WHATSAPP = "+212723073617";

export default function SupportScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();

  const [message, setMessage] = useState("");
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [sending, setSending] = useState(false);

  // Support topic options
  const supportTopics = [
    { id: 1, name: "Problème de commande", icon: "shopping-bag" },
    { id: 2, name: "Question sur un produit", icon: "box" },
    { id: 3, name: "Problème de livraison", icon: "truck" },
    { id: 4, name: "Problème technique", icon: "alert-circle" },
    { id: 5, name: "Autre", icon: "help-circle" },
  ];

  // Handle sending message to WhatsApp
  const handleSendToWhatsApp = () => {
    if (!selectedTopic) {
      Alert.alert("Erreur", "Veuillez sélectionner un sujet");
      return;
    }

    if (!message.trim()) {
      Alert.alert("Erreur", "Veuillez entrer un message");
      return;
    }

    setSending(true);

    // Format the message with user info and selected topic
    const topicName =
      supportTopics.find((t) => t.id === selectedTopic.id)?.name ||
      "Non spécifié";
    const userName = user?.fullName || "Utilisateur";
    const userPhone = user?.phoneNumber || "Non spécifié";

    const formattedMessage =
      `*Demande de support - Taamir*\n\n` +
      `*Nom:* ${userName}\n` +
      `*Téléphone:* ${userPhone}\n` +
      `*Sujet:* ${topicName}\n\n` +
      `*Message:*\n${message}`;

    // Open WhatsApp with the formatted message
    Linking.openURL(
      `whatsapp://send?phone=${SUPPORT_WHATSAPP}&text=${encodeURIComponent(
        formattedMessage
      )}`
    )
      .then(() => {
        // Success - WhatsApp opened
        setMessage("");
        setSelectedTopic(null);

        // Show confirmation and go back
        setTimeout(() => {
          Alert.alert(
            "Message envoyé",
            "Votre message a été envoyé à notre équipe de support via WhatsApp. Nous vous répondrons dans les plus brefs délais.",
            [{ text: "OK", onPress: () => navigation.goBack() }]
          );
        }, 500);
      })
      .catch((err) => {
        // Error - WhatsApp not installed or other issue
        Alert.alert(
          "Erreur",
          "Impossible d'ouvrir WhatsApp. Veuillez vérifier que l'application est installée sur votre appareil.",
          [{ text: "OK" }]
        );
        console.error("Error opening WhatsApp:", err);
      })
      .finally(() => {
        setSending(false);
      });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View
        style={[
          styles.header,
          { marginTop: Platform.OS === "android" ? 40 : 0 },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Feather name="arrow-left" size={24} color="#8B4513" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Support client</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.whatsappBanner}>
          <Feather
            name="message-circle"
            size={24}
            color="#25D366"
            style={styles.whatsappIcon}
          />
          <Text style={styles.whatsappText}>Support via WhatsApp</Text>
        </View>

        <Text style={styles.sectionTitle}>
          Comment pouvons-nous vous aider?
        </Text>

        <View style={styles.topicsContainer}>
          {supportTopics.map((topic) => (
            <TouchableOpacity
              key={topic.id}
              style={[
                styles.topicItem,
                selectedTopic?.id === topic.id && styles.selectedTopic,
              ]}
              onPress={() => setSelectedTopic(topic)}
            >
              <Feather
                name={topic.icon}
                size={24}
                color={selectedTopic?.id === topic.id ? "#fff" : "#8B4513"}
              />
              <Text
                style={[
                  styles.topicText,
                  selectedTopic?.id === topic.id && styles.selectedTopicText,
                ]}
              >
                {topic.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.messageContainer}>
          <Text style={styles.label}>Votre message</Text>
          <TextInput
            style={styles.messageInput}
            placeholder="Décrivez votre problème en détail..."
            multiline
            numberOfLines={6}
            value={message}
            onChangeText={setMessage}
          />
        </View>

        <TouchableOpacity
          style={styles.sendButton}
          onPress={handleSendToWhatsApp}
          disabled={sending}
        >
          <Feather name="send" size={20} color="#fff" style={styles.sendIcon} />
          <Text style={styles.sendButtonText}>
            {sending ? "Envoi en cours..." : "Envoyer via WhatsApp"}
          </Text>
        </TouchableOpacity>

        <View style={styles.supportInfo}>
          <Text style={styles.supportInfoText}>
            Notre équipe de support est disponible du lundi au vendredi, de 9h à
            18h. Nous nous efforçons de répondre à toutes les demandes dans un
            délai de 24 heures.
          </Text>
        </View>
      </ScrollView>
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
  },
  whatsappBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F8E8",
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  whatsappIcon: {
    marginRight: 10,
  },
  whatsappText: {
    fontSize: 16,
    color: "#075E54",
    fontWeight: "500",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
  },
  topicsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 20,
  },
  topicItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  selectedTopic: {
    backgroundColor: "#8B4513",
    borderColor: "#8B4513",
  },
  topicText: {
    fontSize: 14,
    color: "#333",
    marginLeft: 8,
  },
  selectedTopicText: {
    color: "#fff",
  },
  messageContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 8,
  },
  messageInput: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#eee",
    textAlignVertical: "top",
    fontSize: 16,
    minHeight: 120,
  },
  sendButton: {
    backgroundColor: "#25D366", // WhatsApp green
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginBottom: 20,
    flexDirection: "row",
    justifyContent: "center",
  },
  sendIcon: {
    marginRight: 8,
  },
  sendButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  supportInfo: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  supportInfoText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
});
