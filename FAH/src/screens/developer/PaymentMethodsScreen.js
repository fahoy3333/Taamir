import React from 'react';
import { View, Text } from 'react-native';

export default function PaymentMethodsScreen() {
  return (
    <View style={{ flex:1, justifyContent:'center', alignItems:'center' }}>
      <Text>Méthodes de paiement</Text>
      <Text>Paiement à la livraison</Text>
      <Text>Paiement en ligne (CIH/Chaabi)</Text>
      <Text>Paiement par tranches</Text>
    </View>
  );
}
