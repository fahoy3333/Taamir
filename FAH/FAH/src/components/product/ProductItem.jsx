import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLanguage } from "../../context/LanguageContext";

export default function ProductItem({ product, onAdd }) {
  const { language } = useLanguage();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  const productName =
    language === "ar"
      ? product.name_ar || product.name || ""
      : product.name_fr || product.name || "";

  const productDesc =
    language === "ar"
      ? product.description_ar || product.description || ""
      : product.description_fr || product.description || "";

  // Map product categories to specific icons
  const productIcons = {
    "Fer à Béton": (
      <MaterialCommunityIcons name="steel-beam" size={40} color="#8B4513" />
    ),
    Ciment: (
      <MaterialCommunityIcons name="bag-checked" size={40} color="#8B4513" />
    ),
    "Brique Rouge": (
      <MaterialCommunityIcons name="cube-outline" size={40} color="#8B4513" />
    ),
    "Poutrelle et Treillis": <Feather name="grid" size={40} color="#8B4513" />,
    "Fil d'Attache": <Feather name="link" size={40} color="#8B4513" />,
    "Bois et Madrier": (
      <MaterialCommunityIcons name="tree" size={40} color="#8B4513" />
    ),
    Agrégats: <MaterialCommunityIcons name="grain" size={40} color="#8B4513" />,
    Bitume: (
      <MaterialCommunityIcons name="road-variant" size={40} color="#8B4513" />
    ),
    Isolation: (
      <MaterialCommunityIcons
        name="home-thermometer-outline"
        size={40}
        color="#8B4513"
      />
    ),
    "Ciment Colle": (
      <MaterialCommunityIcons name="format-paint" size={40} color="#8B4513" />
    ),
  };

  const icon = productIcons[product.category] || (
    <Feather name="box" size={40} color="#8B4513" />
  );

  const handleAdd = () => {
    if (quantity > 0) {
      onAdd(product, quantity, notes);
      setQuantity(1);
      setNotes("");
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.iconContainer}>{icon}</View>

      <View style={styles.info}>
        <Text style={styles.name}>{productName}</Text>
        <Text style={styles.description}>{productDesc}</Text>

        {product?.stock !== undefined && (
          <Text style={styles.stock}>
            {language === "ar" ? "المخزون" : "Stock"}:{" "}
            {language === "ar" ? "متوفر" : "Disponible"}
          </Text>
        )}
        {product?.price !== undefined && (
          <Text style={styles.price}>
            {product.price} {language === "ar" ? "درهم" : "MAD"}
          </Text>
        )}

        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => setQuantity(Math.max(1, quantity - 1))}
          >
            <Feather name="minus-circle" size={20} color="#8B4513" />
          </TouchableOpacity>
          <Text style={styles.quantityText}>{quantity}</Text>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => setQuantity(quantity + 1)}
          >
            <Feather name="plus-circle" size={20} color="#8B4513" />
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.notesInput}
          value={notes}
          onChangeText={setNotes}
          placeholder={
            language === "ar" ? "إضافة ملاحظات" : "Ajouter des notes"
          }
        />
      </View>

      <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
        <Feather name="shopping-cart" size={24} color="#8B4513" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 12,
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  iconContainer: {
    width: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  info: {
    flex: 1,
    paddingRight: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  description: {
    fontSize: 13,
    color: "#777",
    marginTop: 2,
  },
  stock: {
    fontSize: 13,
    color: "#777",
    marginTop: 2,
  },
  price: {
    fontSize: 14,
    color: "#8B4513",
    marginTop: 2,
    fontWeight: "500",
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  quantityButton: {
    padding: 4,
  },
  quantityText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginHorizontal: 8,
  },
  notesInput: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
    color: "#333",
  },
  addButton: {
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
});
