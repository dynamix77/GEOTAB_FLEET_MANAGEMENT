import React, { useEffect, useReducer, useMemo } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import ScanScreen from './src/screens/ScanScreen';
import DiagnosisScreen from './src/screens/DiagnosisScreen';
import FleetStatusScreen from './src/screens/FleetStatusScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';

// Context
import { AuthContext } from './src/context/AuthContext';

// Services
import storage from './src/services/storage';
import api from './src/services/api';
import pushNotifications from './src/services/pushNotifications';

// Colors
import colors from './src/utils/colors';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Tab bar icon component
function TabIcon({ name, focused }) {
  const icons = {
    Home: '\uD83C\uDFE0',
    Alerts: '\uD83D\uDD14',
    Status: '\uD83D\uDCCA',
    History: '\uD83D\uDCCB',
    Settings: '\u2699\uFE0F',
  };
  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>
      {icons[name] || '\uD83D\uDCF1'}
    </Text>
  );
}

// Home stack navigator
function HomeStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen
        name="HomeMain"
        component={HomeScreen}
        options={{ title: 'Fox Fuel Fleet' }}
      />
      <Stack.Screen
        name="Scan"
        component={ScanScreen}
        options={{ title: 'Vehicle Scanner' }}
      />
      <Stack.Screen
        name="Diagnosis"
        component={DiagnosisScreen}
        options={{ title: 'AI Diagnosis' }}
      />
    </Stack.Navigator>
  );
}

// Auth reducer
function authReducer(prevState, action) {
  switch (action.type) {
    case 'RESTORE_TOKEN':
      return {
        ...prevState,
        userToken: action.token,
        isLoading: false,
      };
    case 'SIGN_IN':
      return {
        ...prevState,
        isSignout: false,
        userToken: action.token,
      };
    case 'SIGN_OUT':
      return {
        ...prevState,
        isSignout: true,
        userToken: null,
      };
    default:
      return prevState;
  }
}

// Main tab navigator component
function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: route.name !== 'Home' && route.name !== 'Alerts',
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: 'bold' },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.gray400,
        tabBarIcon: ({ focused }) => (
          <TabIcon name={route.name} focused={focused} />
        ),
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{
          tabBarLabel: 'Home',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Alerts"
        component={NotificationsScreen}
        options={{
          tabBarLabel: 'Alerts',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Status"
        component={FleetStatusScreen}
        options={{
          tabBarLabel: 'Fleet',
          title: 'Fleet Status',
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          tabBarLabel: 'History',
          title: 'Scan History',
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          title: 'Settings',
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [state, dispatch] = useReducer(authReducer, {
    isLoading: true,
    isSignout: false,
    userToken: null,
  });

  useEffect(() => {
    const bootstrapAsync = async () => {
      let token;
      try {
        token = await storage.getToken();
        await pushNotifications.registerForPushNotifications();
      } catch (e) {
        console.error('Failed to bootstrap app:', e);
      }
      dispatch({ type: 'RESTORE_TOKEN', token });
    };

    bootstrapAsync();
  }, []);

  const authContext = useMemo(
    () => ({
      signIn: async (email, password) => {
        try {
          const response = await api.post('/auth/login', { email, password });
          const token = response.data.token;
          await storage.setToken(token);
          dispatch({ type: 'SIGN_IN', token });
        } catch (error) {
          console.error('Sign in error:', error);
          throw error;
        }
      },
      signOut: async () => {
        await pushNotifications.unregister();
        await storage.clearToken();
        dispatch({ type: 'SIGN_OUT' });
      },
      signUp: async (email, password) => {
        const token = 'demo-token-' + Date.now();
        await storage.setToken(token);
        dispatch({ type: 'SIGN_IN', token });
      },
      demoSignIn: async () => {
        const token = 'demo-token-' + Date.now();
        await storage.setToken(token);
        dispatch({ type: 'SIGN_IN', token });
      },
    }),
    []
  );

  if (state.isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading Fox Fuel...</Text>
      </View>
    );
  }

  return (
    <AuthContext.Provider value={authContext}>
      <NavigationContainer>
        <StatusBar style="light" />
        <MainTabNavigator />
      </NavigationContainer>
    </AuthContext.Provider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
  },
});
