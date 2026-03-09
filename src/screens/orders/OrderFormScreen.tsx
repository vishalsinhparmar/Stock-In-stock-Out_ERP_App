import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import { orderService } from '../../services/orderService';
import { stockService } from '../../services/stockService';
import { formatCurrency } from '../../utils/currency';
import { Stock, RootStackParamList } from '../../types';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;
interface FormItem { stockItem: string; quantity: string; unitPrice: string; label: string; }

export const OrderFormScreen = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProp<RootStackParamList, 'OrderForm'>>();
  const isEdit = !!route.params?.id;

  const [partyName, setPartyName] = useState('');
  const [partyContact, setPartyContact] = useState('');
  const [partyEmail, setPartyEmail] = useState('');
  const [partyAddress, setPartyAddress] = useState('');
  const [remarks, setRemarks] = useState('');
  const [items, setItems] = useState<FormItem[]>([{ stockItem: '', quantity: '1', unitPrice: '0', label: '' }]);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await stockService.getAll({ limit: 200 });
        setStocks(res.data || []);
        if (isEdit && route.params?.id) {
          const orderRes = await orderService.getById(route.params.id!);
          const o = orderRes.data;
          setPartyName(o.partyName);
          setPartyContact(o.partyContact || '');
          setPartyEmail(o.partyEmail || '');
          setPartyAddress(o.partyAddress || '');
          setRemarks(o.remarks || '');
          setItems(o.items.map(it => ({
            stockItem: typeof it.stockItem === 'string' ? it.stockItem : (it.stockItem as any)?._id || '',
            quantity: String(it.quantity),
            unitPrice: String(it.unitPrice),
            label: `${it.itemCode || ''} - ${it.brand || ''} ${it.design || ''}`,
          })));
        }
      } catch { Toast.show({ type: 'error', text1: 'Failed to load data' }); }
      setFetching(false);
    })();
  }, []);

  const addItem = () => setItems(prev => [...prev, { stockItem: '', quantity: '1', unitPrice: '0', label: '' }]);
  const removeItem = (idx: number) => { if (items.length > 1) setItems(prev => prev.filter((_, i) => i !== idx)); };

  const selectStock = (idx: number, stock: Stock) => {
    setItems(prev => prev.map((it, i) => i === idx ? {
      ...it, stockItem: stock._id, unitPrice: String(stock.sellingPrice),
      label: `${stock.itemCode} - ${stock.brand} ${stock.design}`,
    } : it));
  };

  const totalQty = items.reduce((s, it) => s + (Number(it.quantity) || 0), 0);
  const totalAmt = items.reduce((s, it) => s + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0), 0);

  const handleSubmit = async () => {
    if (!partyName.trim()) { Toast.show({ type: 'error', text1: 'Party name is required' }); return; }
    const validItems = items.filter(it => it.stockItem && Number(it.quantity) > 0);
    if (validItems.length === 0) { Toast.show({ type: 'error', text1: 'Add at least one item' }); return; }

    setLoading(true);
    try {
      const payload = {
        partyName: partyName.trim(),
        partyContact: partyContact.trim() || undefined,
        partyEmail: partyEmail.trim() || undefined,
        partyAddress: partyAddress.trim() || undefined,
        remarks: remarks.trim() || undefined,
        items: validItems.map(it => ({
          stockItem: it.stockItem,
          quantity: Number(it.quantity),
          unitPrice: Number(it.unitPrice) || 0,
          totalPrice: Number(it.quantity) * (Number(it.unitPrice) || 0),
        })),
      };
      if (isEdit) {
        await orderService.update(route.params.id!, payload);
        Toast.show({ type: 'success', text1: 'Order updated' });
      } else {
        await orderService.create(payload);
        Toast.show({ type: 'success', text1: 'Order created' });
      }
      navigation.goBack();
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: err?.response?.data?.message || 'Failed to save' });
    }
    setLoading(false);
  };

  if (fetching) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={[styles.card, shadows.md]}>
        <Text style={styles.sectionTitle}>Party Details</Text>
        <View style={styles.field}><Text style={styles.label}>Party Name *</Text>
          <TextInput style={styles.input} value={partyName} onChangeText={setPartyName} placeholder="Party name" placeholderTextColor={colors.textMuted} /></View>
        <View style={styles.field}><Text style={styles.label}>Contact</Text>
          <TextInput style={styles.input} value={partyContact} onChangeText={setPartyContact} placeholder="Phone" placeholderTextColor={colors.textMuted} keyboardType="phone-pad" /></View>
        <View style={styles.field}><Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} value={partyEmail} onChangeText={setPartyEmail} placeholder="Email" placeholderTextColor={colors.textMuted} keyboardType="email-address" autoCapitalize="none" /></View>
        <View style={styles.field}><Text style={styles.label}>Address</Text>
          <TextInput style={styles.input} value={partyAddress} onChangeText={setPartyAddress} placeholder="Address" placeholderTextColor={colors.textMuted} /></View>
      </View>

      <View style={[styles.card, shadows.md]}>
        <View style={styles.itemsHeader}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          <TouchableOpacity style={styles.addItemBtn} onPress={addItem}>
            <Ionicons name="add" size={18} color={colors.primary} />
            <Text style={styles.addItemText}>Add Item</Text>
          </TouchableOpacity>
        </View>
        {items.map((item, idx) => (
          <View key={idx} style={styles.itemCard}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemNum}>Item #{idx + 1}</Text>
              {items.length > 1 && (
                <TouchableOpacity onPress={() => removeItem(idx)}><Ionicons name="trash-outline" size={18} color={colors.danger} /></TouchableOpacity>
              )}
            </View>
            <Text style={styles.label}>Stock Item *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.sm }}>
              {stocks.slice(0, 50).map(s => (
                <TouchableOpacity key={s._id} style={[styles.chip, item.stockItem === s._id && styles.chipActive]} onPress={() => selectStock(idx, s)}>
                  <Text style={[styles.chipText, item.stockItem === s._id && styles.chipTextActive]} numberOfLines={1}>{s.itemCode} ({s.availableStock})</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {item.label ? <Text style={styles.selectedLabel}>{item.label}</Text> : null}
            <View style={styles.row}>
              <View style={styles.halfField}><Text style={styles.label}>Qty *</Text>
                <TextInput style={styles.input} value={item.quantity} onChangeText={v => setItems(prev => prev.map((it, i) => i === idx ? { ...it, quantity: v } : it))} keyboardType="numeric" /></View>
              <View style={styles.halfField}><Text style={styles.label}>Unit Price (₹)</Text>
                <TextInput style={styles.input} value={item.unitPrice} onChangeText={v => setItems(prev => prev.map((it, i) => i === idx ? { ...it, unitPrice: v } : it))} keyboardType="numeric" /></View>
            </View>
            <Text style={styles.itemTotal}>Total: {formatCurrency((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, shadows.md]}>
        <View style={styles.field}><Text style={styles.label}>Remarks</Text>
          <TextInput style={[styles.input, { height: 70, textAlignVertical: 'top' }]} value={remarks} onChangeText={setRemarks} placeholder="Optional" placeholderTextColor={colors.textMuted} multiline /></View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total: {totalQty} items</Text>
          <Text style={styles.totalValue}>{formatCurrency(totalAmt)}</Text>
        </View>
      </View>

      <TouchableOpacity style={[styles.submitBtn, loading && { opacity: 0.7 }]} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color={colors.textInverse} /> : <Text style={styles.submitText}>{isEdit ? 'Update Order' : 'Create Order'}</Text>}
      </TouchableOpacity>
      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.xl, marginHorizontal: spacing.lg, marginTop: spacing.lg },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  field: { marginBottom: spacing.md },
  label: { fontSize: fontSize.sm, fontWeight: '600', color: colors.textSecondary, marginBottom: spacing.xs },
  input: { backgroundColor: colors.background, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: fontSize.md, color: colors.text },
  itemsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  addItemBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addItemText: { fontSize: fontSize.sm, fontWeight: '600', color: colors.primary },
  itemCard: { backgroundColor: colors.background, borderRadius: borderRadius.md, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.borderLight },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  itemNum: { fontSize: fontSize.sm, fontWeight: '700', color: colors.primary },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.full, borderWidth: 1, borderColor: colors.border, marginRight: spacing.xs },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: fontSize.xs, color: colors.textSecondary },
  chipTextActive: { color: colors.textInverse },
  selectedLabel: { fontSize: fontSize.xs, color: colors.success, marginBottom: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  halfField: { flex: 1 },
  itemTotal: { fontSize: fontSize.sm, fontWeight: '600', color: colors.primary, textAlign: 'right', marginTop: spacing.xs },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: spacing.md, borderTopWidth: 2, borderTopColor: colors.border },
  totalLabel: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text },
  totalValue: { fontSize: fontSize.xl, fontWeight: '700', color: colors.primary },
  submitBtn: { backgroundColor: colors.primary, borderRadius: borderRadius.md, paddingVertical: spacing.lg, marginHorizontal: spacing.lg, marginTop: spacing.xl, alignItems: 'center' },
  submitText: { color: colors.textInverse, fontSize: fontSize.lg, fontWeight: '700' },
});
