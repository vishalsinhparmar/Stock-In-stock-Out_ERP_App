import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { stockService } from '../../services/stockService';
import { formatCurrency } from '../../utils/currency';
import { formatRelativeTime, getTransactionTypeLabel } from '../../utils/helpers';
import { StockTransaction } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

export const StockTransactionsScreen = () => {
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchTxns = async (p = 1, isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else if (p === 1) setLoading(true);
    try {
      const res = await stockService.getTransactions({ page: p, limit: 30 });
      const items = res.data || [];
      if (p === 1) setTransactions(items);
      else setTransactions(prev => [...prev, ...items]);
      setHasMore(items.length === 30);
      setPage(p);
    } catch { /* silent */ }
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(useCallback(() => { fetchTxns(1); }, []));

  const renderItem = ({ item }: { item: StockTransaction }) => (
    <View style={[styles.card, shadows.sm]}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: item.quantity > 0 ? colors.successLight : colors.dangerLight }]}>
          <Ionicons name={item.quantity > 0 ? 'arrow-down' : 'arrow-up'} size={16} color={item.quantity > 0 ? colors.success : colors.danger} />
        </View>
        <View style={styles.info}>
          <Text style={styles.type}>{getTransactionTypeLabel(item.transactionType)}</Text>
          <Text style={styles.txnNum}>{item.transactionNumber}</Text>
          {item.partyName && <Text style={styles.meta}>Party: {item.partyName}</Text>}
          <Text style={styles.meta}>{formatRelativeTime(item.createdAt)}</Text>
        </View>
        <View style={styles.qtyCol}>
          <Text style={[styles.qty, { color: item.quantity > 0 ? colors.success : colors.danger }]}>
            {item.quantity > 0 ? '+' : ''}{item.quantity}
          </Text>
          {item.unitPrice > 0 && <Text style={styles.price}>{formatCurrency(item.unitPrice)}</Text>}
          <Text style={styles.stockChange}>{item.previousStock} → {item.newStock}</Text>
        </View>
      </View>
    </View>
  );

  if (loading && transactions.length === 0) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  return (
    <View style={styles.container}>
      {transactions.length === 0 ? (
        <EmptyState icon="swap-horizontal-outline" title="No Transactions" message="No stock transactions found" />
      ) : (
        <FlatList
          data={transactions}
          renderItem={renderItem}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchTxns(1, true)} colors={[colors.primary]} />}
          onEndReached={() => { if (hasMore && !loading) fetchTxns(page + 1); }}
          onEndReachedThreshold={0.3}
          ListFooterComponent={hasMore ? <ActivityIndicator style={{ padding: spacing.lg }} color={colors.primary} /> : null}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  list: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: spacing.lg, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  info: { flex: 1 },
  type: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  txnNum: { fontSize: fontSize.xs, color: colors.primary, marginTop: 1 },
  meta: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 1 },
  qtyCol: { alignItems: 'flex-end' },
  qty: { fontSize: fontSize.lg, fontWeight: '700' },
  price: { fontSize: fontSize.xs, color: colors.textSecondary },
  stockChange: { fontSize: fontSize.xs, color: colors.textMuted },
});
