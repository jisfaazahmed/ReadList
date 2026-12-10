import React from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { AppIcon, FeatherIconName } from './AppIcon';

interface IconButtonProps {
  icon: FeatherIconName;
  onPress: () => void;
  accessibilityLabel: string;
  color?: string;
  size?: number;
  backgroundColor?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  color,
  size = 20,
  backgroundColor = 'transparent',
  disabled = false,
  style,
}: IconButtonProps) {
  const { theme } = useTheme();
  const iconColor = color ?? theme.colors.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        {
          minWidth: theme.touchTarget.minWidth,
          minHeight: theme.touchTarget.minHeight,
          borderRadius: theme.radii.full,
          backgroundColor,
          opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        },
        style,
      ]}
    >
      <AppIcon name={icon} size={size} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
