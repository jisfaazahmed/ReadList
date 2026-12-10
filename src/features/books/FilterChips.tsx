import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { AppIcon } from '../../components/AppIcon';
import { useTheme } from '../../theme/useTheme';
import { BOOK_FILTERS, BookFilterId } from './bookUtils';

interface FilterChipsProps {
  selectedFilter: BookFilterId;
  onSelectFilter: (filterId: BookFilterId) => void;
}

export function FilterChips({
  selectedFilter,
  onSelectFilter,
}: FilterChipsProps) {
  const { theme } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[
        styles.container,
        { paddingHorizontal: theme.spacing.lg, gap: theme.spacing.sm },
      ]}
    >
      {BOOK_FILTERS.map(filter => {
        const isSelected = filter.id === selectedFilter;
        return (
          <Pressable
            key={filter.id}
            onPress={() => onSelectFilter(filter.id)}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${filter.label}`}
            accessibilityState={{ selected: isSelected }}
            style={({ pressed }) => [
              styles.chip,
              {
                minHeight: 44,
                paddingHorizontal: 14,
                borderRadius: theme.radii.full,
                backgroundColor: isSelected
                  ? theme.colors.primary
                  : theme.colors.surface,
                borderColor: isSelected
                  ? theme.colors.primary
                  : theme.colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            {isSelected ? (
              <AppIcon
                name="check"
                size={14}
                color={theme.colors.primaryForeground}
                style={styles.chipIcon}
              />
            ) : null}
            <Text
              style={[
                theme.typography.caption,
                styles.label,
                {
                  color: isSelected
                    ? theme.colors.primaryForeground
                    : theme.colors.textPrimary,
                },
              ]}
            >
              {filter.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  chipIcon: {
    marginRight: 6,
  },
  label: {
    fontWeight: '600',
  },
});
