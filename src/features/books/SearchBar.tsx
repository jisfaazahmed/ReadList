import React from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';
import { AppIcon } from '../../components/AppIcon';
import { IconButton } from '../../components/IconButton';
import { useTheme } from '../../theme/useTheme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  isSearching?: boolean;
}

export function SearchBar({
  value,
  onChangeText,
  isSearching = false,
}: SearchBarProps) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.md,
          minHeight: theme.touchTarget.minHeight,
          paddingLeft: theme.spacing.md,
          paddingRight: value.length > 0 ? theme.spacing.xs : theme.spacing.md,
        },
      ]}
    >
      <AppIcon
        name="search"
        size={18}
        color={theme.colors.textMuted}
        style={{ marginRight: theme.spacing.sm }}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search titles, authors, or topics..."
        placeholderTextColor={theme.colors.textMuted}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel="Search books"
        style={[
          theme.typography.body,
          styles.input,
          { color: theme.colors.textPrimary },
        ]}
      />
      {isSearching ? (
        <ActivityIndicator
          size="small"
          color={theme.colors.primary}
          style={{ marginHorizontal: theme.spacing.xs }}
        />
      ) : null}
      {value.length > 0 ? (
        <IconButton
          icon="x"
          size={18}
          onPress={() => onChangeText('')}
          accessibilityLabel="Clear search query"
          color={theme.colors.textSecondary}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
});
