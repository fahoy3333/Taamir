import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Button,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import api from "../../../services/api";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditProductScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { product, categories, companies, onGoBack } = route.params;

  const [price, setPrice] = useState(product.price.toString());
  const [stock, setStock] = useState(product.stock.toString());

  const handleSave = async () => {
    const productId = product._id;
    const updatedData = {
      price: parseFloat(price),
      stock: parseInt(stock, 10),
    };

    if (!productId || !updatedData) {
      console.error("❌ Product ID or data is undefined. Cannot save product.");
      Alert.alert("Erreur", "Les données du produit sont invalides.");
      return;
    }

    try {
      await api.admin.products.update(productId, updatedData);
      Alert.alert("Succès", "Produit mis à jour avec succès !");
      if (onGoBack) onGoBack();
      navigation.goBack();
    } catch (error) {
      console.error(
        `❌ Failed to update product with ID ${productId}:`,
        error.message
      );
      Alert.alert("Erreur", "Impossible de mettre à jour le produit.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Modifier le produit</Text>
        <Text style={styles.label}>Nom du produit</Text>
        <Text style={styles.value}>{product.name}</Text>
        <Text style={styles.label}>Catégorie</Text>
        <Text style={styles.value}>
          {categories[product.category_id] || "Non spécifiée"}
        </Text>
        <Text style={styles.label}>Entreprise</Text>
        <Text style={styles.value}>
          {companies[product.company_id] || "Non spécifiée"}
        </Text>
        <Text style={styles.label}>Prix (MAD)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={price}
          onChangeText={setPrice}
        />
        <Text style={styles.label}>Stock</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={stock}
          onChangeText={setStock}
        />
        <Button title="Enregistrer" onPress={handleSave} />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: "#333",
    marginTop: 10,
  },
  value: {
    fontSize: 16,
    color: "#666",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    marginBottom: 20,
  },
});
