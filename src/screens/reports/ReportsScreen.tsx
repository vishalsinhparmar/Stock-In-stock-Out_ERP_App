import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { reportService } from '../../services/reportService';
import { formatCurrency } from '../../utils/currency';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';
import Toast from 'react-native-toast-message';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export const ReportsScreen = () => {
  const [stockReport, setStockReport] = useState<any>(null);
  const [orderReport, setOrderReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const fetchReports = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const [stockRes, orderRes] = await Promise.all([
        reportService.getStockReport(),
        reportService.getOrderReport(),
      ]);
      setStockReport(stockRes.data);
      setOrderReport(orderRes.data);
    } catch { /* silent */ }
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(useCallback(() => { fetchReports(); }, []));

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const data = await reportService.downloadStockPDF();
      const fileUri = FileSystem.documentDirectory + `stock-report-${Date.now()}.pdf`;
      await FileSystem.writeAsStringAsync(fileUri, btoa(String.fromCharCode(...new Uint8Array(data))), { encoding: FileSystem.EncodingType.Base64 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, { mimeType: 'application/pdf' });
      }
      Toast.show({ type: 'success', text1: 'PDF downloaded' });
    } catch {
      Toast.show({ type: 'error', text1: 'Failed to download PDF' });
    }
    setDownloading(false);
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchReports(true)} colors={[colors.primary]} />}>
      <TouchableOpacity style={[styles.pdfBtn, shadows.md]} onPress={handleDownloadPDF} disabled={downloading}>
        {downloading ? <ActivityIndicator color={colors.textInverse} /> : (
          <>
            <Ionicons name="document-text-outline" size={22} color={colors.textInverse} />
            <Text style={styles.pdfBtnText}>Download Stock Report PDF</Text>
          </>
        )}
      </TouchableOpacity>

      {stockReport && (
        <View style={[styles.card, shadows.md]}>
          <Text style={styles.sectionTitle}>Stock Summary</Text>
          {stockReport.summary && (
            <>
              <View style={styles.row}><Text style={styles.label}>Total Items</Text><Text style={styles.value}>{stockReport.summary.totalItems ?? 0}</Text></View>
              <View style={styles.row}><Text style={styles.label}>Total Stock</Text><Text style={styles.value}>{stockReport.summary.totalStock ?? 0}</Text></View>
              <View style={styles.row}><Text style={styles.label}>Total Value</Text><Text style={[styles.value, { color: colors.primary }]}>{formatCurrency(stockReport.summary.totalValue ?? 0)}</Text></View>
              <View style={styles.row}><Text style={styles.label}>Low Stock Items</Text><Text style={[styles.value, { color: colors.danger }]}>{stockReport.summary.lowStockCount ?? 0}</Text></View>
            </>
          )}
          {stockReport.brandWise && stockReport.brandWise.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>By Brand</Text>
              {stockReport.brandWise.slice(0, 10).map((b: any, i: number) => (
                <View key={i} style={styles.row}>
                  <Text style={styles.label}>{b._id}</Text>
                  <Text style={styles.value}>{b.totalStock} pcs ({b.count} items)</Text>
                </View>
              ))}
            </>
          )}
        </View>
      )}

      {orderReport && (
        <View style={[styles.card, shadows.md]}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          {orderReport.summary && (
            <>
              <View style={styles.row}><Text style={styles.label}>Total Orders</Text><Text style={styles.value}>{orderReport.summary.totalOrders ?? 0}</Text></View>
              <View style={styles.row}><Text style={styles.label}>Total Amount</Text><Text style={[styles.value, { color: colors.primary }]}>{formatCurrency(orderReport.summary.totalAmount ?? 0)}</Text></View>
            </>
          )}
          {orderReport.statusBreakdown && orderReport.statusBreakdown.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>By Status</Text>
              {orderReport.statusBreakdown.map((s: any, i: number) => (
                <View key={i} style={styles.row}>
                  <Text style={styles.label}>{s._id}</Text>
                  <Text style={styles.value}>{s.count} orders - {formatCurrency(s.totalAmount)}</Text>
                </View>
              ))}
            </>
          )}
          {orderReport.partyWise && orderReport.partyWise.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>Top Parties</Text>
              {orderReport.partyWise.slice(0, 10).map((p: any, i: number) => (
                <View key={i} style={styles.row}>
                  <Text style={styles.label}>{p._id}</Text>
                  <Text style={styles.value}>{p.count} orders - {formatCurrency(p.totalAmount)}</Text>
                </View>
              ))}
            </>
          )}
        </View>
      )}
      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  pdfBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.primary, borderRadius: borderRadius.lg, padding: spacing.lg, marginHorizontal: spacing.lg, marginTop: spacing.lg },
  pdfBtnText: { color: colors.textInverse, fontSize: fontSize.md, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.xl, marginHorizontal: spacing.lg, marginTop: spacing.lg },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  label: { fontSize: fontSize.md, color: colors.textSecondary, flex: 1 },
  value: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
});
