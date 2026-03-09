import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { auditLogService } from '../../services/auditLogService';
import { formatRelativeTime } from '../../utils/helpers';
import { AuditLog } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

export const AuditLogsScreen = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchLogs = async (p = 1, isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else if (p === 1) setLoading(true);
    try {
      const res = await auditLogService.getAll({ page: p, limit: 30 });
      const items = res.data || [];
      if (p === 1) setLogs(items);
      else setLogs(prev => [...prev, ...items]);
      setHasMore(items.length === 30);
      setPage(p);
    } catch { /* silent */ }
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(useCallback(() => { fetchLogs(1); }, []));

  const getActionIcon = (action: string): keyof typeof Ionicons.glyphMap => {
    switch (action) {
      case 'login': return 'log-in-outline';
      case 'logout': return 'log-out-outline';
      case 'create': case 'user_create': return 'add-circle-outline';
      case 'update': return 'create-outline';
      case 'delete': return 'trash-outline';
      case 'stock_in': return 'arrow-down-circle-outline';
      default: return 'ellipse-outline';
    }
  };

  const getActionColor = (status: string) => status === 'success' ? colors.success : colors.danger;

  const renderItem = ({ item }: { item: AuditLog }) => (
    <View style={[styles.card, shadows.sm]}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: getActionColor(item.status) + '15' }]}>
          <Ionicons name={getActionIcon(item.action)} size={18} color={getActionColor(item.status)} />
        </View>
        <View style={styles.info}>
          <Text style={styles.action}>{item.action.replace(/_/g, ' ').toUpperCase()}</Text>
          <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>{item.module}</Text>
            <Text style={styles.metaDot}>•</Text>
            <Text style={styles.meta}>{typeof item.user === 'object' ? item.user?.username : 'System'}</Text>
            <Text style={styles.metaDot}>•</Text>
            <Text style={styles.meta}>{formatRelativeTime(item.createdAt)}</Text>
          </View>
        </View>
        <View style={[styles.statusDot, { backgroundColor: getActionColor(item.status) }]} />
      </View>
    </View>
  );

  if (loading && logs.length === 0) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  return (
    <View style={styles.container}>
      {logs.length === 0 ? (
        <EmptyState icon="document-text-outline" title="No Audit Logs" message="No audit logs found" />
      ) : (
        <FlatList
          data={logs}
          renderItem={renderItem}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchLogs(1, true)} colors={[colors.primary]} />}
          onEndReached={() => { if (hasMore && !loading) fetchLogs(page + 1); }}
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
  icon: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  info: { flex: 1 },
  action: { fontSize: fontSize.xs, fontWeight: '700', color: colors.primary, letterSpacing: 0.5 },
  desc: { fontSize: fontSize.md, color: colors.text, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs },
  meta: { fontSize: fontSize.xs, color: colors.textMuted },
  metaDot: { marginHorizontal: spacing.xs, color: colors.textMuted, fontSize: fontSize.xs },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginLeft: spacing.sm },
});
