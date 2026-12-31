import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { linking } from './src/navigation/linking';
import { colors, fonts } from './src/theme';
import { StoreProvider, useStore } from './src/store/StoreContext';
import { HomeScreen } from './src/screens/HomeScreen';
import { ExploreScreen } from './src/screens/ExploreScreen';
import { WishlistScreen } from './src/screens/WishlistScreen';
import { CartScreen } from './src/screens/CartScreen';
import { AccountScreen } from './src/screens/AccountScreen';
import { ProductScreen } from './src/screens/ProductScreen';
import { CategoryScreen } from './src/screens/CategoryScreen';
import { CheckoutScreen } from './src/screens/CheckoutScreen';
import { OrdersScreen } from './src/screens/OrdersScreen';
import { OrderDetailScreen } from './src/screens/OrderDetailScreen';
import { OffersScreen } from './src/screens/OffersScreen';
import { SupportScreen } from './src/screens/SupportScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { OtpLoginScreen } from './src/screens/OtpLoginScreen';
import { ForgotPasswordScreen } from './src/screens/ForgotPasswordScreen';
import { DiscoverScreen } from './src/screens/DiscoverScreen';
import { CollectionsScreen } from './src/screens/CollectionsScreen';
import { VendorsScreen } from './src/screens/VendorsScreen';
import { VendorStoreScreen } from './src/screens/VendorStoreScreen';
import { CompareScreen } from './src/screens/CompareScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { AddressesScreen } from './src/screens/AddressesScreen';
import { NotificationsScreen } from './src/screens/NotificationsScreen';
import { RewardsScreen } from './src/screens/RewardsScreen';
import { ReturnsScreen } from './src/screens/ReturnsScreen';
import { LegalScreen } from './src/screens/LegalScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.gold,
    background: colors.bg,
    card: colors.bg,
    text: colors.ink,
    border: colors.line,
    notification: colors.gold,
  },
};

function MainTabs() {
  const { cartCount } = useStore();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.faint,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ focused, color }) => {
          const map: Record<string, [string, string]> = {
            HomeTab: ['home', 'home-outline'],
            ExploreTab: ['compass', 'compass-outline'],
            WishlistTab: ['heart', 'heart-outline'],
            CartTab: ['bag-handle', 'bag-handle-outline'],
            AccountTab: ['person', 'person-outline'],
          };
          const [active, inactive] = map[route.name] || ['ellipse', 'ellipse-outline'];
          return (
            <View style={[styles.tabIconWrap, focused && styles.tabIconWrapActive]}>
              <Ionicons name={(focused ? active : inactive) as any} size={20} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="ExploreTab" component={ExploreScreen} options={{ title: 'Explore' }} />
      <Tab.Screen name="WishlistTab" component={WishlistScreen} options={{ title: 'Wishlist' }} />
      <Tab.Screen name="CartTab" component={CartScreen} options={{ title: 'Bag', tabBarBadge: cartCount > 0 ? cartCount : undefined, tabBarBadgeStyle: styles.badge }} />
      <Tab.Screen name="AccountTab" component={AccountScreen} options={{ title: 'Account' }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="Home" component={MainTabs} options={{ animation: 'none' }} />
      <Stack.Screen name="Product" component={ProductScreen} />
      <Stack.Screen name="Category" component={CategoryScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="Orders" component={OrdersScreen} />
      <Stack.Screen name="Order" component={OrderDetailScreen} />
      <Stack.Screen name="Offers" component={OffersScreen} />
      <Stack.Screen name="Support" component={SupportScreen} />
      <Stack.Screen name="Discover" component={DiscoverScreen} />
      <Stack.Screen name="Collections" component={CollectionsScreen} />
      <Stack.Screen name="Vendors" component={VendorsScreen} />
      <Stack.Screen name="VendorStore" component={VendorStoreScreen} />
      <Stack.Screen name="Compare" component={CompareScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Addresses" component={AddressesScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Rewards" component={RewardsScreen} />
      <Stack.Screen name="Returns" component={ReturnsScreen} />
      <Stack.Screen name="Legal" component={LegalScreen} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="OtpLogin" component={OtpLoginScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ animation: 'slide_from_bottom' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <NavigationContainer linking={linking} theme={navTheme}>
          <RootNavigator />
        </NavigationContainer>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: Platform.OS === 'ios' ? 18 : 12,
    height: 70,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.98)',
    borderTopWidth: 0,
    paddingTop: 8,
    paddingBottom: 9,
    ...Platform.select({
      ios: { shadowColor: '#2A2117', shadowOpacity: 0.13, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 14 },
      default: {},
    }),
  },
  tabItem: { borderRadius: 18 },
  tabLabel: { fontSize: 10, fontFamily: fonts.medium, fontWeight: '700', marginTop: 2 },
  tabIconWrap: { width: 38, height: 28, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tabIconWrapActive: { backgroundColor: colors.goldSoft },
  badge: {
    backgroundColor: colors.gold,
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
    minWidth: 17,
    height: 17,
    lineHeight: 16,
    top: 4,
  },
});
