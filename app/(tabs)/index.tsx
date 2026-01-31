import { AddInspirationSheet } from '@/components/add-inspiration-sheet';
import { FAB } from '@/components/fab';
import { InspirationCard } from '@/components/inspiration-card';
import { MasonryGrid } from '@/components/masonry-grid';
import { Palette, Spacing } from '@/constants/theme';
import { useCollections, useInspirations } from '@/hooks/use-database';
import { Inspiration } from '@/lib/database';
import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { inspirations, loading, refresh, add } = useInspirations();
  const { collections, add: addCollection, refresh: refreshCollections } = useCollections();
  const [showAddSheet, setShowAddSheet] = useState(false);

  const handleAddInspiration = async (
    collectionId: number,
    type: Inspiration['type'],
    content: string,
    title?: string,
    thumbnailUri?: string,
    metadata?: object
  ) => {
    await add(collectionId, type, content, title, thumbnailUri, metadata);
    await refreshCollections();
  };

  const handleCreateCollection = async (name: string, color: string) => {
    const id = await addCollection(name, undefined, color);
    return id;
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Inspire</Text>
        <Text style={styles.subtitle}>Your creative collection</Text>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Palette.primary} />
        </View>
      ) : inspirations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>✨</Text>
          <Text style={styles.emptyTitle}>No inspirations yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap the + button to add your first inspiration
          </Text>
        </View>
      ) : (
        <MasonryGrid
          data={inspirations}
          keyExtractor={(item) => item.id}
          renderItem={(item, width) => (
            <InspirationCard
              inspiration={item}
              width={width}
              onPress={() => {
                // TODO: Open detail view
              }}
            />
          )}
        />
      )}

      {/* FAB */}
      <FAB onPress={() => setShowAddSheet(true)} />

      {/* Add Inspiration Sheet */}
      <AddInspirationSheet
        visible={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        collections={collections}
        onAdd={handleAddInspiration}
        onCreateCollection={handleCreateCollection}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: Palette.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: Palette.textSecondary,
    marginTop: Spacing.xs,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Palette.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: 16,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
});
