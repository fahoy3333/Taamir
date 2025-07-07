"use client";

/**
 * QuantityControl Component
 *
 * This component provides controls for selecting product quantity,
 * adding notes, and adding the product to the cart.
 *
 * Props:
 * - product: The product object to be added to cart
 * - company: The company providing the product
 */

import { useState } from "react";
import { View, TextInput, TouchableOpacity, Text } from "react-native";
import { useCart } from "../../context/CartContext";
import { quantityControlStyles } from "../../styles/product";

export default function QuantityControl({ product, company }) {
  // State for quantity and notes inputs
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");

  // Get addToCart function from cart context
  const { addToCart } = useCart();

  // Handle adding product to cart
  const handleAddToCart = () => {
    const numQuantity = Number.parseInt(quantity);
    if (numQuantity > 0) {
      // Add product to cart with specified quantity and notes
      addToCart(product, company, numQuantity, notes);

      // Reset inputs after adding to cart
      setQuantity("");
      setNotes("");

      // Show confirmation message
      alert("Produit ajouté au panier");
    }
  };

  return (
    <View style={quantityControlStyles.container}>
      {/* Input row for quantity and notes */}
      <View style={quantityControlStyles.inputRow}>
        <TextInput
          style={quantityControlStyles.quantityInput}
          value={quantity}
          onChangeText={setQuantity}
          placeholder="Quantité"
          keyboardType="numeric"
        />
        <TextInput
          style={quantityControlStyles.notesInput}
          value={notes}
          onChangeText={setNotes}
          placeholder="Notes (optionnel)"
        />
      </View>

      {/* Add to cart button */}
      <TouchableOpacity
        style={quantityControlStyles.addButton}
        onPress={handleAddToCart}
      >
        <Text style={quantityControlStyles.buttonText}>Ajouter au panier</Text>
      </TouchableOpacity>
    </View>
  );
}
