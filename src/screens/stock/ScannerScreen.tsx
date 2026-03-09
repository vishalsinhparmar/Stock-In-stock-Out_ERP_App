import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import { stockService } from '../../services/stockService';
import { RootStackParamList } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

// ─── Check if expo-camera can load safely ─────────────────────────────────────
// expo-camera v15 requires a custom dev build; Expo Go does NOT include it.
// We load it once at module level so hooks usage is always consistent.
let _CameraView: any = null;
let _useCameraPermissions: () => [any, () => Promise<any>] = () => [
  { granted: false, canAskAgain: false },
  async () => ({ granted: false }),
];
let cameraAvailable = false;

try {
  const cam = require('expo-camera');
  if (cam && cam.CameraView && cam.useCameraPermissions) {
    _CameraView = cam.CameraView;
    _useCameraPermissions = cam.useCameraPermissions;
    cameraAvailable = true;
  }
} catch {
  // expo-camera not available (Expo Go)
  cameraAvailable = false;
}

// ─── ScannerScreen ────────────────────────────────────────────────────────────
export const ScannerScreen = () => {
  const navigation = useNavigation<Nav>();
  // Always call useCameraPermissions hook (points to real or stub — never conditional)
  const [permission, requestPermission] = _useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [searching, setSearching] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  useEffect(() => {
    if (cameraAvailable && permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  const handleBarcodeScanned = async (result: { data: string }) => {
    if (scanned || searching) return;
    const { data } = result;
    setScanned(true);
    setSearching(true);

    try {
      const res = await stockService.getAll({ search: data, limit: 5 });
      const items = res.data || [];
      const match =
        items.find((s) => s.itemCode.toLowerCase() === data.toLowerCase()) ||
        items[0];

      if (match) {
        Toast.show({
          type: 'success',
          text1: 'Item Found',
          text2: `${match.itemCode} – ${match.itemName}`,
        });
        navigation.replace('StockDetail', { id: match._id });
      } else {
        Toast.show({ type: 'error', text1: 'Not Found', text2: `No match for: "${data}"` });
        setTimeout(() => { setScanned(false); setSearching(false); }, 1500);
      }
    } catch {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Search failed. Check connection.' });
      setTimeout(() => { setScanned(false); setSearching(false); }, 1500);
    }
  };

  // ── Camera module not bundled in Expo Go ──────────────────────────────────────
  if (!cameraAvailable) {
    return (
      <View style={styles.center}>
        <Ionicons name="camera-off-outline" size={64} color={colors.textMuted} />
        <Text style={styles.title}>Scanner Not Available</Text>
        <Text style={styles.message}>
          The barcode scanner requires a{' '}
          <Text style={{ fontWeight: '700', color: colors.primary }}>Development Build</Text>.
          {'\n\n'}
          Expo Go does not include the camera module.{'\n'}
          Build the app using:
        </Text>
        <View style={styles.codeBox}>
          <Text style={styles.codeText}>npx expo run:android</Text>
        </View>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Permission loading ─────────────────────────────────────────────────────────
  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // ── Permission denied ──────────────────────────────────────────────────────────
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Ionicons name="camera-off-outline" size={64} color={colors.textMuted} />
        <Text style={styles.title}>Camera Permission Required</Text>
        <Text style={styles.message}>Allow camera access to scan barcodes and QR codes.</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Camera UI ──────────────────────────────────────────────────────────────────
  const CameraComponent = _CameraView;
  return (
    <View style={styles.container}>
      <CameraComponent
        style={StyleSheet.absoluteFillObject}
        facing="back"
        enableTorch={torchOn}
        barcodeScannerSettings={{
          barcodeTypes: [
            'qr', 'code128', 'code39', 'code93',
            'ean13', 'ean8', 'upc_a', 'upc_e',
            'pdf417', 'aztec', 'datamatrix', 'itf14',
          ],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      />

      {/* Overlay with transparent scan window */}
      <View style={styles.overlay} pointerEvents="none">
        <View style={styles.overlayTop} />
        <View style={styles.overlayRow}>
          <View style={styles.overlaySide} />
          <View style={styles.scanWindow}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
            {searching && (
              <View style={styles.spinnerBox}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.spinnerText}>Searching…</Text>
              </View>
            )}
          </View>
          <View style={styles.overlaySide} />
        </View>
        <View style={styles.overlayBottom} />
      </View>

      <View style={styles.hintBox} pointerEvents="none">
        <Text style={styles.hintText}>
          {scanned && !searching ? 'Tap Rescan to scan again' : 'Point at a barcode or QR code'}
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color="#fff" />
          <Text style={styles.actionLabel}>Close</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, torchOn && styles.actionBtnOn]}
          onPress={() => setTorchOn((v) => !v)}
        >
          <Ionicons name={torchOn ? 'flash' : 'flash-outline'} size={28} color="#fff" />
          <Text style={styles.actionLabel}>{torchOn ? 'Flash On' : 'Flash'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, !scanned && styles.actionBtnDisabled]}
          onPress={() => { setScanned(false); setSearching(false); }}
          disabled={!scanned}
        >
          <Ionicons name="refresh" size={28} color={scanned ? '#fff' : 'rgba(255,255,255,0.3)'} />
          <Text style={[styles.actionLabel, !scanned && { color: 'rgba(255,255,255,0.3)' }]}>
            Rescan
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ─── Styles ────────────────────────────────────────────────────────────────────
const SCAN_SIZE = 260;
const BRACKET = 24;
const THICKNESS = 4;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.xl,
    textAlign: 'center',
  },
  message: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 24,
  },
  codeBox: {
    marginTop: spacing.xl,
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary + '40',
    alignItems: 'center',
  },
  codeText: { fontSize: fontSize.sm, color: colors.primary, fontWeight: '700' },
  permBtn: {
    marginTop: spacing.xxl,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.md,
  },
  permBtnText: { color: '#fff', fontSize: fontSize.md, fontWeight: '700' },
  backBtn: { marginTop: spacing.lg, padding: spacing.md },
  backText: { color: colors.primary, fontSize: fontSize.md, fontWeight: '600' },

  overlay: { ...StyleSheet.absoluteFillObject },
  overlayTop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  overlayRow: { flexDirection: 'row', height: SCAN_SIZE },
  overlaySide: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  overlayBottom: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  scanWindow: { width: SCAN_SIZE, height: SCAN_SIZE },

  corner: {
    position: 'absolute',
    width: BRACKET,
    height: BRACKET,
    borderColor: colors.primary,
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: THICKNESS, borderLeftWidth: THICKNESS, borderTopLeftRadius: 4 },
  cornerTR: { top: 0, right: 0, borderTopWidth: THICKNESS, borderRightWidth: THICKNESS, borderTopRightRadius: 4 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: THICKNESS, borderLeftWidth: THICKNESS, borderBottomLeftRadius: 4 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: THICKNESS, borderRightWidth: THICKNESS, borderBottomRightRadius: 4 },

  spinnerBox: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  spinnerText: { color: '#fff', fontSize: fontSize.sm, fontWeight: '600' },

  hintBox: {
    position: 'absolute',
    bottom: 160,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  hintText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: fontSize.sm,
    fontWeight: '500',
    textAlign: 'center',
  },

  actions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.xl,
    paddingBottom: 40,
    paddingTop: spacing.xl,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  actionBtn: { alignItems: 'center', gap: 4, minWidth: 64 },
  actionBtnOn: {
    backgroundColor: `${colors.primary}50`,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
  },
  actionBtnDisabled: { opacity: 0.4 },
  actionLabel: { color: '#fff', fontSize: fontSize.xs, fontWeight: '600', marginTop: 2 },
});
