import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { stockService } from '../../services/stockService';
import { useAuthStore } from '../../store/authStore';
import { formatCurrency } from '../../utils/currency';
import { formatDate, formatRelativeTime, getTransactionTypeLabel } from '../../utils/helpers';
import { Stock, StockTransaction, RootStackParamList } from '../../types';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';
import Toast from 'react-native-toast-message';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const StockDetailScreen = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProp<RootStackParamList, 'StockDetail'>>();
  const { hasRole } = useAuthStore();
  const [stock, setStock] = useState<Stock | null>(null);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const res = await stockService.getById(route.params.id);
      setStock(res.data.stock);
      setTransactions(res.data.transactions || []);
    } catch { Toast.show({ type: 'error', text1: 'Error', text2: 'Failed to load stock details' }); }
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(useCallback(() => { fetchData(); }, [route.params.id]));

  const handleDelete = () => {
    Alert.alert('Deactivate Stock', 'Are you sure you want to deactivate this stock item?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Deactivate', style: 'destructive', onPress: async () => {
          try {
            await stockService.delete(route.params.id);
            Toast.show({ type: 'success', text1: 'Stock deactivated' });
            navigation.goBack();
          } catch { Toast.show({ type: 'error', text1: 'Failed to deactivate' }); }
        },
      },
    ]);
  };

  if (loading && !stock) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }
  if (!stock) return <View style={styles.center}><Text>Stock not found</Text></View>;

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchData(true)} colors={[colors.primary]} />}>
      <View style={[styles.card, shadows.md]}>
        <View style={styles.headerRow}>
          <View style={styles.codeBox}><Text style={styles.codeText}>{stock.itemCode}</Text></View>
          <View style={[styles.stockBadge, stock.currentStock <= stock.minStockLevel && { backgroundColor: colors.dangerLight }]}>
            <Text style={[styles.stockText, stock.currentStock <= stock.minStockLevel && { color: colors.danger }]}>
              {stock.currentStock} {stock.unit}
            </Text>
          </View>
        </View>
        <Text style={styles.itemName}>{stock.itemName}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>{stock.brand} • {stock.design} • {stock.size}</Text>
        </View>
        {stock.color && <Text style={styles.metaLabel}>Color: {stock.color}</Text>}
        {stock.category && <Text style={styles.metaLabel}>Category: {stock.category}</Text>}
      </View>

      <View style={[styles.card, shadows.md]}>
        <Text style={styles.sectionTitle}>Stock Details</Text>
        {[
          ['Opening Stock', stock.openingStock],
          ['Current Stock', stock.currentStock],
          ['Reserved Stock', stock.reservedStock],
          ['Available Stock', stock.availableStock],
          ['Min Level', stock.minStockLevel],
          ['Max Level', stock.maxStockLevel],
        ].map(([label, val], i) => (
          <View key={i} style={styles.detailRow}>
            <Text style={styles.detailLabel}>{label as string}</Text>
            <Text style={styles.detailValue}>{val as number}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, shadows.md]}>
        <Text style={styles.sectionTitle}>Pricing</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Cost Price</Text>
          <Text style={styles.detailValue}>{formatCurrency(stock.costPrice)}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Selling Price</Text>
          <Text style={[styles.detailValue, { color: colors.primary }]}>{formatCurrency(stock.sellingPrice)}</Text>
        </View>
      </View>

      {hasRole('admin', 'operator') && (
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.primary }]} onPress={() => navigation.navigate('StockForm', { id: stock._id })}>
            <Ionicons name="create-outline" size={18} color={colors.textInverse} />
            <Text style={styles.actionText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.success }]} onPress={() => navigation.navigate('StockIn', { id: stock._id })}>
            <Ionicons name="add-circle-outline" size={18} color={colors.textInverse} />
            <Text style={styles.actionText}>Stock In</Text>
          </TouchableOpacity>
          {hasRole('admin') && (
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.danger }]} onPress={handleDelete}>
              <Ionicons name="trash-outline" size={18} color={colors.textInverse} />
              <Text style={styles.actionText}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <View style={[styles.card, shadows.md]}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {transactions.length === 0 ? (
          <Text style={styles.emptyText}>No transactions yet</Text>
        ) : (
          transactions.slice(0, 10).map((t, i) => (
            <View key={i} style={styles.txnRow}>
              <View style={[styles.txnIcon, { backgroundColor: t.quantity > 0 ? colors.successLight : colors.dangerLight }]}>
                <Ionicons name={t.quantity > 0 ? 'arrow-down' : 'arrow-up'} size={14} color={t.quantity > 0 ? colors.success : colors.danger} />
              </View>
              <View style={styles.txnInfo}>
                <Text style={styles.txnType}>{getTransactionTypeLabel(t.transactionType)}</Text>
                <Text style={styles.txnMeta}>{t.transactionNumber} • {formatRelativeTime(t.createdAt)}</Text>
                {t.partyName && <Text style={styles.txnMeta}>Party: {t.partyName}</Text>}
              </View>
              <View style={styles.txnQty}>
                <Text style={[styles.txnQtyText, { color: t.quantity > 0 ? colors.success : colors.danger }]}>
                  {t.quantity > 0 ? '+' : ''}{t.quantity}
                </Text>
                <Text style={styles.txnStock}>{t.previousStock} → {t.newStock}</Text>
              </View>
            </View>
          ))
        )}
      </View>
      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.xl, marginHorizontal: spacing.lg, marginTop: spacing.lg },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  codeBox: { backgroundColor: colors.primary + '10', paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.sm },
  codeText: { fontSize: fontSize.sm, fontWeight: '700', color: colors.primary },
  stockBadge: { backgroundColor: colors.successLight, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.full },
  stockText: { fontSize: fontSize.md, fontWeight: '700', color: colors.success },
  itemName: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  metaRow: { marginTop: spacing.xs },
  metaLabel: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, marginBottom: spacing.lg },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  detailLabel: { fontSize: fontSize.md, color: colors.textSecondary },
  detailValue: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  actions: { flexDirection: 'row', paddingHorizontal: spacing.lg, marginTop: spacing.lg, gap: spacing.sm },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md, borderRadius: borderRadius.md, gap: spacing.xs },
  actionText: { color: colors.textInverse, fontWeight: '600', fontSize: fontSize.sm },
  emptyText: { fontSize: fontSize.md, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
  txnRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  txnIcon: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  txnInfo: { flex: 1 },
  txnType: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  txnMeta: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 1 },
  txnQty: { alignItems: 'flex-end' },
  txnQtyText: { fontSize: fontSize.md, fontWeight: '700' },
  txnStock: { fontSize: fontSize.xs, color: colors.textMuted },
});
