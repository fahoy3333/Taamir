import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Context Providers
import { AuthProvider } from "./src/context/AuthContext"; // Ensure correct export/import
import { LanguageProvider } from "./src/context/LanguageContext"; // Ensure correct export/import
import { FilterProvider } from "./src/context/FilterContext"; // Ensure correct export/import
import { CartProvider } from "./src/context/CartContext"; // Ensure correct export/import

// Navigators
import AppNavigator from "./src/navigation/AppNavigator"; // Ensure correct export/import

// Deep Linking Configuration
const linking = {
  prefixes: ["taamir://", "https://taamir.com"],
  config: {
    screens: {
      Welcome: "welcome",
      Login: "login",
      Signup: "signup",
      Home: "home",
      Cart: "cart",
      Profile: "profile",
      AdminNavigator: "admin",
    },
  },
};

if (!__DEV__) {
  console.log = () => {};
  console.warn = () => {};
  console.error = () => {};
}

SplashScreen.preventAutoHideAsync();

export default function App() {
  useEffect(() => {
    const prepareApp = async () => {
      await AsyncStorage.getAllKeys(); // Simulate async task
      SplashScreen.hideAsync();
    };
    prepareApp();
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <LanguageProvider>
          <FilterProvider>
            <CartProvider>
              <NavigationContainer linking={linking}>
                <AppNavigator />
              </NavigationContainer>
            </CartProvider>
          </FilterProvider>
        </LanguageProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
