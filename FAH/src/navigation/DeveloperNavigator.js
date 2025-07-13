import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import DashboardScreen from '../screens/developer/DashboardScreen';
import ProductExplorerScreen from '../screens/developer/ProductExplorerScreen';
import CreateQuotationScreen from '../screens/developer/CreateQuotationScreen';
import ContactSupplierScreen from '../screens/developer/ContactSupplierScreen';
import ServiceSelectionScreen from '../screens/developer/ServiceSelectionScreen';
import PaymentMethodsScreen from '../screens/developer/PaymentMethodsScreen';
import ProjectTrackingScreen from '../screens/developer/ProjectTrackingScreen';
import DeveloperProfileScreen from '../screens/developer/DeveloperProfileScreen';
import RecommendationTab from '../screens/developer/RecommendationTab';

const Stack = createStackNavigator();

export default function DeveloperNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown:false }}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="Explorer" component={ProductExplorerScreen} />
      <Stack.Screen name="Devis" component={CreateQuotationScreen} />
      <Stack.Screen name="Contact" component={ContactSupplierScreen} />
      <Stack.Screen name="Service" component={ServiceSelectionScreen} />
      <Stack.Screen name="Paiement" component={PaymentMethodsScreen} />
      <Stack.Screen name="Suivi" component={ProjectTrackingScreen} />
      <Stack.Screen name="Recommandation" component={RecommendationTab} />
      <Stack.Screen name="Profil" component={DeveloperProfileScreen} />
    </Stack.Navigator>
  );
}
