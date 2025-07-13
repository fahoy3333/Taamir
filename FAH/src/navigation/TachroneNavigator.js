import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import TachroneDashboardScreen from '../screens/tachrone/TachroneDashboardScreen';
import ClientDetailScreen from '../screens/tachrone/ClientDetailScreen';
import ProgressUpdateScreen from '../screens/tachrone/ProgressUpdateScreen';
import TachronePaymentsScreen from '../screens/tachrone/TachronePaymentsScreen';
import CompanyProfileScreen from '../screens/tachrone/CompanyProfileScreen';

const Stack = createStackNavigator();

export default function TachroneNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown:false }}>
      <Stack.Screen name="Dashboard" component={TachroneDashboardScreen} />
      <Stack.Screen name="Client" component={ClientDetailScreen} />
      <Stack.Screen name="Suivi" component={ProgressUpdateScreen} />
      <Stack.Screen name="Paiements" component={TachronePaymentsScreen} />
      <Stack.Screen name="ProfilEntreprise" component={CompanyProfileScreen} />
    </Stack.Navigator>
  );
}
