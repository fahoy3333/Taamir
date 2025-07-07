/**
 * Company Styles Module
 *
 * This file contains styles for company-related components.
 * It defines the visual appearance of company badges and items
 * used throughout the application for company selection and display.
 */

import { StyleSheet } from "react-native";

// CompanyBadge styles - Used for small circular company identifiers
export const companyBadgeStyles = StyleSheet.create({
  badge: {
    width: 40,
    height: 40,
    borderRadius: 20, // Makes it circular
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  text: {
    color: "#fff", // White text on colored background
    fontSize: 12,
    fontWeight: "600",
  },
});

// CompanyItem styles - Used for company selection items in lists
export const companyItemStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    margin: 8,
    borderRadius: 12,
    overflow: "hidden",
    // Shadow styles for elevation effect on both iOS and Android
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  iconContainer: {
    backgroundColor: "#F5E6E0", // Light brown background for icons
    borderRadius: 50, // Makes it circular
    padding: 16,
    marginBottom: 8,
  },
  text: {
    fontSize: 14,
    color: "#333",
    textAlign: "center",
    fontWeight: "500",
  },
});
