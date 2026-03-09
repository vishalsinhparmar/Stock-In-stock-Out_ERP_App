import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import { orderService } from '../../services/orderService';
import { useAuthStore } from '../../store/authStore';
import { formatCurrency } from '../../utils/currency';
import { formatDate } from '../../utils/helpers';
import { Order, RootStackParamList } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const OrderDetailScreen = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProp<RootStackParamList, 'OrderDetail'>>();
  const { hasRole } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState('');

  const fetchOrder = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const res = await orderService.getById(route.params.id);
      setOrder(res.data);
    } catch { Toast.show({ type: 'error', text1: 'Failed to load order' }); }
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(useCallback(() => { fetchOrder(); }, [route.params.id]));

  const handleComplete = () => {
    Alert.alert('Complete Order', 'This will deduct stock. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Complete', onPress: async () => {
        setActionLoading('complete');
        try {
          await orderService.complete(route.params.id);
          Toast.show({ type: 'success', text1: 'Order completed' });
          fetchOrder();
        } catch (e: any) { Toast.show({ type: 'error', text1: e?.response?.data?.message || 'Failed' }); }
        setActionLoading('');
      }},
    ]);
  };

  const handleCancel = () => {
    Alert.alert('Cancel Order', 'This will unreserve stock. Continue?', [
      { text: 'No', style: 'cancel' },
      { text: 'Cancel Order', style: 'destructive', onPress: async () => {
        setActionLoading('cancel');
        try {
          await orderService.cancel(route.params.id);
          Toast.show({ type: 'success', text1: 'Order cancelled' });
          fetchOrder();
        } catch (e: any) { Toast.show({ type: 'error', text1: e?.response?.data?.message || 'Failed' }); }
        setActionLoading('');
      }},
    ]);
  };

  const handleDelete = () => {
    Alert.alert('Delete Order', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await orderService.delete(route.params.id);
          Toast.show({ type: 'success', text1: 'Order deleted' });
          navigation.goBack();
        } catch { Toast.show({ type: 'error', text1: 'Failed to delete' }); }
      }},
    ]);
  };

  if (loading && !order) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  if (!order) return <View style={styles.center}><Text>Order not found</Text></View>;

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchOrder(true)} colors={[colors.primary]} />}>
      <View style={[styles.card, shadows.md]}>
        <View style={styles.headerRow}>
          <Text style={styles.orderNum}>{order.orderNumber}</Text>
          <StatusBadge status={order.status} />
        </View>
        <Text style={styles.partyName}>{order.partyName}</Text>
        {order.partyContact && <Text style={styles.meta}>Contact: {order.partyContact}</Text>}
        {order.partyEmail && <Text style={styles.meta}>Email: {order.partyEmail}</Text>}
        {order.partyAddress && <Text style={styles.meta}>Address: {order.partyAddress}</Text>}
        <View style={styles.divider} />
        <View style={styles.row}><Text style={styles.label}>Order Date</Text><Text style={styles.value}>{formatDate(order.orderDate)}</Text></View>
        {order.expectedDeliveryDate && <View style={styles.row}><Text style={styles.label}>Expected Delivery</Text><Text style={styles.value}>{formatDate(order.expectedDeliveryDate)}</Text></View>}
        <View style={styles.row}><Text style={styles.label}>Payment Status</Text><StatusBadge status={order.paymentStatus} size="sm" /></View>
        {order.remarks && <View style={styles.row}><Text style={styles.label}>Remarks</Text><Text style={styles.value}>{order.remarks}</Text></View>}
      </View>

      <View style={[styles.card, shadows.md]}>
        <Text style={styles.sectionTitle}>Order Items ({order.items.length})</Text>
        {order.items.map((item, i) => (
          <View key={i} style={styles.itemRow}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.itemName || item.itemCode || 'Item'}</Text>
              <Text style={styles.itemMeta}>{item.brand} • {item.design} • {item.size}</Text>
            </View>
            <View style={styles.itemQty}>
              <Text style={styles.itemQtyText}>{item.quantity} × {formatCurrency(item.unitPrice)}</Text>
              <Text style={styles.itemTotal}>{formatCurrency(item.totalPrice)}</Text>
            </View>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total ({order.totalQuantity} items)</Text>
          <Text style={styles.totalValue}>{formatCurrency(order.totalAmount)}</Text>
        </View>
      </View>

      {hasRole('admin', 'operator') && order.status === 'pending' && (
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.primary }]} onPress={() => navigation.navigate('OrderForm', { id: order._id })}>
            <Ionicons name="create-outline" size={18} color={colors.textInverse} />
            <Text style={styles.actionText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.success }]} onPress={handleComplete} disabled={!!actionLoading}>
            {actionLoading === 'complete' ? <ActivityIndicator color={colors.textInverse} size="small" /> : <>
              <Ionicons name="checkmark-circle-outline" size={18} color={colors.textInverse} />
              <Text style={styles.actionText}>Complete</Text>
            </>}
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.danger }]} onPress={handleCancel} disabled={!!actionLoading}>
            {actionLoading === 'cancel' ? <ActivityIndicator color={colors.textInverse} size="small" /> : <>
              <Ionicons name="close-circle-outline" size={18} color={colors.textInverse} />
              <Text style={styles.actionText}>Cancel</Text>
            </>}
          </TouchableOpacity>
        </View>
      )}

      {hasRole('admin') && (
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={18} color={colors.danger} />
          <Text style={styles.deleteBtnText}>Delete Order</Text>
        </TouchableOpacity>
      )}
      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.xl, marginHorizontal: spacing.lg, marginTop: spacing.lg },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  orderNum: { fontSize: fontSize.lg, fontWeight: '700', color: colors.primary },
  partyName: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  meta: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.borderLight, marginVertical: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm },
  label: { fontSize: fontSize.md, color: colors.textSecondary },
  value: { fontSize: fontSize.md, fontWeight: '600', color: colors.text, flex: 1, textAlign: 'right' },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  itemInfo: { flex: 1 },
  itemName: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  itemMeta: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
  itemQty: { alignItems: 'flex-end' },
  itemQtyText: { fontSize: fontSize.sm, color: colors.textSecondary },
  itemTotal: { fontSize: fontSize.md, fontWeight: '700', color: colors.primary, marginTop: 2 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: spacing.lg, borderTopWidth: 2, borderTopColor: colors.border, marginTop: spacing.sm },
  totalLabel: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text },
  totalValue: { fontSize: fontSize.xl, fontWeight: '700', color: colors.primary },
  actions: { flexDirection: 'row', paddingHorizontal: spacing.lg, marginTop: spacing.lg, gap: spacing.sm },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md, borderRadius: borderRadius.md, gap: spacing.xs },
  actionText: { color: colors.textInverse, fontWeight: '600', fontSize: fontSize.sm },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginHorizontal: spacing.lg, marginTop: spacing.lg, paddingVertical: spacing.md, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.danger, gap: spacing.xs },
  deleteBtnText: { color: colors.danger, fontWeight: '600', fontSize: fontSize.md },
});
