import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";

import HomeScreen from "../screens/main/HomeScreen";
import DevisScreen from "../screens/main/CartScreen";
import CompanyDashboardScreen from "../screens/company/CompanyDashboardScreen";

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  const { isSupplier } = useAuth();

  const { isFournisseur } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: "#8B4513" },
        tabBarActiveTintColor: "#fff",
        tabBarInactiveTintColor: "#f5f5f5",
        tabBarIcon: ({ color, size }) => {
          let iconName = "home";
          if (route.name === "Devis") iconName = "file-text";
          // if (route.name === "Recommendations") iconName = "star"; // Conseils désactivé
          else if (route.name === "Dashboard") iconName = "grid";
          return <Feather name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Home" }}
      />
      <Tab.Screen
        name="Devis"
        component={DevisScreen}
        options={{ title: "Devis" }}
      />
      {/*
      <Tab.Screen
        name="Recommendations"
        component={RecommendationScreen}
        options={{ title: "Conseils" }}
      />
      */}
      {isSupplier && (
      {isFournisseur && (
        <Tab.Screen
          name="Dashboard"
          component={CompanyDashboardScreen}
          options={{ title: "Dashboard" }}
        />
      )}
    </Tab.Navigator>
  );
}
