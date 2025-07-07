import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import HomeScreen from "../screens/main/HomeScreen";

const Stack = createStackNavigator();

export default function RestrictedNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Guests only see HomeScreen */}
      <Stack.Screen name="Home" component={HomeScreen} />
    </Stack.Navigator>
  );
}
