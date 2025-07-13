import React from 'react';
import { View, Text } from 'react-native';

export default function ServiceSelectionScreen() {
  return (
    <View style={{ flex:1, justifyContent:'center', alignItems:'center' }}>
      <Text>Choisir service</Text>
      <Text>Service complet - 1300 MAD/m²</Text>
      <Text>Service uniquement - 500 MAD/m²</Text>
    </View>
  );
}
