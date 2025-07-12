import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import SupplierDashboardScreen from '../screens/supplier/SupplierDashboardScreen';
import SupplierProductsScreen from '../screens/supplier/SupplierProductsScreen';
import SupplierCategoriesScreen from '../screens/supplier/SupplierCategoriesScreen';
import SupplierCatalogueScreen from '../screens/supplier/SupplierCatalogueScreen';
import SupplierMessagesScreen from '../screens/supplier/SupplierMessagesScreen';
import SupplierProfileScreen from '../screens/supplier/SupplierProfileScreen';

const Stack = createStackNavigator();

export default function SupplierNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown:false }}>
      <Stack.Screen name="Dashboard" component={SupplierDashboardScreen} />
      <Stack.Screen name="Produits" component={SupplierProductsScreen} />
      <Stack.Screen name="Catégories" component={SupplierCategoriesScreen} />
      <Stack.Screen name="Catalogue" component={SupplierCatalogueScreen} />
      <Stack.Screen name="Messages" component={SupplierMessagesScreen} />
      <Stack.Screen name="Profil" component={SupplierProfileScreen} />
    </Stack.Navigator>
  );
}
