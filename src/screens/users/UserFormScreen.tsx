import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import { userService } from '../../services/userService';
import { RootStackParamList } from '../../types';
import { colors, spacing, fontSize, borderRadius, shadows } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const UserFormScreen = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProp<RootStackParamList, 'UserForm'>>();
  const isEdit = !!route.params?.id;

  const [form, setForm] = useState({ username: '', email: '', password: '', fullName: '', role: 'viewer' });
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (isEdit && route.params?.id) {
      (async () => {
        try {
          const res = await userService.getById(route.params.id!);
          const u = res.data;
          setForm({ username: u.username, email: u.email, password: '', fullName: u.fullName, role: u.role });
          setIsActive(u.isActive);
        } catch { Toast.show({ type: 'error', text1: 'Failed to load user' }); }
        setFetching(false);
      })();
    }
  }, [isEdit, route.params?.id]);

  const roles = ['admin', 'operator', 'viewer'];

  const handleSubmit = async () => {
    if (!form.username.trim() || !form.email.trim() || !form.fullName.trim()) {
      Toast.show({ type: 'error', text1: 'Username, email, and full name are required' });
      return;
    }
    if (!isEdit && !form.password.trim()) {
      Toast.show({ type: 'error', text1: 'Password is required for new users' });
      return;
    }
    setLoading(true);
    try {
      if (isEdit) {
        const payload: any = { username: form.username, email: form.email, fullName: form.fullName, role: form.role };
        if (form.password.trim()) payload.password = form.password;
        await userService.update(route.params.id!, payload);
        Toast.show({ type: 'success', text1: 'User updated' });
      } else {
        await userService.create({ ...form });
        Toast.show({ type: 'success', text1: 'User created' });
      }
      navigation.goBack();
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: err?.response?.data?.message || 'Failed to save' });
    }
    setLoading(false);
  };

  const handleToggleActive = async () => {
    if (!isEdit) return;
    const action = isActive ? 'deactivate' : 'activate';
    Alert.alert(`${action.charAt(0).toUpperCase() + action.slice(1)} User`, `Are you sure?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Yes', onPress: async () => {
        try {
          if (isActive) {
            await userService.delete(route.params.id!);
          } else {
            await userService.activate(route.params.id!);
          }
          Toast.show({ type: 'success', text1: `User ${action}d` });
          navigation.goBack();
        } catch { Toast.show({ type: 'error', text1: `Failed to ${action}` }); }
      }},
    ]);
  };

  if (fetching) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={[styles.card, shadows.md]}>
        <View style={styles.field}><Text style={styles.label}>Full Name *</Text>
          <TextInput style={styles.input} value={form.fullName} onChangeText={v => setForm(p => ({ ...p, fullName: v }))} placeholder="Full name" placeholderTextColor={colors.textMuted} /></View>
        <View style={styles.field}><Text style={styles.label}>Username *</Text>
          <TextInput style={styles.input} value={form.username} onChangeText={v => setForm(p => ({ ...p, username: v }))} placeholder="Username" placeholderTextColor={colors.textMuted} autoCapitalize="none" /></View>
        <View style={styles.field}><Text style={styles.label}>Email *</Text>
          <TextInput style={styles.input} value={form.email} onChangeText={v => setForm(p => ({ ...p, email: v }))} placeholder="Email" placeholderTextColor={colors.textMuted} keyboardType="email-address" autoCapitalize="none" /></View>
        <View style={styles.field}><Text style={styles.label}>{isEdit ? 'New Password (leave blank to keep)' : 'Password *'}</Text>
          <TextInput style={styles.input} value={form.password} onChangeText={v => setForm(p => ({ ...p, password: v }))} placeholder="Password" placeholderTextColor={colors.textMuted} secureTextEntry /></View>
      </View>

      <View style={[styles.card, shadows.md]}>
        <Text style={styles.sectionTitle}>Role</Text>
        <View style={styles.roleRow}>
          {roles.map(r => (
            <TouchableOpacity key={r} style={[styles.roleBtn, form.role === r && styles.roleBtnActive]} onPress={() => setForm(p => ({ ...p, role: r }))}>
              <Text style={[styles.roleBtnText, form.role === r && styles.roleBtnTextActive]}>{r.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity style={[styles.submitBtn, loading && { opacity: 0.7 }]} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color={colors.textInverse} /> : <Text style={styles.submitText}>{isEdit ? 'Update User' : 'Create User'}</Text>}
      </TouchableOpacity>

      {isEdit && (
        <TouchableOpacity style={[styles.toggleBtn, { borderColor: isActive ? colors.danger : colors.success }]} onPress={handleToggleActive}>
          <Text style={[styles.toggleBtnText, { color: isActive ? colors.danger : colors.success }]}>
            {isActive ? 'Deactivate User' : 'Activate User'}
          </Text>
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
  sectionTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  field: { marginBottom: spacing.md },
  label: { fontSize: fontSize.sm, fontWeight: '600', color: colors.textSecondary, marginBottom: spacing.xs },
  input: { backgroundColor: colors.background, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: fontSize.md, color: colors.text },
  roleRow: { flexDirection: 'row', gap: spacing.sm },
  roleBtn: { flex: 1, paddingVertical: spacing.md, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  roleBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  roleBtnText: { fontSize: fontSize.sm, fontWeight: '600', color: colors.textSecondary },
  roleBtnTextActive: { color: colors.textInverse },
  submitBtn: { backgroundColor: colors.primary, borderRadius: borderRadius.md, paddingVertical: spacing.lg, marginHorizontal: spacing.lg, marginTop: spacing.xl, alignItems: 'center' },
  submitText: { color: colors.textInverse, fontSize: fontSize.lg, fontWeight: '700' },
  toggleBtn: { borderRadius: borderRadius.md, paddingVertical: spacing.md, marginHorizontal: spacing.lg, marginTop: spacing.lg, alignItems: 'center', borderWidth: 1 },
  toggleBtnText: { fontSize: fontSize.md, fontWeight: '600' },
});
