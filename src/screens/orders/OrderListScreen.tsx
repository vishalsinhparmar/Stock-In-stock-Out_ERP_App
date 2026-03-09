import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, RefreshControl, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { orderService } from '../../services/orderService';
import { useAuthStore } from '../../store/authStore';
import { formatCurrency } from '../../utils/currency';
import { formatDate } from '../../utils/helpers';
import { Order, RootStackParamList } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const OrderListScreen = () => {
  const navigation = useNavigation<Nav>();
  const { hasRole } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchOrders = async (p = 1, isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else if (p === 1) setLoading(true);
    try {
      const res = await orderService.getAll({
        page: p, limit: 20,
        partyName: search.trim() || undefined,
        status: statusFilter || undefined,
      });
      const items = res.data || [];
      if (p === 1) setOrders(items);
      else setOrders(prev => [...prev, ...items]);
      setHasMore(items.length === 20);
      setPage(p);
    } catch { /* silent */ }
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(useCallback(() => { fetchOrders(1); }, [statusFilter]));

  const statuses = ['', 'pending', 'completed', 'cancelled'];

  const renderItem = ({ item }: { item: Order }) => (
    <TouchableOpacity style={[styles.card, shadows.sm]} onPress={() => navigation.navigate('OrderDetail', { id: item._id })} activeOpacity={0.7}>
      <View style={styles.cardHeader}>
        <Text style={styles.orderNum}>{item.orderNumber}</Text>
        <StatusBadge status={item.status} size="sm" />
      </View>
      <Text style={styles.partyName}>{item.partyName}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.footerText}>{item.totalQuantity} items</Text>
        <Text style={styles.footerDot}>•</Text>
        <Text style={[styles.footerText, { color: colors.primary, fontWeight: '600' }]}>{formatCurrency(item.totalAmount)}</Text>
        <Text style={styles.footerDot}>•</Text>
        <Text style={styles.footerText}>{formatDate(item.orderDate)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <View style={styles.searchInput}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput style={styles.searchText} placeholder="Search by party..." placeholderTextColor={colors.textMuted} value={search} onChangeText={setSearch} onSubmitEditing={() => fetchOrders(1)} returnKeyType="search" />
        </View>
        {hasRole('admin', 'operator') && (
          <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('OrderForm', {})}>
            <Ionicons name="add" size={24} color={colors.textInverse} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filterRow}>
        {statuses.map(s => (
          <TouchableOpacity key={s} style={[styles.filterBtn, statusFilter === s && styles.filterBtnActive]} onPress={() => setStatusFilter(s)}>
            <Text style={[styles.filterText, statusFilter === s && styles.filterTextActive]}>{s || 'All'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading && orders.length === 0 ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : orders.length === 0 ? (
        <EmptyState icon="receipt-outline" title="No Orders" message="No orders found" />
      ) : (
        <FlatList
          data={orders}
          renderItem={renderItem}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchOrders(1, true)} colors={[colors.primary]} />}
          onEndReached={() => { if (hasMore && !loading) fetchOrders(page + 1); }}
          onEndReachedThreshold={0.3}
          ListFooterComponent={hasMore ? <ActivityIndicator style={{ padding: spacing.lg }} color={colors.primary} /> : null}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchBar: { flexDirection: 'row', padding: spacing.lg, paddingBottom: 0, gap: spacing.sm },
  searchInput: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border },
  searchText: { flex: 1, paddingVertical: spacing.md, marginLeft: spacing.sm, fontSize: fontSize.md, color: colors.text },
  addBtn: { width: 46, height: 46, borderRadius: borderRadius.md, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  filterRow: { flexDirection: 'row', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.sm },
  filterBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.full, borderWidth: 1, borderColor: colors.border },
  filterBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { fontSize: fontSize.sm, color: colors.textSecondary, textTransform: 'capitalize' },
  filterTextActive: { color: colors.textInverse },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: spacing.lg, marginBottom: spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  orderNum: { fontSize: fontSize.sm, fontWeight: '700', color: colors.primary },
  partyName: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  cardFooter: { flexDirection: 'row', alignItems: 'center' },
  footerText: { fontSize: fontSize.sm, color: colors.textSecondary },
  footerDot: { marginHorizontal: spacing.xs, color: colors.textMuted },
});
