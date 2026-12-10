import React, { useEffect, useMemo } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { StateView } from '../components/StateView';
import { bootstrapAuth } from '../features/auth/authSlice';
import { hydrateFavourites } from '../features/favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { hydrateTheme } from '../theme/themeSlice';
import { useTheme } from '../theme/useTheme';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { theme, isDark } = useTheme();
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const isBootstrapping = useAppSelector(state => state.auth.isBootstrapping);

  useEffect(() => {
    dispatch(hydrateTheme());
    dispatch(hydrateFavourites());
    dispatch(bootstrapAuth());
  }, [dispatch]);

  const navigationTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
        notification: theme.colors.primary,
      },
    };
  }, [isDark, theme]);

  if (isBootstrapping) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <StateView
          mode="loading"
          title="Starting ReadList"
          message="Restoring your session and reading list..."
        />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
  },
});
