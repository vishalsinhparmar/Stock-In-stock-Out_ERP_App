import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, Text, StyleSheet } from 'react-native';
import Toast from 'react-native-toast-message';

// Lazy load navigator to catch import errors
let AppNavigator: React.ComponentType | null = null;
let loadError: string | null = null;

try {
  const nav = require('./src/navigation/AppNavigator');
  AppNavigator = nav.AppNavigator;
} catch (e: any) {
  loadError = e?.message || 'Unknown import error';
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <View style={styles.center}>
      <Text style={styles.errorTitle}>App Load Error</Text>
      <Text style={styles.errorMsg}>{message}</Text>
    </View>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Small delay to let everything initialize
    const t = setTimeout(() => setReady(true), 100);
    return () => clearTimeout(t);
  }, []);

  if (loadError) {
    return (
      <SafeAreaProvider>
        <ErrorScreen message={loadError} />
      </SafeAreaProvider>
    );
  }

  if (!ready || !AppNavigator) {
    return (
      <SafeAreaProvider>
        <View style={styles.center}>
          <Text style={styles.loading}>Loading Stock ERP...</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AppNavigator />
      <Toast position="top" topOffset={50} />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5', padding: 20 },
  loading: { fontSize: 18, color: '#1E40AF', fontWeight: '600' },
  errorTitle: { fontSize: 20, fontWeight: '700', color: '#DC2626', marginBottom: 12 },
  errorMsg: { fontSize: 14, color: '#333', textAlign: 'center', lineHeight: 20 },
});
