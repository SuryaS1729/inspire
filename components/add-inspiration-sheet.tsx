import { CollectionColors, Palette, Radius, Shadows, Spacing } from '@/constants/theme';
import { Collection, Inspiration } from '@/lib/database';
import { getYouTubeThumbnail, getYouTubeVideoId, isSpotifyUrl, isYouTubeUrl } from '@/lib/media-utils';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

interface AddInspirationSheetProps {
  visible: boolean;
  onClose: () => void;
  collections: Collection[];
  selectedCollectionId?: number;
  onAdd: (
    collectionId: number,
    type: Inspiration['type'],
    content: string,
    title?: string,
    thumbnailUri?: string,
    metadata?: object
  ) => Promise<void>;
  onCreateCollection: (name: string, color: string) => Promise<number>;
}

type InspirationTab = 'media' | 'link' | 'note';

const MEDIA_OPTIONS = [
  { type: 'photo' as const, icon: 'image-outline' as const, label: 'Photo', source: 'gallery' },
  { type: 'photo' as const, icon: 'camera-outline' as const, label: 'Camera', source: 'camera' },
  { type: 'video' as const, icon: 'videocam-outline' as const, label: 'Video', source: 'gallery' },
];

export function AddInspirationSheet({
  visible,
  onClose,
  collections,
  selectedCollectionId,
  onAdd,
  onCreateCollection,
}: AddInspirationSheetProps) {
  const [activeTab, setActiveTab] = useState<InspirationTab>('media');
  const [selectedCollection, setSelectedCollection] = useState<number | null>(
    selectedCollectionId ?? null
  );
  const [linkUrl, setLinkUrl] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [showNewCollection, setShowNewCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionColor, setNewCollectionColor] = useState(CollectionColors[0]);
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setActiveTab('media');
    setLinkUrl('');
    setNoteText('');
    setNoteTitle('');
    setShowNewCollection(false);
    setNewCollectionName('');
    setNewCollectionColor(CollectionColors[0]);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleCreateCollection = async () => {
    if (!newCollectionName.trim()) {
      Alert.alert('Error', 'Please enter a collection name');
      return;
    }
    setLoading(true);
    try {
      const id = await onCreateCollection(newCollectionName.trim(), newCollectionColor);
      setSelectedCollection(id);
      setShowNewCollection(false);
      setNewCollectionName('');
    } catch (e) {
      Alert.alert('Error', 'Failed to create collection');
    } finally {
      setLoading(false);
    }
  };

  const handlePickMedia = async (type: 'photo' | 'video', source: 'gallery' | 'camera') => {
    if (selectedCollection === null) {
      Alert.alert('Select Collection', 'Please select a collection first');
      return;
    }

    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: type === 'photo' ? ImagePicker.MediaType.Images : ImagePicker.MediaType.Videos,
      quality: 0.8,
      allowsMultipleSelection: false,
    };

    let result;
    if (source === 'camera') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Required', 'Camera access is needed to take photos');
        return;
      }
      result = await ImagePicker.launchCameraAsync(options);
    } else {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Required', 'Gallery access is needed to pick photos');
        return;
      }
      result = await ImagePicker.launchImageLibraryAsync(options);
    }

    if (!result.canceled && result.assets[0]) {
      setLoading(true);
      try {
        await onAdd(
          selectedCollection,
          type,
          result.assets[0].uri,
          undefined,
          result.assets[0].uri
        );
        handleClose();
      } catch (e) {
        Alert.alert('Error', 'Failed to save inspiration');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleAddLink = async () => {
    if (selectedCollection === null) {
      Alert.alert('Select Collection', 'Please select a collection first');
      return;
    }
    if (!linkUrl.trim()) {
      Alert.alert('Error', 'Please enter a URL');
      return;
    }

    setLoading(true);
    try {
      let type: Inspiration['type'] = 'article';
      let thumbnailUri: string | undefined;

      if (isYouTubeUrl(linkUrl)) {
        type = 'youtube';
        const videoId = getYouTubeVideoId(linkUrl);
        if (videoId) {
          thumbnailUri = getYouTubeThumbnail(videoId);
        }
      } else if (isSpotifyUrl(linkUrl)) {
        type = 'spotify';
      }

      await onAdd(selectedCollection, type, linkUrl.trim(), undefined, thumbnailUri);
      handleClose();
    } catch (e) {
      Alert.alert('Error', 'Failed to save link');
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (selectedCollection === null) {
      Alert.alert('Select Collection', 'Please select a collection first');
      return;
    }
    if (!noteText.trim()) {
      Alert.alert('Error', 'Please enter some text');
      return;
    }

    setLoading(true);
    try {
      await onAdd(selectedCollection, 'note', noteText.trim(), noteTitle.trim() || undefined);
      handleClose();
    } catch (e) {
      Alert.alert('Error', 'Failed to save note');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Add Inspiration</Text>
          <Pressable onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={Palette.textPrimary} />
          </Pressable>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Collection Selector */}
          <Text style={styles.sectionTitle}>Save to Collection</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.collectionsRow}
          >
            {collections.map((collection) => (
              <Pressable
                key={collection.id}
                style={[
                  styles.collectionChip,
                  { backgroundColor: collection.color },
                  selectedCollection === collection.id && styles.collectionChipSelected,
                ]}
                onPress={() => setSelectedCollection(collection.id)}
              >
                <Text style={styles.collectionChipText}>{collection.name}</Text>
              </Pressable>
            ))}
            <Pressable
              style={styles.newCollectionChip}
              onPress={() => setShowNewCollection(true)}
            >
              <Ionicons name="add" size={18} color={Palette.primary} />
              <Text style={styles.newCollectionText}>New</Text>
            </Pressable>
          </ScrollView>

          {/* New Collection Form */}
          {showNewCollection && (
            <View style={styles.newCollectionForm}>
              <TextInput
                style={styles.input}
                placeholder="Collection name"
                value={newCollectionName}
                onChangeText={setNewCollectionName}
                placeholderTextColor={Palette.textMuted}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.colorPicker}
              >
                {CollectionColors.map((color) => (
                  <Pressable
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      newCollectionColor === color && styles.colorSelected,
                    ]}
                    onPress={() => setNewCollectionColor(color)}
                  />
                ))}
              </ScrollView>
              <Pressable
                style={[styles.createButton, loading && styles.buttonDisabled]}
                onPress={handleCreateCollection}
                disabled={loading}
              >
                <Text style={styles.createButtonText}>Create Collection</Text>
              </Pressable>
            </View>
          )}

          {/* Type Tabs */}
          <View style={styles.tabs}>
            {(['media', 'link', 'note'] as InspirationTab[]).map((tab) => (
              <Pressable
                key={tab}
                style={[styles.tab, activeTab === tab && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Ionicons
                  name={
                    tab === 'media'
                      ? 'image-outline'
                      : tab === 'link'
                      ? 'link-outline'
                      : 'document-text-outline'
                  }
                  size={20}
                  color={activeTab === tab ? Palette.primary : Palette.textMuted}
                />
                <Text
                  style={[styles.tabText, activeTab === tab && styles.tabTextActive]}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Tab Content */}
          {activeTab === 'media' && (
            <View style={styles.mediaGrid}>
              {MEDIA_OPTIONS.map((option, index) => (
                <Pressable
                  key={index}
                  style={({ pressed }) => [
                    styles.mediaOption,
                    pressed && styles.mediaOptionPressed,
                  ]}
                  onPress={() => handlePickMedia(option.type, option.source as 'gallery' | 'camera')}
                  disabled={loading}
                >
                  <Ionicons name={option.icon} size={32} color={Palette.primary} />
                  <Text style={styles.mediaLabel}>{option.label}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {activeTab === 'link' && (
            <View style={styles.linkForm}>
              <TextInput
                style={styles.input}
                placeholder="Paste YouTube, Spotify, or article URL"
                value={linkUrl}
                onChangeText={setLinkUrl}
                autoCapitalize="none"
                keyboardType="url"
                placeholderTextColor={Palette.textMuted}
              />
              <Pressable
                style={[styles.addButton, loading && styles.buttonDisabled]}
                onPress={handleAddLink}
                disabled={loading}
              >
                <Text style={styles.addButtonText}>Add Link</Text>
              </Pressable>
            </View>
          )}

          {activeTab === 'note' && (
            <View style={styles.noteForm}>
              <TextInput
                style={styles.input}
                placeholder="Title (optional)"
                value={noteTitle}
                onChangeText={setNoteTitle}
                placeholderTextColor={Palette.textMuted}
              />
              <TextInput
                style={[styles.input, styles.noteInput]}
                placeholder="Write your inspiration..."
                value={noteText}
                onChangeText={setNoteText}
                multiline
                textAlignVertical="top"
                placeholderTextColor={Palette.textMuted}
              />
              <Pressable
                style={[styles.addButton, loading && styles.buttonDisabled]}
                onPress={handleAddNote}
                disabled={loading}
              >
                <Text style={styles.addButtonText}>Save Note</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: Palette.textPrimary,
  },
  closeButton: {
    padding: Spacing.xs,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  collectionsRow: {
    paddingVertical: Spacing.xs,
    gap: Spacing.sm,
    flexDirection: 'row',
  },
  collectionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    marginRight: Spacing.sm,
  },
  collectionChipSelected: {
    borderWidth: 2,
    borderColor: Palette.primary,
  },
  collectionChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: Palette.textPrimary,
  },
  newCollectionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Palette.primary,
    borderStyle: 'dashed',
    gap: 4,
  },
  newCollectionText: {
    fontSize: 14,
    fontWeight: '500',
    color: Palette.primary,
  },
  newCollectionForm: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Palette.cardBackground,
    borderRadius: Radius.md,
    ...Shadows.sm,
  },
  input: {
    backgroundColor: Palette.background,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    fontSize: 16,
    color: Palette.textPrimary,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  colorPicker: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    marginRight: Spacing.sm,
  },
  colorSelected: {
    borderWidth: 3,
    borderColor: Palette.primary,
  },
  createButton: {
    marginTop: Spacing.md,
    backgroundColor: Palette.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  tabs: {
    flexDirection: 'row',
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
    backgroundColor: Palette.cardBackground,
    borderRadius: Radius.md,
    padding: Spacing.xs,
    ...Shadows.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
    borderRadius: Radius.sm,
  },
  tabActive: {
    backgroundColor: Palette.primaryLight,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: Palette.textMuted,
  },
  tabTextActive: {
    color: Palette.primary,
  },
  mediaGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  mediaOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    backgroundColor: Palette.cardBackground,
    borderRadius: Radius.md,
    ...Shadows.sm,
  },
  mediaOptionPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  mediaLabel: {
    marginTop: Spacing.sm,
    fontSize: 14,
    fontWeight: '500',
    color: Palette.textSecondary,
  },
  linkForm: {
    gap: Spacing.md,
  },
  noteForm: {
    gap: Spacing.md,
  },
  noteInput: {
    height: 150,
    paddingTop: Spacing.md,
  },
  addButton: {
    backgroundColor: Palette.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
