import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { format, parseISO, isValid } from "date-fns";

export default function MilestoneViewerModal({ visible, milestone, onClose }) {
  if (!milestone) return null;

  const parsedDate = isValid(parseISO(milestone.date))
    ? parseISO(milestone.date)
    : new Date();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          <Text style={styles.title}>Détails de l'étape</Text>

          <Text style={styles.label}>Titre:</Text>
          <Text style={styles.value}>{milestone.title}</Text>

          <Text style={styles.label}>Date:</Text>
          <Text style={styles.value}>{format(new Date(parsedDate), "dd/MM/yyyy")}</Text>

          <Text style={styles.label}>Statut:</Text>
          <Text style={styles.value}>{milestone.done ? "✔ Terminé" : "⏳ En cours"}</Text>

          <Text style={styles.label}>Commentaire:</Text>
          <Text style={styles.value}>{milestone.comment || "—"}</Text>

          <TouchableOpacity onPress={onClose} style={styles.button}>
            <Text style={styles.buttonText}>Fermer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "85%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#8B4513",
    marginBottom: 15,
    textAlign: "center",
  },
  label: {
    fontWeight: "bold",
    color: "#333",
    marginTop: 10,
  },
  value: {
    color: "#444",
    fontSize: 15,
  },
  button: {
    marginTop: 20,
    backgroundColor: "#8B4513",
    padding: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
