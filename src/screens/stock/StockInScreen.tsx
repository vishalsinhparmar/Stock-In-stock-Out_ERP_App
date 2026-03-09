import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import { stockService } from '../../services/stockService';
import { Stock, RootStackParamList } from '../../types';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const StockInScreen = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProp<RootStackParamList, 'StockIn'>>();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selectedStock, setSelectedStock] = useState<string>(route.params?.id || '');
  const [transactionType, setTransactionType] = useState('purchase');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [partyName, setPartyName] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingStocks, setFetchingStocks] = useState(!route.params?.id);

  useEffect(() => {
    if (!route.params?.id) {
      (async () => {
        try {
          const res = await stockService.getAll({ limit: 100 });
          setStocks(res.data || []);
        } catch { /* silent */ }
        setFetchingStocks(false);
      })();
    }
  }, []);

  const txnTypes = [
    { value: 'opening_stock', label: 'Opening Stock' },
    { value: 'purchase', label: 'Purchase' },
    { value: 'adjustment', label: 'Adjustment' },
  ];

  const handleSubmit = async () => {
    if (!selectedStock || !quantity || Number(quantity) <= 0) {
      Toast.show({ type: 'error', text1: 'Validation', text2: 'Stock item and quantity are required' });
      return;
    }
    setLoading(true);
    try {
      await stockService.stockIn({
        stockItem: selectedStock,
        transactionType,
        quantity: Number(quantity),
        unitPrice: Number(unitPrice) || 0,
        partyName: partyName.trim() || undefined,
        invoiceNumber: invoiceNumber.trim() || undefined,
        remarks: remarks.trim() || undefined,
      });
      Toast.show({ type: 'success', text1: 'Stock IN recorded successfully' });
      navigation.goBack();
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: err?.response?.data?.message || 'Failed to record stock in' });
    }
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={[styles.card, shadows.md]}>
        <Text style={styles.sectionTitle}>Transaction Type</Text>
        <View style={styles.typeRow}>
          {txnTypes.map(t => (
            <TouchableOpacity
              key={t.value}
              style={[styles.typeBtn, transactionType === t.value && styles.typeBtnActive]}
              onPress={() => setTransactionType(t.value)}
            >
              <Text style={[styles.typeBtnText, transactionType === t.value && styles.typeBtnTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {!route.params?.id && (
        <View style={[styles.card, shadows.md]}>
          <Text style={styles.sectionTitle}>Select Stock Item</Text>
          {fetchingStocks ? <ActivityIndicator color={colors.primary} /> : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {stocks.map(s => (
                <TouchableOpacity
                  key={s._id}
                  style={[styles.stockChip, selectedStock === s._id && styles.stockChipActive]}
                  onPress={() => setSelectedStock(s._id)}
                >
                  <Text style={[styles.stockChipText, selectedStock === s._id && styles.stockChipTextActive]} numberOfLines={1}>
                    {s.itemCode} - {s.brand}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      <View style={[styles.card, shadows.md]}>
        <Text style={styles.sectionTitle}>Details</Text>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Quantity <Text style={{ color: colors.danger }}>*</Text></Text>
          <TextInput style={styles.input} value={quantity} onChangeText={setQuantity} keyboardType="numeric" placeholder="Enter quantity" placeholderTextColor={colors.textMuted} />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Unit Price (₹)</Text>
          <TextInput style={styles.input} value={unitPrice} onChangeText={setUnitPrice} keyboardType="numeric" placeholder="0" placeholderTextColor={colors.textMuted} />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Party Name</Text>
          <TextInput style={styles.input} value={partyName} onChangeText={setPartyName} placeholder="Supplier name" placeholderTextColor={colors.textMuted} />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Invoice Number</Text>
          <TextInput style={styles.input} value={invoiceNumber} onChangeText={setInvoiceNumber} placeholder="Invoice #" placeholderTextColor={colors.textMuted} />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Remarks</Text>
          <TextInput style={[styles.input, { height: 80, textAlignVertical: 'top' }]} value={remarks} onChangeText={setRemarks} placeholder="Optional remarks" placeholderTextColor={colors.textMuted} multiline />
        </View>
      </View>

      <TouchableOpacity style={[styles.submitBtn, loading && { opacity: 0.7 }]} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color={colors.textInverse} /> : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Ionicons name="add-circle-outline" size={20} color={colors.textInverse} />
            <Text style={styles.submitText}>Record Stock IN</Text>
          </View>
        )}
      </TouchableOpacity>
      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.xl, marginHorizontal: spacing.lg, marginTop: spacing.lg },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  typeRow: { flexDirection: 'row', gap: spacing.sm },
  typeBtn: { flex: 1, paddingVertical: spacing.md, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  typeBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  typeBtnText: { fontSize: fontSize.sm, fontWeight: '600', color: colors.textSecondary },
  typeBtnTextActive: { color: colors.textInverse },
  stockChip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.full, borderWidth: 1, borderColor: colors.border, marginRight: spacing.sm },
  stockChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  stockChipText: { fontSize: fontSize.sm, color: colors.textSecondary },
  stockChipTextActive: { color: colors.textInverse },
  fieldGroup: { marginBottom: spacing.md },
  label: { fontSize: fontSize.sm, fontWeight: '600', color: colors.textSecondary, marginBottom: spacing.xs },
  input: { backgroundColor: colors.background, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: fontSize.md, color: colors.text },
  submitBtn: { backgroundColor: colors.success, borderRadius: borderRadius.md, paddingVertical: spacing.lg, marginHorizontal: spacing.lg, marginTop: spacing.xl, alignItems: 'center' },
  submitText: { color: colors.textInverse, fontSize: fontSize.lg, fontWeight: '700' },
});
