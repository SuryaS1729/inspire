import { AddInspirationSheet } from '@/components/add-inspiration-sheet';
import { FAB } from '@/components/fab';
import { InspirationCard } from '@/components/inspiration-card';
import { MasonryGrid } from '@/components/masonry-grid';
import { Palette, Radius, Spacing } from '@/constants/theme';
import { useCollections, useInspirations } from '@/hooks/use-database';
import { Collection, getCollection, Inspiration } from '@/lib/database';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CollectionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const collectionId = parseInt(id, 10);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const [collection, setCollection] = useState<Collection | null>(null);
  const { inspirations, loading, add } = useInspirations(collectionId);
  const { collections, add: addCollection, refresh: refreshCollections } = useCollections();
  const [showAddSheet, setShowAddSheet] = useState(false);

  useEffect(() => {
    const loadCollection = async () => {
      const data = await getCollection(collectionId);
      setCollection(data);
    };
    loadCollection();
  }, [collectionId]);

  const handleAddInspiration = async (
    targetCollectionId: number,
    type: Inspiration['type'],
    content: string,
    title?: string,
    thumbnailUri?: string,
    metadata?: object
  ) => {
    await add(targetCollectionId, type, content, title, thumbnailUri, metadata);
    await refreshCollections();
  };

  const handleCreateCollection = async (name: string, color: string) => {
    const newId = await addCollection(name, undefined, color);
    return newId;
  };

  if (!collection) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={Palette.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: collection.color }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={Palette.textPrimary} />
        </Pressable>
        <View style={styles.headerContent}>
          <Text style={styles.title}>{collection.name}</Text>
          {collection.description && (
            <Text style={styles.description}>{collection.description}</Text>
          )}
        </View>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Palette.primary} />
        </View>
      ) : inspirations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>💡</Text>
          <Text style={styles.emptyTitle}>No inspirations yet</Text>
          <Text style={styles.emptySubtitle}>
            Add your first inspiration to this collection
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
        selectedCollectionId={collectionId}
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
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  backButton: {
    marginBottom: Spacing.sm,
    marginLeft: -Spacing.xs,
    padding: Spacing.xs,
    alignSelf: 'flex-start',
  },
  headerContent: {
    marginTop: Spacing.xs,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Palette.textPrimary,
  },
  description: {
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
