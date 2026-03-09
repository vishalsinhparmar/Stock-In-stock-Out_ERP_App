import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { userService } from '../../services/userService';
import { formatRelativeTime } from '../../utils/helpers';
import { User, RootStackParamList } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const UserListScreen = () => {
  const navigation = useNavigation<Nav>();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUsers = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const res = await userService.getAll({ limit: 100 });
      setUsers(res.data || []);
    } catch { /* silent */ }
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(useCallback(() => { fetchUsers(); }, []));

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return colors.danger;
      case 'operator': return colors.primary;
      default: return colors.textSecondary;
    }
  };

  const renderItem = ({ item }: { item: User }) => (
    <TouchableOpacity style={[styles.card, shadows.sm]} onPress={() => navigation.navigate('UserForm', { id: item.id || item._id })} activeOpacity={0.7}>
      <View style={styles.cardRow}>
        <View style={[styles.avatar, { backgroundColor: getRoleColor(item.role) + '20' }]}>
          <Text style={[styles.avatarText, { color: getRoleColor(item.role) }]}>{(item.fullName || item.username).charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.userName}>{item.fullName || item.username}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <View style={styles.metaRow}>
            <View style={[styles.roleBadge, { backgroundColor: getRoleColor(item.role) + '15' }]}>
              <Text style={[styles.roleText, { color: getRoleColor(item.role) }]}>{item.role.toUpperCase()}</Text>
            </View>
            <View style={[styles.statusDot, { backgroundColor: item.isActive ? colors.success : colors.danger }]} />
            <Text style={styles.statusText}>{item.isActive ? 'Active' : 'Inactive'}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </View>
      {item.lastLogin && <Text style={styles.lastLogin}>Last login: {formatRelativeTime(item.lastLogin)}</Text>}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Users ({users.length})</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('UserForm', {})}>
          <Ionicons name="person-add-outline" size={20} color={colors.textInverse} />
        </TouchableOpacity>
      </View>
      {loading && users.length === 0 ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : users.length === 0 ? (
        <EmptyState icon="people-outline" title="No Users" message="No users found" />
      ) : (
        <FlatList
          data={users}
          renderItem={renderItem}
          keyExtractor={item => item.id || item._id || ''}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchUsers(true)} colors={[colors.primary]} />}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg },
  headerTitle: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text },
  addBtn: { width: 40, height: 40, borderRadius: borderRadius.md, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl },
  card: { backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: spacing.lg, marginBottom: spacing.md },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  avatarText: { fontSize: fontSize.lg, fontWeight: '700' },
  cardInfo: { flex: 1 },
  userName: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  userEmail: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs, gap: spacing.sm },
  roleBadge: { paddingHorizontal: spacing.sm, paddingVertical: 1, borderRadius: borderRadius.sm },
  roleText: { fontSize: fontSize.xs, fontWeight: '700' },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: fontSize.xs, color: colors.textMuted },
  lastLogin: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: spacing.sm, paddingLeft: 56 },
});
