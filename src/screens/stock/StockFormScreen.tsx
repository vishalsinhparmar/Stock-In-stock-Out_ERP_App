import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import { stockService } from '../../services/stockService';
import { RootStackParamList } from '../../types';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const StockFormScreen = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProp<RootStackParamList, 'StockForm'>>();
  const isEdit = !!route.params?.id;

  const [form, setForm] = useState({
    itemCode: '', itemName: '', brand: '', design: '', size: '', color: '', category: '',
    unit: 'PCS', openingStock: '0', minStockLevel: '0', maxStockLevel: '0',
    costPrice: '0', sellingPrice: '0', location: '', remarks: '',
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (isEdit && route.params?.id) {
      (async () => {
        try {
          const res = await stockService.getById(route.params.id!);
          const s = res.data.stock;
          setForm({
            itemCode: s.itemCode, itemName: s.itemName, brand: s.brand, design: s.design,
            size: s.size, color: s.color || '', category: s.category || '', unit: s.unit,
            openingStock: String(s.openingStock), minStockLevel: String(s.minStockLevel),
            maxStockLevel: String(s.maxStockLevel), costPrice: String(s.costPrice),
            sellingPrice: String(s.sellingPrice), location: s.location || '', remarks: s.remarks || '',
          });
        } catch { Toast.show({ type: 'error', text1: 'Failed to load stock' }); }
        setFetching(false);
      })();
    }
  }, [isEdit, route.params?.id]);

  const handleSubmit = async () => {
    if (!form.itemCode.trim() || !form.itemName.trim() || !form.brand.trim() || !form.design.trim() || !form.size.trim()) {
      Toast.show({ type: 'error', text1: 'Validation', text2: 'Item Code, Name, Brand, Design, Size are required' });
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        openingStock: Number(form.openingStock) || 0,
        minStockLevel: Number(form.minStockLevel) || 0,
        maxStockLevel: Number(form.maxStockLevel) || 0,
        costPrice: Number(form.costPrice) || 0,
        sellingPrice: Number(form.sellingPrice) || 0,
      };
      if (isEdit) {
        await stockService.update(route.params.id!, payload);
        Toast.show({ type: 'success', text1: 'Stock updated' });
      } else {
        await stockService.create(payload);
        Toast.show({ type: 'success', text1: 'Stock created' });
      }
      navigation.goBack();
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: err?.response?.data?.message || 'Failed to save' });
    }
    setLoading(false);
  };

  const Field = ({ label, field, keyboardType = 'default', required = false }: { label: string; field: keyof typeof form; keyboardType?: string; required?: boolean }) => (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}{required && <Text style={{ color: colors.danger }}> *</Text>}</Text>
      <TextInput
        style={styles.input}
        value={form[field]}
        onChangeText={(v) => setForm(prev => ({ ...prev, [field]: v }))}
        placeholder={label}
        placeholderTextColor={colors.textMuted}
        keyboardType={keyboardType as any}
      />
    </View>
  );

  if (fetching) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={[styles.card, shadows.md]}>
        <Field label="Item Code" field="itemCode" required />
        <Field label="Item Name" field="itemName" required />
        <Field label="Brand" field="brand" required />
        <Field label="Design" field="design" required />
        <Field label="Size" field="size" required />
        <Field label="Color" field="color" />
        <Field label="Category" field="category" />
        <Field label="Unit" field="unit" />
      </View>
      <View style={[styles.card, shadows.md]}>
        <Text style={styles.sectionTitle}>Stock & Pricing</Text>
        {!isEdit && <Field label="Opening Stock" field="openingStock" keyboardType="numeric" />}
        <Field label="Min Stock Level" field="minStockLevel" keyboardType="numeric" />
        <Field label="Max Stock Level" field="maxStockLevel" keyboardType="numeric" />
        <Field label="Cost Price (₹)" field="costPrice" keyboardType="numeric" />
        <Field label="Selling Price (₹)" field="sellingPrice" keyboardType="numeric" />
        <Field label="Location" field="location" />
        <Field label="Remarks" field="remarks" />
      </View>
      <TouchableOpacity style={[styles.submitBtn, loading && { opacity: 0.7 }]} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color={colors.textInverse} /> : <Text style={styles.submitText}>{isEdit ? 'Update Stock' : 'Create Stock'}</Text>}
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
  fieldGroup: { marginBottom: spacing.md },
  label: { fontSize: fontSize.sm, fontWeight: '600', color: colors.textSecondary, marginBottom: spacing.xs },
  input: { backgroundColor: colors.background, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: fontSize.md, color: colors.text },
  submitBtn: { backgroundColor: colors.primary, borderRadius: borderRadius.md, paddingVertical: spacing.lg, marginHorizontal: spacing.lg, marginTop: spacing.xl, alignItems: 'center' },
  submitText: { color: colors.textInverse, fontSize: fontSize.lg, fontWeight: '700' },
});
