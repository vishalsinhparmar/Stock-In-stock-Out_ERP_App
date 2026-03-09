import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { LoadingScreen } from '../components/LoadingScreen';
import { RootStackParamList, TabParamList } from '../types';
import { colors, fontSize } from '../theme';

// Screens
import { LoginScreen } from '../screens/auth/LoginScreen';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { StockListScreen } from '../screens/stock/StockListScreen';
import { StockDetailScreen } from '../screens/stock/StockDetailScreen';
import { StockFormScreen } from '../screens/stock/StockFormScreen';
import { StockInScreen } from '../screens/stock/StockInScreen';
import { StockTransactionsScreen } from '../screens/stock/StockTransactionsScreen';
import { OrderListScreen } from '../screens/orders/OrderListScreen';
import { OrderDetailScreen } from '../screens/orders/OrderDetailScreen';
import { OrderFormScreen } from '../screens/orders/OrderFormScreen';
import { ReportsScreen } from '../screens/reports/ReportsScreen';
import { UserListScreen } from '../screens/users/UserListScreen';
import { UserFormScreen } from '../screens/users/UserFormScreen';
import { MoreScreen } from '../screens/more/MoreScreen';
import { AuditLogsScreen } from '../screens/audit/AuditLogsScreen';
import { ScannerScreen } from '../screens/stock/ScannerScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const screenOptions = {
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: colors.textInverse,
  headerTitleStyle: { fontWeight: '600' as const, fontSize: fontSize.lg },
  headerShadowVisible: false,
};

const TabNavigator = () => {
  const { hasRole } = useAuthStore();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...screenOptions,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';
          switch (route.name) {
            case 'Dashboard': iconName = focused ? 'grid' : 'grid-outline'; break;
            case 'Stock': iconName = focused ? 'cube' : 'cube-outline'; break;
            case 'Orders': iconName = focused ? 'receipt' : 'receipt-outline'; break;
            case 'Reports': iconName = focused ? 'bar-chart' : 'bar-chart-outline'; break;
            case 'More': iconName = focused ? 'ellipsis-horizontal' : 'ellipsis-horizontal-outline'; break;
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { borderTopWidth: 1, borderTopColor: colors.borderLight, paddingBottom: 4, height: 56 },
        tabBarLabelStyle: { fontSize: fontSize.xs, fontWeight: '600' },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="Stock" component={StockListScreen} options={{ title: 'Stock' }} />
      <Tab.Screen name="Orders" component={OrderListScreen} options={{ title: 'Orders' }} />
      <Tab.Screen name="Reports" component={ReportsScreen} options={{ title: 'Reports' }} />
      <Tab.Screen name="More" component={MoreScreen} options={{ title: 'More' }} />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  const { isAuthenticated, isLoading, loadUser } = useAuthStore();

  useEffect(() => { loadUser(); }, []);

  if (isLoading) return <LoadingScreen message="Loading..." />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={screenOptions}>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={TabNavigator} options={{ headerShown: false }} />
            <Stack.Screen name="StockDetail" component={StockDetailScreen} options={{ title: 'Stock Detail' }} />
            <Stack.Screen name="StockForm" component={StockFormScreen} options={({ route }) => ({ title: route.params?.id ? 'Edit Stock' : 'New Stock' })} />
            <Stack.Screen name="StockIn" component={StockInScreen} options={{ title: 'Stock IN' }} />
            <Stack.Screen name="StockTransactions" component={StockTransactionsScreen} options={{ title: 'Transactions' }} />
            <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'Order Detail' }} />
            <Stack.Screen name="OrderForm" component={OrderFormScreen} options={({ route }) => ({ title: route.params?.id ? 'Edit Order' : 'New Order' })} />
            <Stack.Screen name="UserForm" component={UserFormScreen} options={({ route }) => ({ title: route.params?.id ? 'Edit User' : 'New User' })} />
            <Stack.Screen name="AuditLogs" component={AuditLogsScreen} options={{ title: 'Audit Logs' }} />
            <Stack.Screen
              name="Scanner"
              component={ScannerScreen}
              options={{ title: 'Scan Barcode / QR', headerShown: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
