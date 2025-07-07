/**
 * Category Styles Module
 *
 * This file contains styles for category-related components.
 * It defines the visual appearance of category items and grids
 * used on the home screen and category browsing screens.
 */

import { StyleSheet } from "react-native";

// CategoryItem styles - Used for individual category cards in the grid
export const categoryItemStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    margin: 8,
    borderRadius: 12,
    overflow: "hidden", // Ensures content doesn't overflow rounded corners
    // Shadow styles for elevation effect on both iOS and Android
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  imageContainer: {
    backgroundColor: "#F5E6E0", // Light brown background for icons
    aspectRatio: 1, // Makes container square
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 14,
    color: "#333",
    textAlign: "center",
    fontWeight: "500",
    padding: 12,
  },
});

// CategoryGrid styles - Used for the grid layout of category items
export const categoryGridStyles = StyleSheet.create({
  categoriesContainer: {
    padding: 15,
  },
  categoryRow: {
    flexDirection: "row", // Horizontal arrangement of categories
    marginBottom: 10,
  },
});
