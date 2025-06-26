import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";

import HomeScreen from "../screens/main/HomeScreen";
import DevisScreen from "../screens/main/CartScreen";
import RecommendationScreen from "../screens/main/RecommendationScreen";
import CompanyDashboardScreen from "../screens/company/CompanyDashboardScreen";

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  const { language, t } = useLanguage();
  const { isCompany } = useAuth();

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
          else if (route.name === "Recommendations") iconName = "star";
          else if (route.name === "Dashboard") iconName = "grid";
          return <Feather name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: language === "ar" ? "الرئيسية" : "Home" }}
      />
      <Tab.Screen
        name="Devis"
        component={DevisScreen}
        options={{ title: language === "ar" ? "العروض" : "Devis" }}
      />
      <Tab.Screen
        name="Recommendations"
        component={RecommendationScreen}
        options={{ title: language === "ar" ? "التوصيات" : "Conseils" }}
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
}
