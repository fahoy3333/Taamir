/**
 * Product Styles Module
 *
 * This file contains styles for product-related components.
 * It defines the visual appearance of product items and quantity controls
 * used throughout the product listing and detail screens.
 */

import { StyleSheet } from "react-native";

// ProductItem styles - Used to display individual product information in lists
export const productItemStyles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    // Shadow styles for elevation effect on both iOS and Android
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  productInfo: {
    marginBottom: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  description: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
});

// QuantityControl styles - Used for the product quantity selection and add to cart functionality
export const quantityControlStyles = StyleSheet.create({
  container: {
    gap: 8, // Space between input row and button
  },
  inputRow: {
    flexDirection: "row",
    gap: 8, // Space between quantity and notes inputs
  },
  quantityInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 8,
  },
  notesInput: {
    flex: 2, // Takes up more space than quantity input
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 8,
  },
  addButton: {
    backgroundColor: "#8B4513", // Brown color theme
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "500",
  },
});
