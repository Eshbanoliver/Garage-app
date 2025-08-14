import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';

export default function PartsScreen() {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ sku: '', name: '', price: '', quantity: '', location: '' });
  const items = useQuery(api.parts.list, { search });
  const create = useMutation(api.parts.create);

  const canCreate = useMemo(() => form.name.trim().length > 0 && form.sku.trim().length > 0, [form]);

  const onCreate = useCallback(async () => {
    if (!canCreate) return;
    await create({
      sku: form.sku.trim(),
      name: form.name.trim(),
      price: Number(form.price || '0'),
      cost: 0,
      quantity: Number(form.quantity || '0'),
      location: form.location.trim(),
    });
    setForm({ sku: '', name: '', price: '', quantity: '', location: '' });
  }, [canCreate, create, form]);

  return (
    <View style={styles.container}>
      <Header title="Parts" onBack={() => navigation.navigate('Home' as never)} />
      <TextInput placeholder="Search parts" value={search} onChangeText={setSearch} style={styles.input} />
      <View style={styles.formRow}>
        <TextInput placeholder="SKU" value={form.sku} onChangeText={(t) => setForm((f) => ({ ...f, sku: t }))} style={styles.input} />
        <TextInput placeholder="Name" value={form.name} onChangeText={(t) => setForm((f) => ({ ...f, name: t }))} style={styles.input} />
        <TextInput placeholder="Price" keyboardType="numeric" value={form.price} onChangeText={(t) => setForm((f) => ({ ...f, price: t }))} style={styles.input} />
        <TextInput placeholder="Qty" keyboardType="numeric" value={form.quantity} onChangeText={(t) => setForm((f) => ({ ...f, quantity: t }))} style={styles.input} />
        <TextInput placeholder="Location" value={form.location} onChangeText={(t) => setForm((f) => ({ ...f, location: t }))} style={styles.input} />
        <TouchableOpacity style={[styles.button, !canCreate && styles.buttonDisabled]} onPress={onCreate} disabled={!canCreate}>
          <Text style={styles.buttonText}>Add Part</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={items || []}
        keyExtractor={(item) => String(item._id)}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowTitle}>{item.name} · {item.sku}</Text>
            <Text style={styles.rowSub}>${item.price.toFixed(2)} • Qty: {item.quantity} • {item.location}</Text>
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