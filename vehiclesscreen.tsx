import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from 'convex/react';
import { api } from '../convex/_generated/api';

export default function VehiclesScreen() {
  const navigation = useNavigation<any>();
  const [term, setTerm] = useState('');
  const items = useQuery(api.vehicles.search, { term });

  return (
    <View style={styles.container}>
      <Header title="Vehicles" onBack={() => navigation.navigate('Home' as never)} />
      <TextInput placeholder="Search VIN/plate/make/model" value={term} onChangeText={setTerm} style={styles.input} />
      <FlatList
        data={items || []}
        keyExtractor={(item) => String(item._id)}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowTitle}>{item.vin} • {item.plate}</Text>
            <Text style={styles.rowSub}>{item.make} {item.model} — {item.year}</Text>
          </View>
        )}
      />
    </View>
  );
}

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backBtn}><Text style={styles.backText}>Home</Text></TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={{ width: 48 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  backBtn: { paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#e2e8f0', borderRadius: 8 },
  backText: { fontWeight: '600' },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  input: { backgroundColor: 'white', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 8 },
  row: { backgroundColor: 'white', padding: 12, borderRadius: 8, marginBottom: 8 },
  rowTitle: { fontWeight: '600', fontSize: 16 },
  rowSub: { color: '#64748b', marginTop: 4 },
});