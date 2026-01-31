import { Palette, Radius, Shadows, Spacing } from '@/constants/theme';
import { Collection } from '@/lib/database';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface CollectionCardProps {
  collection: Collection;
  onPress: () => void;
  onLongPress?: () => void;
}

export function CollectionCard({ collection, onPress, onLongPress }: CollectionCardProps) {
  const count = collection.inspiration_count ?? 0;
  
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: collection.color || Palette.lavender },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <View style={styles.iconContainer}>
        <Ionicons name="folder-outline" size={32} color={Palette.textPrimary} />
      </View>
      <Text style={styles.name} numberOfLines={2}>
        {collection.name}
      </Text>
      <Text style={styles.count}>
        {count} {count === 1 ? 'inspiration' : 'inspirations'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    minHeight: 140,
    ...Shadows.sm,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  iconContainer: {
    marginBottom: Spacing.md,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: Palette.textPrimary,
    marginBottom: Spacing.xs,
  },
  count: {
    fontSize: 13,
    color: Palette.textSecondary,
  },
});
