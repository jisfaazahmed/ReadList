import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { AppButton } from './AppButton';
import { AppIcon, FeatherIconName } from './AppIcon';

interface StateViewProps {
  mode: 'loading' | 'error' | 'empty';
  title: string;
  message?: string;
  icon?: FeatherIconName;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateView({
  mode,
  title,
  message,
  icon,
  actionLabel,
  onAction,
}: StateViewProps) {
  const { theme } = useTheme();

  const resolvedIcon: FeatherIconName =
    icon ??
    (mode === 'error'
      ? 'alert-circle'
      : mode === 'empty'
        ? 'book-open'
        : 'loader');

  const iconBg =
    mode === 'error' ? theme.colors.dangerSoft : theme.colors.accentSoft;
  const iconColor =
    mode === 'error' ? theme.colors.danger : theme.colors.primary;

  return (
    <View
      style={[
        styles.container,
        { paddingHorizontal: theme.spacing.xl, paddingVertical: theme.spacing.xxl },
      ]}
    >
      {mode === 'loading' ? (
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
          style={{ marginBottom: theme.spacing.lg }}
        />
      ) : (
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: iconBg,
              borderRadius: theme.radii.full,
              marginBottom: theme.spacing.lg,
            },
          ]}
        >
          <AppIcon name={resolvedIcon} size={28} color={iconColor} />
        </View>
      )}

      <Text
        style={[
          theme.typography.title,
          styles.title,
          { color: theme.colors.textPrimary, marginBottom: theme.spacing.sm },
        ]}
      >
        {title}
      </Text>

      {message ? (
        <Text
          style={[
            theme.typography.body,
            styles.message,
            {
              color: theme.colors.textSecondary,
            },
            actionLabel && onAction ? styles.messageSpacing : null,
          ]}
        >
          {message}
        </Text>
      ) : null}

      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          onPress={onAction}
          variant={mode === 'error' ? 'primary' : 'secondary'}
          icon={mode === 'error' ? 'refresh-cw' : 'rotate-ccw'}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    maxWidth: 320,
  },
  messageSpacing: {
    marginBottom: 16,
  },
});
