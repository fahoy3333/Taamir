import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeScreen from "../screens/main/HomeScreen";
import CartScreen from "../screens/main/CartScreen";
import ProfileScreen from "../screens/main/ProfileScreen";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { Text, View } from "react-native";

const Tab = createBottomTabNavigator();

export default function BottomNavigation() {
  const { isAuthenticated } = useAuth();
  const navigation = useNavigation();

  const handleProfilePress = () => {
    if (!isAuthenticated) {
      navigation.navigate("Login"); // Redirect to login if not authenticated
    }
  };

  const renderUnauthenticatedMessage = (screenName) => (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 16, color: "#666", textAlign: "center" }}>
        {screenName === "Cart"
          ? "Veuillez vous connecter pour accéder au panier."
          : "Veuillez vous connecter pour accéder au profil."}
      </Text>
    </View>
  );

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: "#8B4513" },
        tabBarActiveTintColor: "#fff",
        tabBarInactiveTintColor: "#f5f5f5",
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Accueil" }}
      />
      <Tab.Screen
        name="Cart"
        options={{ title: "Panier" }}
        component={
          isAuthenticated
            ? CartScreen
            : () => renderUnauthenticatedMessage("Cart")
        }
      />
      <Tab.Screen
        name="Profile"
        options={{ title: "Profil" }}
        component={isAuthenticated ? ProfileScreen : handleProfilePress}
      />
    </Tab.Navigator>
  );
}
