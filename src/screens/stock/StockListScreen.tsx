import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, RefreshControl, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { stockService } from '../../services/stockService';
import { useAuthStore } from '../../store/authStore';
import { Stock, RootStackParamList } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const StockListScreen = () => {
  const navigation = useNavigation<Nav>();
  const { hasRole } = useAuthStore();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchStocks = async (p = 1, isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else if (p === 1) setLoading(true);
    try {
      const res = await stockService.getAll({ page: p, limit: 20, search: search.trim() || undefined });
      const items = res.data || [];
      if (p === 1) setStocks(items);
      else setStocks(prev => [...prev, ...items]);
      setHasMore(items.length === 20);
      setPage(p);
    } catch { /* silent */ }
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(useCallback(() => { fetchStocks(1); }, []));

  const onRefresh = () => fetchStocks(1, true);
  const onEndReached = () => { if (hasMore && !loading) fetchStocks(page + 1); };
  const onSearch = () => fetchStocks(1);

  const renderItem = ({ item }: { item: Stock }) => (
    <TouchableOpacity
      style={[styles.card, shadows.sm]}
      onPress={() => navigation.navigate('StockDetail', { id: item._id })}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={styles.codeBox}>
          <Text style={styles.codeText}>{item.itemCode}</Text>
        </View>
        <View style={[styles.stockBadge, item.currentStock <= item.minStockLevel && styles.lowStockBadge]}>
          <Text style={[styles.stockBadgeText, item.currentStock <= item.minStockLevel && styles.lowStockText]}>
            {item.currentStock} {item.unit}
          </Text>
        </View>
      </View>
      <Text style={styles.itemName} numberOfLines={1}>{item.itemName}</Text>
      <View style={styles.cardMeta}>
        <Text style={styles.metaText}>{item.brand}</Text>
        <Text style={styles.metaDot}>•</Text>
        <Text style={styles.metaText}>{item.design}</Text>
        <Text style={styles.metaDot}>•</Text>
        <Text style={styles.metaText}>{item.size}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <View style={styles.searchInput}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchText}
            placeholder="Search stock..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={onSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => { setSearch(''); fetchStocks(1); }}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: colors.secondary }]}
          onPress={() => navigation.navigate('Scanner')}
        >
          <Ionicons name="barcode-outline" size={22} color={colors.textInverse} />
        </TouchableOpacity>
        {hasRole('admin', 'operator') && (
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('StockForm', {})}>
            <Ionicons name="add" size={24} color={colors.textInverse} />
          </TouchableOpacity>
        )}
      </View>

      {loading && stocks.length === 0 ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : stocks.length === 0 ? (
        <EmptyState icon="cube-outline" title="No Stock Items" message="No stock items found" />
      ) : (
        <FlatList
          data={stocks}
          renderItem={renderItem}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
          onEndReached={onEndReached}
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
  searchBar: { flexDirection: 'row', padding: spacing.lg, gap: spacing.sm },
  searchInput: {
    flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: borderRadius.md, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  searchText: { flex: 1, paddingVertical: spacing.md, marginLeft: spacing.sm, fontSize: fontSize.md, color: colors.text },
  iconBtn: { width: 46, height: 46, borderRadius: borderRadius.md, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: spacing.lg, marginBottom: spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  codeBox: { backgroundColor: colors.primary + '10', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: borderRadius.sm },
  codeText: { fontSize: fontSize.xs, fontWeight: '700', color: colors.primary },
  stockBadge: { backgroundColor: colors.successLight, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: borderRadius.full },
  lowStockBadge: { backgroundColor: colors.dangerLight },
  stockBadgeText: { fontSize: fontSize.sm, fontWeight: '600', color: colors.success },
  lowStockText: { color: colors.danger },
  itemName: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, marginBottom: spacing.xs },
  cardMeta: { flexDirection: 'row', alignItems: 'center' },
  metaText: { fontSize: fontSize.sm, color: colors.textSecondary },
  metaDot: { marginHorizontal: spacing.xs, color: colors.textMuted },
});
