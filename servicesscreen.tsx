import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';

export default function ServicesScreen() {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', hours: '', rate: '' });
  const items = useQuery(api.services.list, { search });
  const create = useMutation(api.services.create);

  const canCreate = useMemo(() => form.name.trim().length > 0, [form.name]);

  const onCreate = useCallback(async () => {
    if (!canCreate) return;
    await create({
      name: form.name.trim(),
      description: '',
      laborHours: Number(form.hours || '0'),
      rate: Number(form.rate || '0'),
    });
    setForm({ name: '', hours: '', rate: '' });
  }, [canCreate, create, form]);

  return (
    <View style={styles.container}>
      <Header title="Services" onBack={() => navigation.navigate('Home' as never)} />
      <TextInput placeholder="Search services" value={search} onChangeText={setSearch} style={styles.input} />
      <View style={styles.formRow}>
        <TextInput placeholder="Name" value={form.name} onChangeText={(t) => setForm((f) => ({ ...f, name: t }))} style={styles.input} />
        <TextInput placeholder="Hours" keyboardType="numeric" value={form.hours} onChangeText={(t) => setForm((f) => ({ ...f, hours: t }))} style={styles.input} />
        <TextInput placeholder="Rate" keyboardType="numeric" value={form.rate} onChangeText={(t) => setForm((f) => ({ ...f, rate: t }))} style={styles.input} />
        <TouchableOpacity style={[styles.button, !canCreate && styles.buttonDisabled]} onPress={onCreate} disabled={!canCreate}>
          <Text style={styles.buttonText}>Add Service</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={items || []}
        keyExtractor={(item) => String(item._id)}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowTitle}>{item.name}</Text>
            <Text style={styles.rowSub}>{item.laborHours}h @ ${item.rate.toFixed(2)}/h</Text>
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
  formRow: { gap: 8, marginBottom: 12 },
  button: { alignSelf: 'flex-start', backgroundColor: '#0ea5e9', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8 },
  buttonDisabled: { backgroundColor: '#94a3b8' },
  buttonText: { color: 'white', fontWeight: '700' },
  row: { backgroundColor: 'white', padding: 12, borderRadius: 8, marginBottom: 8 },
  rowTitle: { fontWeight: '600', fontSize: 16 },
  rowSub: { color: '#64748b', marginTop: 4 },
});