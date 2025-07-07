"use client";

/**
 * MessageDetailScreen Component
 *
 * This screen displays the full content of a selected message.
 * It fetches the message details from the API and allows the user to:
 * - View the complete message content
 * - Reply to the message
 * - Delete the message
 */

import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Alert,
  SafeAreaView,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import api from "../../services/api";

export default function MessageDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { messageId } = route.params;

  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  // Fetch message details from API
  useEffect(() => {
    const fetchMessageDetails = async () => {
      try {
        setError(null);
        const response = await api.get(`/messages/${messageId}`);
        setMessage(response.data);
      } catch (err) {
        console.error("Error fetching message details:", err);
        setError(
          "Impossible de charger le message. Veuillez réessayer plus tard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMessageDetails();
  }, [messageId]);

  // Handle sending a reply
  const handleSendReply = async () => {
    if (!replyText.trim()) {
      Alert.alert("Erreur", "Veuillez entrer un message");
      return;
    }

    setSending(true);
    try {
      await api.post(`/messages/${messageId}/reply`, { content: replyText });
      Alert.alert("Succès", "Votre réponse a été envoyée");
      setReplyText("");
      navigation.goBack();
    } catch (err) {
      console.error("Error sending reply:", err);
      Alert.alert(
        "Erreur",
        "Impossible d'envoyer votre réponse. Veuillez réessayer."
      );
    } finally {
      setSending(false);
    }
  };

  // Handle deleting a message
  const handleDeleteMessage = () => {
    Alert.alert(
      "Supprimer le message",
      "Êtes-vous sûr de vouloir supprimer ce message ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/messages/${messageId}`);
              Alert.alert("Succès", "Le message a été supprimé");
              navigation.goBack();
            } catch (err) {
              console.error("Error deleting message:", err);
              Alert.alert(
                "Erreur",
                "Impossible de supprimer le message. Veuillez réessayer."
              );
            }
          },
        },
      ]
    );
  };

  // Loading state
  if (loading) {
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
          <Text style={styles.headerTitle}>Message</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B4513" />
          <Text style={styles.loadingText}>Chargement du message...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error) {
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
          <Text style={styles.headerTitle}>Message</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={50} color="#FF6B6B" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.retryButtonText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
        <Text style={styles.headerTitle}>Message</Text>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDeleteMessage}
        >
          <Feather name="trash-2" size={24} color="#FF6B6B" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {message && (
          <View style={styles.messageContainer}>
            <View style={styles.messageHeader}>
              <Text style={styles.senderName}>{message.sender}</Text>
              <Text style={styles.messageDate}>
                {message.date} - {message.time}
              </Text>
            </View>
            <Text style={styles.messageContent}>{message.message}</Text>
          </View>
        )}

        <View style={styles.replyContainer}>
          <Text style={styles.replyTitle}>Répondre</Text>
          <TextInput
            style={styles.replyInput}
            placeholder="Écrivez votre réponse ici..."
            multiline
            value={replyText}
            onChangeText={setReplyText}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              !replyText.trim() && styles.disabledButton,
            ]}
            onPress={handleSendReply}
            disabled={!replyText.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.sendButtonText}>Envoyer</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12, // Added marginTop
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
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginTop: 10,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#8B4513",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  messageContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  messageHeader: {
    marginBottom: 15,
  },
  senderName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  messageDate: {
    fontSize: 14,
    color: "#999",
  },
  messageContent: {
    fontSize: 16,
    color: "#333",
    lineHeight: 24,
  },
  replyContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  replyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  replyInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: "top",
    marginBottom: 15,
  },
  sendButton: {
    backgroundColor: "#8B4513",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  sendButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
});
