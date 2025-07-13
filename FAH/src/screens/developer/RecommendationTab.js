import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, StyleSheet, ScrollView } from 'react-native';
import api from '../../services/api';

export default function RecommendationTab() {
  const [visible, setVisible] = useState(false);
  const [projectType, setProjectType] = useState('construction');
  const [budget, setBudget] = useState('');
  const [result, setResult] = useState(null);

  const submit = async () => {
    try {
      const data = await api.recommendation.submit({ project_type: projectType, budget: parseFloat(budget) });
      setResult(data);
    } catch (e) {
      console.error('recommendation error', e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.mainButton} onPress={() => setVisible(true)}>
        <Text style={styles.mainButtonText}>Demander une recommandation</Text>
      </TouchableOpacity>
      <Modal visible={visible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.label}>Projet</Text>
          <View style={styles.row}>
            <TouchableOpacity style={[styles.option, projectType==='construction' && styles.selected]} onPress={()=>setProjectType('construction')}>
              <Text>Construction</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.option, projectType==='renovation' && styles.selected]} onPress={()=>setProjectType('renovation')}>
              <Text>Rénovation</Text>
            </TouchableOpacity>
          </View>
          <TextInput placeholder="Budget" value={budget} onChangeText={setBudget} keyboardType="numeric" style={styles.input} />
          <TouchableOpacity style={styles.submit} onPress={submit}>
            <Text style={styles.submitText}>Valider</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={()=>setVisible(false)} style={styles.close}>
            <Text>Fermer</Text>
          </TouchableOpacity>
        </View>
      </Modal>
      {result && (
        <View style={styles.results}>
          <Text style={styles.section}>Produits</Text>
          {result.recommended_products?.map(p => (
            <Text key={p.id} style={styles.item}>{p.name}</Text>
          ))}
          <Text style={styles.section}>Tachrone</Text>
          {result.tachrone_company && (
            <Text style={styles.item}>{result.tachrone_company.name}</Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding:20 },
  mainButton:{ backgroundColor:'#8B4513', padding:15, borderRadius:10 },
  mainButtonText:{ color:'#fff', textAlign:'center' },
  modalContainer:{ backgroundColor:'#fff', margin:20, padding:20, borderRadius:10, elevation:5 },
  row:{ flexDirection:'row', justifyContent:'space-around', marginBottom:15 },
  option:{ padding:10, borderWidth:1, borderColor:'#8B4513', borderRadius:8, flex:1, marginHorizontal:5 },
  selected:{ backgroundColor:'#D3B8AE' },
  input:{ borderWidth:1, borderColor:'#ccc', borderRadius:8, padding:10, marginBottom:15 },
  submit:{ backgroundColor:'#8B4513', padding:12, borderRadius:8, marginBottom:10 },
  submitText:{ color:'#fff', textAlign:'center' },
  close:{ alignItems:'center', padding:8 },
  results:{ marginTop:20 },
  section:{ fontWeight:'bold', marginTop:10 },
  item:{ marginLeft:10, marginTop:4 }
});
