import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Alert, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import api from "../../../services/api";

export default function SendVerificationScreen() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    if (phoneNumber.startsWith("+") && phoneNumber.length > 10) {
      handleSendCode(); // Envoie automatiquement le code dès que le numéro est valide
    }
  }, [phoneNumber]);

  const handleSendCode = async () => {
    try {
      const response = await api.auth.sendVerificationCode(phoneNumber);
      if (response.message) {
        setIsCodeSent(true);
        Alert.alert("Succès", response.message); // Affiche le message de succès du backend
      } else {
        Alert.alert("Erreur", "Impossible d'envoyer le code de vérification.");
      }
    } catch (error) {
      console.error("Erreur lors de l'envoi du code :", error);
      Alert.alert("Erreur", "Impossible d'envoyer le code de vérification.");
    }
  };

  const handleVerifyCode = async () => {
    try {
      const response = await api.auth.verifyCode(phoneNumber, verificationCode);
      if (response.message === "Code vérifié avec succès.") {
        Alert.alert("Succès", "Votre numéro a été vérifié.");
        navigation.navigate("PendingApprovalScreen"); // Naviguer vers l'écran d'approbation en attente
      }
    } catch (error) {
      console.error("Erreur lors de la vérification du code :", error);
      Alert.alert("Erreur", "Code de vérification incorrect.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Entrez votre numéro de téléphone :</Text>
      <TextInput
        style={styles.input}
        placeholder="+2126XXXXXXXX"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        keyboardType="phone-pad"
      />
      {isCodeSent && (
        <>
          <Text style={styles.label}>Entrez le code de vérification :</Text>
          <TextInput
            style={styles.input}
            placeholder="Code de vérification"
            value={verificationCode}
            onChangeText={setVerificationCode}
            keyboardType="number-pad"
          />
          <Text style={styles.info}>
            Un code a été envoyé automatiquement à votre numéro.
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 10,
  },
  input: {
    width: "100%",
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    marginBottom: 20,
  },
  info: {
    fontSize: 14,
    color: "#666",
    marginTop: 10,
    textAlign: "center",
  },
});
