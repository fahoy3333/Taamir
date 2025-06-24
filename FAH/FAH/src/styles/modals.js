/**
 * Modal Styles Module
 *
 * This file contains styles for modal components.
 * It defines the visual appearance of customer support and filter modals
 * used for user interactions throughout the application.
 */

import { StyleSheet } from "react-native";

// CustomerSupportModal styles - Used for the customer support contact options modal
export const customerSupportModalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    width: "90%",
    maxWidth: 400, // Limits width on larger screens
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  callButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5E6E0", // Light brown background
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    gap: 12,
  },
  whatsappButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F8E8", // Light green background for WhatsApp
    padding: 16,
    borderRadius: 8,
    gap: 12,
  },
  buttonText: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
});

// FilterModal styles - Used for the company selection modal when filtering products
export const filterModalStyles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
    justifyContent: "flex-end", // Positions modal at bottom of screen
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%", // Limits height to 90% of screen
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  companiesList: {
    padding: 16,
  },
  companyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  companyText: {
    fontSize: 16,
    color: "#333",
  },
});
