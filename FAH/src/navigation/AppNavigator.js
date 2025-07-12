"use client";

import React, { useEffect, useState } from "react";
import { createStackNavigator } from "@react-navigation/stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext"; // Import language context

// Screens
import WelcomeScreen from "../screens/auth/WelcomeScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import SignupScreen from "../screens/auth/SignupScreen";
import ForgotPasswordScreen from "../screens/auth/ForgotPasswordScreen";
import PendingApprovalScreen from "../screens/auth/PendingApprovalScreen";
import HomeScreen from "../screens/main/HomeScreen";
import ProfileScreen from "../screens/main/ProfileScreen";
import CartScreen from "../screens/main/CartScreen"; // Import CartScreen
import CheckoutScreen from "../screens/main/CheckoutScreen";
import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";
import AdminProductsScreen from "../screens/admin/products/AdminProductsScreen";
import EditProductScreen from "../screens/admin/products/EditProductScreen";
import CategoryScreen from "../screens/main/CategoryProductsScreen";
import CompanyProductsScreen from "../screens/company/CompanyProductsScreen";
import CompanyDashboardScreen from "../screens/company/CompanyDashboardScreen";
import DeveloppeurDashboardScreen from "../screens/developpeur/DeveloppeurDashboardScreen";
import TachroneDashboardScreen from "../screens/tachrone/TachroneDashboardScreen";
import ProductListScreen from "../screens/product/ProductListScreen";
import EditProfileScreen from "../screens/profile/EditProfileScreen";
import UpdateProfileDetailScreen from "../screens/profile/UpdateProfileDetailScreen"; // Import UpdateProfileDetailScreen
import ServiceChoiceScreen from "../screens/main/ServiceChoiceScreen";

// Bottom Tabs
import BottomTabs from "./MainTabs";
import DeveloperNavigator from "./DeveloperNavigator";
import TachroneNavigator from "./TachroneNavigator";
import SupplierNavigator from "./SupplierNavigator";

// Admin Navigator
import AdminNavigator from "../navigation/AdminNavigator";

// Restricted Navigator
import RestrictedNavigator from "../navigation/RestrictedNavigator";

// Bottom Navigation
import BottomNavigation from "../components/BottomNavigation";

const Stack = createStackNavigator();

export default function AppNavigator() {
  const { user, loading, isAuthenticated } = useAuth();
  const { t, isArabic } = useLanguage(); // Use translation function and access isArabic
  const [initialRoute, setInitialRoute] = useState("Welcome");

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        setInitialRoute("Welcome");
      } else if (user?.status === "pending") {
        setInitialRoute("PendingApproval");
      } else if (user?.role === "developpeur") {
        setInitialRoute("DeveloperNavigator");
      } else if (user?.role === "tachrone") {
        setInitialRoute("TachroneNavigator");
      } else if (user?.role === "fournisseur") {
        setInitialRoute("SupplierNavigator");
      } else {
        setInitialRoute("MainTabs");
      }
    }
=======
      } else {
        switch (user?.role) {
          case "admin":
            setInitialRoute("AdminNavigator");
            break;
          case "fournisseur":
            setInitialRoute("CompanyDashboard");
            break;
          case "developpeur":
            setInitialRoute("DeveloppeurDashboard");
            break;
          case "tachrone":
            setInitialRoute("TachroneDashboard");
            break;
          default:
            setInitialRoute("MainTabs");
        }
      }
    }
  }, [loading, isAuthenticated, user]); // Re-run when `user` changes

  const handleGoBack = (navigation) => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      console.warn("⚠️ No screen to go back to.");
    }
  };

  if (loading) return null; // Optional: Add a splash screen here to handle loading state

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{ headerShown: false }} // Hide header for cleaner look
    >
      {/* Auth Screens */}
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="PendingApproval" component={PendingApprovalScreen} />

      {/* Main Screens for authenticated users */}
      <Stack.Screen name="MainTabs" component={BottomTabs} />
      <Stack.Screen name="DeveloperNavigator" component={DeveloperNavigator} />
      <Stack.Screen name="TachroneNavigator" component={TachroneNavigator} />
      <Stack.Screen name="SupplierNavigator" component={SupplierNavigator} />
      <Stack.Screen
        name="HomeScreen"
        component={HomeScreen}
        options={{ title: t("home") }} // Dynamic title
      />
      <Stack.Screen
        name="Companies"
        component={CompanyProductsScreen}
        options={{ title: t("companies") }}
      />
      <Stack.Screen
        name="CompanyDashboard"
        component={CompanyDashboardScreen}
        options={{ title: t("dashboard") }}
      />
      <Stack.Screen
        name="DeveloppeurDashboard"
        component={DeveloppeurDashboardScreen}
        options={{ title: "Tableau de bord" }}
      />
      <Stack.Screen
        name="TachroneDashboard"
        component={TachroneDashboardScreen}
        options={{ title: "Tableau de bord" }}
      />
      <Stack.Screen
        name="Products"
        component={ProductListScreen}
        options={{ title: t("products") }}
      />
      <Stack.Screen
        name="CartScreen"
        component={CartScreen}
        options={{ title: t("cart") }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ title: t("cart") }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: t("profile") }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{ title: t("editProfile") }}
      />
      <Stack.Screen
        name="EditProfileScreen"
        component={EditProfileScreen}
        options={{
          title: isArabic ? "تعديل الملف الشخصي" : "Modifier le profil",
        }}
      />
      <Stack.Screen
        name="UpdateProfileDetailScreen"
        component={UpdateProfileDetailScreen}
        options={{ title: "Mise à jour du profil" }}
      />
      <Stack.Screen
        name="ServiceChoice"
        component={ServiceChoiceScreen}
        options={{ title: "Choix du service" }}
      />

      {/* Restricted Screens for unauthorized users */}
      <Stack.Screen
        name="RestrictedNavigator"
        component={RestrictedNavigator}
      />

      {/* Admin Screens */}
      <Stack.Screen name="AdminNavigator" component={AdminNavigator} />
      <Stack.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{ title: t("adminDashboard") }}
      />
      <Stack.Screen
        name="AdminProducts"
        component={AdminProductsScreen}
        options={{ title: t("manageProducts") }}
      />
      <Stack.Screen
        name="EditProduct"
        component={EditProductScreen}
        options={{ title: t("editProduct") }}
      />
    </Stack.Navigator>
  );
}
