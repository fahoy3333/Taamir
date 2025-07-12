import React from 'react';
import { View, Text } from 'react-native';

export default function TachroneDashboardScreen() {
  return (
    <View style={{ flex:1, justifyContent:'center', alignItems:'center' }}>
      <Text>Dashboard Tachrone</Text>
    </View>
  );
}
import { View, Text, StyleSheet } from 'react-native';

export default function TachroneDashboardScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tableau de bord Tachrone</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF5EC',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#8B4513',
  },
});
