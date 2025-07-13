import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import api from '../../services/api';

export default function ProgressUpdateScreen() {
  const [clientId, setClientId] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('En cours');
  const [percent, setPercent] = useState('');

  const submit = async () => {
    try {
      await api.tachrone.updateWork({ client_id: clientId, description, status, completion: Number(percent) });
      Alert.alert('Succès', 'Mise à jour envoyée');
      setClientId('');
      setDescription('');
      setPercent('');
    } catch (e) {
      console.error('update work', e.message);
      Alert.alert('Erreur', "Impossible d'envoyer la mise à jour");
    }
  };

  return (
    <View style={styles.container}>
      <TextInput placeholder="Client ID" style={styles.input} value={clientId} onChangeText={setClientId} />
      <TextInput placeholder="Description" style={styles.input} value={description} onChangeText={setDescription} />
      <TextInput placeholder="Statut" style={styles.input} value={status} onChangeText={setStatus} />
      <TextInput placeholder="%" style={styles.input} value={percent} onChangeText={setPercent} keyboardType="numeric" />
      <TouchableOpacity style={styles.button} onPress={submit}>
        <Text style={styles.buttonText}>Envoyer</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:{ flex:1, padding:20 },
  input:{ borderWidth:1, borderColor:'#ccc', borderRadius:8, padding:10, marginBottom:10 },
  button:{ backgroundColor:'#8B4513', padding:12, borderRadius:8 },
  buttonText:{ color:'#fff', textAlign:'center' }
});
