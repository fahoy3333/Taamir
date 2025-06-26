import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { useLanguage } from "../context/LanguageContext"; // ✅ Import the language context
import { useAuth } from "../context/AuthContext";

// Screens
import HomeScreen from "../screens/main/HomeScreen";
import DevisScreen from "../screens/main/CartScreen";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { useLanguage } from "../context/LanguageContext"; // ✅ Import the language context
import { useAuth } from "../context/AuthContext";

// Screens
import HomeScreen from "../screens/main/HomeScreen";
import DevisScreen from "../screens/main/CartScreen";
import CompanyDashboardScreen from "../screens/company/CompanyDashboardScreen";

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  const { language } = useLanguage(); // ✅ Use the selected language
  const { isCompany } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: "#8B4513" },
        tabBarActiveTintColor: "#fff",
        tabBarInactiveTintColor: "#f5f5f5",
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === "Home") iconName = "home";
          else if (route.name === "Devis") iconName = "file-text";
          else if (route.name === "Dashboard") iconName = "grid";
          return <Feather name={iconName} size={size} color={color} />;
        },
      })}
    >

export default function BottomTabs() {
  const { language } = useLanguage(); // ✅ Use the selected language
  const { isCompany } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: "#8B4513" },
        tabBarActiveTintColor: "#fff",
        tabBarInactiveTintColor: "#f5f5f5",
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === "Home") iconName = "home";
          else if (route.name === "Devis") iconName = "file-text";
          return <Feather name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name={language === "ar" ? "الرئيسية" : "Home"}
        component={HomeScreen}
      />
      <Tab.Screen
        name={language === "ar" ? "العروض" : "Devis"}
        component={DevisScreen}
      />
      {isCompany && (
        <Tab.Screen
          name="Dashboard"
          component={CompanyDashboardScreen}
          options={{ title: language === "ar" ? "لوحة التحكم" : "Dashboard" }}
        />
      )}
    </Tab.Navigator>
  );

      {isCompany && (
        <Tab.Screen
          name={language === "ar" ? "لوحة التحكم" : "Tableau"}
          component={CompanyDashboardScreen}
        />
      )}
      <Tab.Screen
        name={language === "ar" ? "العروض" : "Devis"}
        component={DevisScreen}
      />
    </Tab.Navigator>
  );
}
