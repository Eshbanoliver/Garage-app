import React, { useMemo, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';

export default function CustomersScreen() {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const customers = useQuery(api.customers.list, { search });
  const create = useMutation(api.customers.create);

  const canCreate = useMemo(() => form.name.trim().length > 1, [form.name]);

  const onCreate = useCallback(async () => {
    if (!canCreate) return;
    await create({ name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), address: '', notes: '' });
    setForm({ name: '', phone: '', email: '' });
  }, [canCreate, create, form]);

  return (
    <View style={styles.container}>
      <Header title="Customers" onBack={() => navigation.navigate('Home' as never)} />
      <View style={styles.searchRow}>
        <TextInput placeholder="Search customers" value={search} onChangeText={setSearch} style={styles.input} />
      </View>
      <View style={styles.formRow}>
        <TextInput placeholder="Name" value={form.name} onChangeText={(t) => setForm((f) => ({ ...f, name: t }))} style={styles.input} />
        <TextInput placeholder="Phone" value={form.phone} onChangeText={(t) => setForm((f) => ({ ...f, phone: t }))} style={styles.input} />
        <TextInput placeholder="Email" value={form.email} onChangeText={(t) => setForm((f) => ({ ...f, email: t }))} style={styles.input} />
        <TouchableOpacity style={[styles.button, !canCreate && styles.buttonDisabled]} onPress={onCreate} disabled={!canCreate}>
          <Text style={styles.buttonText}>Add</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={customers || []}
        keyExtractor={(item) => String(item._id)}
        contentContainerStyle={{ paddingBottom: 32 }}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowTitle}>{item.name}</Text>
            <Text style={styles.rowSub}>{item.phone}  {item.email}</Text>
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
  searchRow: { marginBottom: 8 },
  formRow: { gap: 8, marginBottom: 12 },
  input: { backgroundColor: 'white', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  button: { alignSelf: 'flex-start', backgroundColor: '#0ea5e9', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8 },
  buttonDisabled: { backgroundColor: '#94a3b8' },
  buttonText: { color: 'white', fontWeight: '700' },
  row: { backgroundColor: 'white', padding: 12, borderRadius: 8, marginBottom: 8 },
  rowTitle: { fontWeight: '600', fontSize: 16 },
  rowSub: { color: '#64748b', marginTop: 4 },
});