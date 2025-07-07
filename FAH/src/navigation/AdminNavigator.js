"use client";

import React from "react";
import { createStackNavigator } from "@react-navigation/stack";

// Admin Screens
import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";
import AdminCategoriesScreen from "../screens/admin/AdminCategoriesScreen";
import AdminCompaniesScreen from "../screens/admin/AdminCompaniesScreen";
import AdminPendingUsersScreen from "../screens/admin/AdminPendingUsersScreen";
import AdminUsersScreen from "../screens/admin/AdminUsersScreen";
import AdminProductsScreen from "../screens/admin/products/AdminProductsScreen";
import EditProductScreen from "../screens/admin/products/EditProductScreen"; // New screen
import AdminSubadminPermissionsScreen from "../screens/admin/AdminSubadminPermissionsScreen";
import AddProductScreen from "../screens/admin/products/AddProductScreen"; // New screen

const Stack = createStackNavigator();

const AdminNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
      <Stack.Screen
        name="AdminPendingUsers"
        component={AdminPendingUsersScreen}
      />
      <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
      <Stack.Screen
        name="AdminSubadminPermissions"
        component={AdminSubadminPermissionsScreen}
      />
      <Stack.Screen name="AdminCategories" component={AdminCategoriesScreen} />
      <Stack.Screen name="AdminProducts" component={AdminProductsScreen} />
      <Stack.Screen name="EditProduct" component={EditProductScreen} />
      <Stack.Screen name="AdminCompanies" component={AdminCompaniesScreen} />
      <Stack.Screen name="AddProduct" component={AddProductScreen} />
    </Stack.Navigator>
  );
};

export default AdminNavigator;
