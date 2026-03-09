import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuthStore } from '../../store/authStore';
import { RootStackParamList } from '../../types';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const MoreScreen = () => {
  const navigation = useNavigation<Nav>();
  const { user, logout, hasRole } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const menuItems = [
    ...(hasRole('admin') ? [
      { icon: 'people-outline' as const, label: 'User Management', onPress: () => navigation.navigate('MainTabs'), screen: 'users' },
      { icon: 'document-text-outline' as const, label: 'Audit Logs', onPress: () => navigation.navigate('AuditLogs') },
    ] : []),
    { icon: 'cube-outline' as const, label: 'Stock Transactions', onPress: () => navigation.navigate('StockTransactions', {}) },
    { icon: 'add-circle-outline' as const, label: 'Stock IN', onPress: () => navigation.navigate('StockIn', {}) },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.profileCard, shadows.md]}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user?.fullName || user?.username || 'U').charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.fullName || user?.username}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
        </View>
      </View>

      {hasRole('admin') && (
        <View style={[styles.card, shadows.md]}>
          <Text style={styles.sectionTitle}>Admin</Text>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('AuditLogs')}>
            <Ionicons name="document-text-outline" size={22} color={colors.primary} />
            <Text style={styles.menuLabel}>Audit Logs</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      )}

      <View style={[styles.card, shadows.md]}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        {hasRole('admin', 'operator') && (
          <>
            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('StockIn', {})}>
              <Ionicons name="add-circle-outline" size={22} color={colors.success} />
              <Text style={styles.menuLabel}>Stock IN</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('StockForm', {})}>
              <Ionicons name="cube-outline" size={22} color={colors.primary} />
              <Text style={styles.menuLabel}>New Stock Item</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('OrderForm', {})}>
              <Ionicons name="cart-outline" size={22} color={colors.secondary} />
              <Text style={styles.menuLabel}>New Order</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </>
        )}
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('StockTransactions', {})}>
          <Ionicons name="swap-horizontal-outline" size={22} color={colors.info} />
          <Text style={styles.menuLabel}>All Transactions</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[styles.logoutBtn, shadows.sm]} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={22} color={colors.danger} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Stock ERP Mobile v1.0.0</Text>
      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  profileCard: { backgroundColor: colors.primary, borderRadius: borderRadius.lg, padding: spacing.xxl, marginHorizontal: spacing.lg, marginTop: spacing.lg, alignItems: 'center' },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: spacing.md },
  avatarText: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.textInverse },
  name: { fontSize: fontSize.xl, fontWeight: '700', color: colors.textInverse },
  email: { fontSize: fontSize.sm, color: 'rgba(255,255,255,0.7)', marginTop: spacing.xs },
  roleBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.full, marginTop: spacing.md },
  roleText: { fontSize: fontSize.xs, fontWeight: '700', color: colors.textInverse },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, marginHorizontal: spacing.lg, marginTop: spacing.lg },
  sectionTitle: { fontSize: fontSize.sm, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', marginBottom: spacing.md, letterSpacing: 1 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  menuLabel: { flex: 1, fontSize: fontSize.md, color: colors.text, marginLeft: spacing.md },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, marginHorizontal: spacing.lg, marginTop: spacing.xl, borderWidth: 1, borderColor: colors.danger + '30' },
  logoutText: { fontSize: fontSize.md, fontWeight: '600', color: colors.danger },
  version: { textAlign: 'center', fontSize: fontSize.xs, color: colors.textMuted, marginTop: spacing.xl },
});
