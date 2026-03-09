import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { reportService } from '../../services/reportService';
import { useAuthStore } from '../../store/authStore';
import { formatCurrency } from '../../utils/currency';
import { DashboardStats, RootStackParamList } from '../../types';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const DashboardScreen = () => {
  const navigation = useNavigation<Nav>();
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const res = await reportService.getDashboard();
      setStats(res.data);
    } catch { /* silent */ }
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(useCallback(() => { fetchStats(); }, []));

  const onRefresh = () => fetchStats(true);

  const cards = [
    { label: 'Total Stock Items', value: stats?.totalStockItems ?? 0, icon: 'cube-outline' as const, color: colors.primary, onPress: () => navigation.navigate('MainTabs') },
    { label: 'Low Stock Alerts', value: stats?.lowStockItems ?? 0, icon: 'warning-outline' as const, color: colors.danger, onPress: () => navigation.navigate('MainTabs') },
    { label: 'Pending Orders', value: stats?.pendingOrders ?? 0, icon: 'time-outline' as const, color: colors.warning, onPress: () => navigation.navigate('MainTabs') },
    { label: 'Completed Orders', value: stats?.completedOrders ?? 0, icon: 'checkmark-circle-outline' as const, color: colors.success, onPress: () => navigation.navigate('MainTabs') },
  ];

  if (loading && !stats) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}>
      <View style={styles.welcomeBar}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.fullName || user?.username}</Text>
        </View>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.grid}>
        {cards.map((c, i) => (
          <TouchableOpacity key={i} style={[styles.card, shadows.md]} onPress={c.onPress} activeOpacity={0.7}>
            <View style={[styles.cardIcon, { backgroundColor: c.color + '15' }]}>
              <Ionicons name={c.icon} size={24} color={c.color} />
            </View>
            <Text style={styles.cardValue}>{c.value}</Text>
            <Text style={styles.cardLabel}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {stats && (
        <View style={[styles.summaryCard, shadows.md]}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Orders</Text>
            <Text style={styles.summaryValue}>{stats.totalOrders}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Order Amount</Text>
            <Text style={[styles.summaryValue, { color: colors.primary }]}>{formatCurrency(stats.totalOrderAmount)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Current Stock</Text>
            <Text style={styles.summaryValue}>{stats.totalCurrentStock}</Text>
          </View>
        </View>
      )}

      {stats?.topBrands && stats.topBrands.length > 0 && (
        <View style={[styles.summaryCard, shadows.md]}>
          <Text style={styles.sectionTitle}>Top Brands</Text>
          {stats.topBrands.slice(0, 5).map((b, i) => (
            <View key={i} style={styles.brandRow}>
              <View style={styles.brandRank}><Text style={styles.brandRankText}>{i + 1}</Text></View>
              <Text style={styles.brandName}>{b._id}</Text>
              <Text style={styles.brandStock}>{b.totalStock} pcs</Text>
            </View>
          ))}
        </View>
      )}

      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  welcomeBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.xl, paddingTop: spacing.lg },
  greeting: { fontSize: fontSize.md, color: colors.textSecondary },
  userName: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.text },
  roleBadge: { backgroundColor: colors.primary + '15', paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.full },
  roleText: { fontSize: fontSize.xs, fontWeight: '700', color: colors.primary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.lg, gap: spacing.md },
  card: {
    width: '47%', backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg,
  },
  cardIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.md },
  cardValue: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.text },
  cardLabel: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing.xs },
  summaryCard: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.xl, marginHorizontal: spacing.lg, marginTop: spacing.xl },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, marginBottom: spacing.lg },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  summaryLabel: { fontSize: fontSize.md, color: colors.textSecondary },
  summaryValue: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  brandRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  brandRank: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.primary + '15', justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  brandRankText: { fontSize: fontSize.xs, fontWeight: '700', color: colors.primary },
  brandName: { flex: 1, fontSize: fontSize.md, color: colors.text },
  brandStock: { fontSize: fontSize.md, fontWeight: '600', color: colors.textSecondary },
});
