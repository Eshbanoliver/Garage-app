import React, { useMemo, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';
import type { Id } from '../convex/_generated/dataModel';

const statuses = ["open", "in_progress", "completed", "closed"] as const;

type Status = typeof statuses[number];

export default function WorkOrdersScreen() {
  const navigation = useNavigation<any>();
  const [status, setStatus] = useState<Status>('open');
  const [form, setForm] = useState({ title: '', due: '' as string, customerId: '' as string, vehicleId: '' as string });
  const items = useQuery(api.workOrders.listByStatus, { status });
  const create = useMutation(api.workOrders.create);

  const canCreate = useMemo(() => form.title.trim().length > 0 && form.customerId && form.vehicleId, [form]);

  const onCreate = useCallback(async () => {
    if (!canCreate) return;
    await create({
      title: form.title.trim(),
      customerId: form.customerId as Id<'customers'>,
      vehicleId: form.vehicleId as Id<'vehicles'>,
      status: 'open',
      dueDate: Number(form.due || '0'),
      totalParts: 0,
      totalLabor: 0,
      grandTotal: 0,
    });
    setForm({ title: '', due: '', customerId: '', vehicleId: '' });
    setStatus('open');
  }, [canCreate, create, form]);

  return (
    <View style={styles.container}>
      <Header title="Work Orders" onBack={() => navigation.navigate('Home' as never)} />
      <View style={styles.tabRow}>
        {statuses.map((s) => (
          <TouchableOpacity key={s} onPress={() => setStatus(s)} style={[styles.tab, status === s && styles.tabActive]}>
            <Text style={[styles.tabText, status === s && styles.tabTextActive]}>{s.replace('_', ' ')}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.form}>
        <Text style={styles.sectionTitle}>New Work Order</Text>
        <TextInput placeholder="Title" value={form.title} onChangeText={(t) => setForm((f) => ({ ...f, title: t }))} style={styles.input} />
        <TextInput placeholder="Due (epoch ms)" keyboardType="numeric" value={form.due} onChangeText={(t) => setForm((f) => ({ ...f, due: t }))} style={styles.input} />
        <TextInput placeholder="Customer ID" value={form.customerId} onChangeText={(t) => setForm((f) => ({ ...f, customerId: t }))} style={styles.input} />
        <TextInput placeholder="Vehicle ID" value={form.vehicleId} onChangeText={(t) => setForm((f) => ({ ...f, vehicleId: t }))} style={styles.input} />
        <TouchableOpacity style={[styles.button, !canCreate && styles.buttonDisabled]} disabled={!canCreate} onPress={onCreate}>
          <Text style={styles.buttonText}>Create</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items || []}
        keyExtractor={(item) => String(item._id)}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowTitle}>{item.title}</Text>
            <Text style={styles.rowSub}>{item.status} • Due: {new Date(item.dueDate).toLocaleDateString()} • Total: ${item.grandTotal.toFixed(2)}</Text>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 32 }}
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
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  tab: { paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#e2e8f0', borderRadius: 8 },
  tabActive: { backgroundColor: '#0ea5e9' },
  tabText: { fontWeight: '600', color: '#334155' },
  tabTextActive: { color: 'white' },
  form: { backgroundColor: 'white', padding: 12, borderRadius: 8, marginBottom: 12 },
  sectionTitle: { fontWeight: '700', marginBottom: 8 },
  input: { backgroundColor: 'white', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 8 },
  button: { alignSelf: 'flex-start', backgroundColor: '#0ea5e9', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8 },
  buttonDisabled: { backgroundColor: '#94a3b8' },
  buttonText: { color: 'white', fontWeight: '700' },
  row: { backgroundColor: 'white', padding: 12, borderRadius: 8, marginBottom: 8 },
  rowTitle: { fontWeight: '600', fontSize: 16 },
  rowSub: { color: '#64748b', marginTop: 4 },
});