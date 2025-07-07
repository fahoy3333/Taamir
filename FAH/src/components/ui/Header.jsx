"use client";

/**
 * Header Component
 *
 * This component renders the app's top navigation bar with:
 * - Customer support button (left)
 * - App logo (center)
 * - Profile button (right)
 *
 * It also manages the customer support modal visibility.
 */

import { useState } from "react";
import { View, TouchableOpacity, Image } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import CustomerSupportModal from "../modals/CustomerSupportModal";
import { headerStyles } from "../../styles/ui";

export default function Header() {
  const navigation = useNavigation();
  const [showSupport, setShowSupport] = useState(false);

  return (
    <>
      <View style={headerStyles.container}>
        {/* Customer support button */}
        <TouchableOpacity
          style={headerStyles.iconButton}
          onPress={() => setShowSupport(true)}
        >
          <Feather name="headphones" size={24} color="#8B4513" />
        </TouchableOpacity>

        {/* App logo */}
        <View style={headerStyles.logoContainer}>
          <Image
            source={require("../../../assets/icon.png")}
            style={[headerStyles.logo, { width: 100, height: 75 }]} // Increased size
            resizeMode="contain"
          />
        </View>

        {/* Profile button */}
        <TouchableOpacity
          style={headerStyles.iconButton}
          onPress={() => navigation.navigate("Profile")}
        >
          <Feather name="user" size={24} color="#8B4513" />
        </TouchableOpacity>
      </View>

      {/* Customer support modal - shown when support button is pressed */}
      <CustomerSupportModal
        visible={showSupport}
        onClose={() => setShowSupport(false)}
      />
    </>
  );
}
