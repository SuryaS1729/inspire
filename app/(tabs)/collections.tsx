import { CollectionCard } from '@/components/collection-card';
import { FAB } from '@/components/fab';
import { CollectionColors, Palette, Radius, Shadows, Spacing } from '@/constants/theme';
import { useCollections } from '@/hooks/use-database';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CollectionsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { collections, loading, add, update, remove } = useCollections();
  
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(CollectionColors[0]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setColor(CollectionColors[0]);
    setEditingId(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEdit = (collection: typeof collections[0]) => {
    setEditingId(collection.id);
    setName(collection.name);
    setDescription(collection.description || '');
    setColor(collection.color);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a collection name');
      return;
    }

    try {
      if (editingId) {
        await update(editingId, name.trim(), description.trim() || undefined, color);
      } else {
        await add(name.trim(), description.trim() || undefined, color);
      }
      setShowModal(false);
      resetForm();
    } catch (e) {
      Alert.alert('Error', 'Failed to save collection');
    }
  };

  const handleDelete = (id: number, name: string) => {
    Alert.alert(
      'Delete Collection',
      `Are you sure you want to delete "${name}"? All inspirations in this collection will be deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => remove(id),
        },
      ]
    );
  };

  const handleCollectionPress = (id: number) => {
    router.push(`/collection/${id}`);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Collections</Text>
        <Text style={styles.subtitle}>Organize your inspirations</Text>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Palette.primary} />
        </View>
      ) : collections.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📁</Text>
          <Text style={styles.emptyTitle}>No collections yet</Text>
          <Text style={styles.emptySubtitle}>
            Create a collection to start organizing your inspirations
          </Text>
        </View>
      ) : (
        <FlatList
          data={collections}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <CollectionCard
              collection={item}
              onPress={() => handleCollectionPress(item.id)}
              onLongPress={() => {
                Alert.alert(item.name, 'What would you like to do?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Edit', onPress: () => handleOpenEdit(item) },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => handleDelete(item.id, item.name),
                  },
                ]);
              }}
            />
          )}
        />
      )}

      {/* FAB */}
      <FAB onPress={handleOpenCreate} />

      {/* Create/Edit Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingId ? 'Edit Collection' : 'New Collection'}
            </Text>
            <Pressable onPress={() => setShowModal(false)} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={Palette.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Collection name"
              value={name}
              onChangeText={setName}
              placeholderTextColor={Palette.textMuted}
            />

            <Text style={styles.label}>Description (optional)</Text>
            <TextInput
              style={[styles.input, styles.descriptionInput]}
              placeholder="What's this collection about?"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
              placeholderTextColor={Palette.textMuted}
            />

            <Text style={styles.label}>Color</Text>
            <View style={styles.colorPicker}>
              {CollectionColors.map((c) => (
                <Pressable
                  key={c}
                  style={[
                    styles.colorOption,
                    { backgroundColor: c },
                    color === c && styles.colorSelected,
                  ]}
                  onPress={() => setColor(c)}
                />
              ))}
            </View>

            <Pressable style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>
                {editingId ? 'Save Changes' : 'Create Collection'}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>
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
  grid: {
    padding: Spacing.sm,
    paddingBottom: 100,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Palette.textPrimary,
  },
  closeButton: {
    padding: Spacing.xs,
  },
  modalContent: {
    flex: 1,
    padding: Spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: Palette.cardBackground,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    fontSize: 16,
    color: Palette.textPrimary,
    borderWidth: 1,
    borderColor: Palette.border,
    marginBottom: Spacing.lg,
  },
  descriptionInput: {
    height: 100,
    paddingTop: Spacing.md,
  },
  colorPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    ...Shadows.sm,
  },
  colorSelected: {
    borderWidth: 3,
    borderColor: Palette.primary,
  },
  saveButton: {
    backgroundColor: Palette.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
