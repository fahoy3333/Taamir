/**
 * UI Styles Module
 *
 * This file contains styles for UI components and common screen layouts.
 * It centralizes styling for header components, search bars, and screen containers
 * to maintain consistency throughout the application.
 */

import { StyleSheet } from "react-native";

// Header styles - Used by the Header component to style the app's top navigation bar
export const headerStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 36, // Accounts for status bar on most devices
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: "white",
  },
  logoContainer: {
    padding: 4,
  },
  logo: {
    width: 28,
    height: 28,
  },
  iconButton: {
    padding: 4, // Padding for better touch target
  },
});

// SearchBar styles - Used by the SearchBar component for product/category search functionality
export const searchBarStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    backgroundColor: "white",
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    marginRight: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: "#333",
  },
});

// Common screen styles - Reusable styles for screen layouts, headers, and lists
export const screenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5", // Light background for all screens
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  list: {
    padding: 16, // Standard padding for list containers
  },
});
