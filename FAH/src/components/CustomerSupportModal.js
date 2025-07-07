import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from "react-native";
import { Feather } from "@expo/vector-icons";

export default function CustomerSupportModal({ visible, onClose }) {
  const contactOptions = [
    {
      icon: "phone",
      label: "Appeler le service client",
      action: () => Linking.openURL("tel:+212522000000"),
    },
    {
      icon: "mail",
      label: "Envoyer un email",
      action: () => Linking.openURL("mailto:support@taamir.ma"),
    },
    {
      icon: "message-circle",
      label: "Chat en direct",
      action: () => {
        // Implement chat functionality
        onClose();
      },
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Service clientèle</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Feather name="x" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <Text style={styles.description}>
            Comment pouvons-nous vous aider aujourd'hui?
          </Text>

          <View style={styles.options}>
            {contactOptions.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={styles.option}
                onPress={option.action}
              >
                <View style={styles.iconContainer}>
                  <Feather name={option.icon} size={24} color="#8B4513" />
                </View>
                <Text style={styles.optionLabel}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.supportHours}>
            Heures d'ouverture: Lun-Ven, 9h-18h
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "80%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  closeButton: {
    padding: 5,
  },
  description: {
    fontSize: 16,
    color: "#666",
    marginBottom: 20,
  },
  options: {
    marginBottom: 20,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5F5DC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },
  optionLabel: {
    fontSize: 16,
    color: "#333",
  },
  supportHours: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    marginTop: 10,
  },
});
