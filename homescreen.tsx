import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function HomeScreen() {
  const navigation = useNavigation<any>();

  const go = useCallback((name: string) => {
    // Explicit navigation; avoids goBack issues on web
    navigation.navigate(name as never);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Garage CRM</Text>
      <ScrollView contentContainerStyle={styles.grid}>
        <DashButton label="Work Orders" onPress={() => go('WorkOrders')} />
        <DashButton label="Customers" onPress={() => go('Customers')} />
        <DashButton label="Vehicles" onPress={() => go('Vehicles')} />
        <DashButton label="Parts" onPress={() => go('Parts')} />
        <DashButton label="Services" onPress={() => go('Services')} />
      </ScrollView>
    </View>
  );
}

function DashButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Text style={styles.title}>{label}</Text>
      <Text style={styles.subtitle}>Manage {label.toLowerCase()}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  header: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
  },
  grid: {
    paddingBottom: 32,
    gap: 12,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
  },
});