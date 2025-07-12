import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function ServiceChoiceScreen({ navigation }) {
  const { user, updateProfile } = useAuth();
  const [selected, setSelected] = useState(user?.service_choice);

  const chooseService = async (value) => {
    setSelected(value);
    try {
      await api.auth.updateProfile({ service_choice: value });
      await updateProfile({ service_choice: value });
      navigation.goBack();
    } catch (e) {
      console.error("Erreur lors du choix du service", e);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choisissez votre formule</Text>
      <TouchableOpacity
        style={[styles.option, selected === 1300 && styles.active]}
        onPress={() => chooseService(1300)}
      >
        <Text style={styles.label}>Service complet - 1300 MAD/m²</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.option, selected === 500 && styles.active]}
        onPress={() => chooseService(500)}
      >
        <Text style={styles.label}>Service uniquement - 500 MAD/m²</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  option: {
    padding: 15,
    borderWidth: 1,
    borderColor: "#8B4513",
    borderRadius: 10,
    marginBottom: 15,
  },
  label: { fontSize: 16, color: "#8B4513", textAlign: "center" },
  active: { backgroundColor: "#EFD3BF" },
});
