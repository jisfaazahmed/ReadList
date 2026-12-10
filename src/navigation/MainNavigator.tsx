import React, { useCallback } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppIcon } from '../components/AppIcon';
import { IconButton } from '../components/IconButton';
import { logoutUser } from '../features/auth/authSlice';
import { BookDetailsScreen } from '../features/books/BookDetailsScreen';
import { HomeScreen } from '../features/books/HomeScreen';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { selectFavourites } from '../features/favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useTheme } from '../theme/useTheme';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
} from './types';

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function HeaderActions() {
  const { theme, isDark, toggleTheme } = useTheme();
  const dispatch = useAppDispatch();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of ReadList?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          dispatch(logoutUser());
        },
      },
    ]);
  };

  return (
    <View style={styles.headerActions}>
      <IconButton
        icon={isDark ? 'sun' : 'moon'}
        onPress={toggleTheme}
        accessibilityLabel={
          isDark ? 'Switch to light mode' : 'Switch to dark mode'
        }
        color={theme.colors.textPrimary}
      />
      <IconButton
        icon="log-out"
        onPress={handleLogout}
        accessibilityLabel="Sign out"
        color={theme.colors.danger}
      />
    </View>
  );
}

function HeaderTitle({ subtitle }: { subtitle: string }) {
  const { theme } = useTheme();
  const user = useAppSelector(state => state.auth.user);
  const greeting = user?.firstName ? `Hi, ${user.firstName}` : subtitle;

  return (
    <View>
      <Text
        style={[theme.typography.title, { color: theme.colors.textPrimary }]}
      >
        ReadList
      </Text>
      <Text
        style={[
          theme.typography.caption,
          { color: theme.colors.textSecondary },
        ]}
      >
        {greeting}
      </Text>
    </View>
  );
}

function renderHomeHeaderTitle() {
  return <HeaderTitle subtitle="Discover Books" />;
}

function renderFavouritesHeaderTitle() {
  return <HeaderTitle subtitle="Saved Reading List" />;
}

function renderHeaderActions() {
  return <HeaderActions />;
}

function HomeStackNavigator() {
  const { theme } = useTheme();

  return (
    <HomeStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerShadowVisible: false,
      }}
    >
      <HomeStack.Screen
        name="BookList"
        component={HomeScreen}
        options={{
          headerTitle: renderHomeHeaderTitle,
          headerRight: renderHeaderActions,
        }}
      />
      <HomeStack.Screen
        name="BookDetails"
        component={BookDetailsScreen}
        options={{
          title: 'Book Details',
        }}
      />
    </HomeStack.Navigator>
  );
}

function FavouritesStackNavigator() {
  const { theme } = useTheme();

  return (
    <FavouritesStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerShadowVisible: false,
      }}
    >
      <FavouritesStack.Screen
        name="FavouritesList"
        component={FavouritesScreen}
        options={{
          headerTitle: renderFavouritesHeaderTitle,
          headerRight: renderHeaderActions,
        }}
      />
      <FavouritesStack.Screen
        name="BookDetails"
        component={BookDetailsScreen}
        options={{
          title: 'Book Details',
        }}
      />
    </FavouritesStack.Navigator>
  );
}

export function MainNavigator() {
  const { theme } = useTheme();
  const favouritesCount = useAppSelector(selectFavourites).length;

  const renderHomeTabIcon = useCallback(
    ({ color, size }: { color: string; size: number }) => (
      <AppIcon name="book-open" color={color} size={size} />
    ),
    [],
  );

  const renderFavouritesTabIcon = useCallback(
    ({ color, size }: { color: string; size: number }) => (
      <AppIcon name="heart" color={color} size={size} />
    ),
    [],
  );

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          minHeight: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          title: 'Discover',
          tabBarIcon: renderHomeTabIcon,
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStackNavigator}
        options={{
          title: 'Favourites',
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.primary,
            color: theme.colors.primaryForeground,
          },
          tabBarIcon: renderFavouritesTabIcon,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
