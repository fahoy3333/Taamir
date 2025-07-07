import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";

export default function CartItem({ item, onQuantityChange }) {
  return (
    <View style={styles.cartItem}>
      <Text style={styles.itemName}>{item.productName}</Text>
      <View style={styles.quantityContainer}>
        <TouchableOpacity onPress={() => onQuantityChange(item.quantity - 1)}>
          <Feather name="minus" size={16} color="#8B4513" />
        </TouchableOpacity>
        <Text style={styles.quantityValue}>{item.quantity}</Text>
        <TouchableOpacity onPress={() => onQuantityChange(item.quantity + 1)}>
          <Feather name="plus" size={16} color="#8B4513" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cartItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  quantityValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    minWidth: 24,
    textAlign: "center",
  },
});
