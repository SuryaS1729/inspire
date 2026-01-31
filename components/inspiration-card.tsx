import { Palette, Radius, Shadows, Spacing } from '@/constants/theme';
import { Inspiration } from '@/lib/database';
import { getYouTubeThumbnail, getYouTubeVideoId } from '@/lib/media-utils';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface InspirationCardProps {
  inspiration: Inspiration;
  onPress: () => void;
  onLongPress?: () => void;
  width: number;
}

const ICON_MAP: Record<Inspiration['type'], keyof typeof Ionicons.glyphMap> = {
  photo: 'image-outline',
  video: 'videocam-outline',
  youtube: 'logo-youtube',
  spotify: 'musical-notes-outline',
  article: 'link-outline',
  note: 'document-text-outline',
};

const COLOR_MAP: Record<Inspiration['type'], string> = {
  photo: Palette.mint,
  video: Palette.peach,
  youtube: '#FF0000',
  spotify: '#1DB954',
  article: Palette.sky,
  note: Palette.lemon,
};

export function InspirationCard({ inspiration, onPress, onLongPress, width }: InspirationCardProps) {
  const hasImage = inspiration.type === 'photo' || inspiration.type === 'video' || inspiration.type === 'youtube';
  
  // Calculate dynamic height based on type
  const getHeight = () => {
    switch (inspiration.type) {
      case 'photo':
      case 'video':
        return width * 1.2; // Taller for photos/videos
      case 'youtube':
        return width * 0.75; // 16:9 ratio
      case 'note':
        return 120;
      default:
        return 100;
    }
  };

  const getThumbnail = () => {
    if (inspiration.thumbnail_uri) return inspiration.thumbnail_uri;
    if (inspiration.type === 'youtube') {
      const videoId = getYouTubeVideoId(inspiration.content);
      if (videoId) return getYouTubeThumbnail(videoId);
    }
    if (inspiration.type === 'photo' || inspiration.type === 'video') {
      return inspiration.content;
    }
    return null;
  };

  const thumbnail = getThumbnail();
  const height = getHeight();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { width, height },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      {thumbnail ? (
        <Image
          source={{ uri: thumbnail }}
          style={styles.image}
          contentFit="cover"
        />
      ) : (
        <View style={[styles.placeholder, { backgroundColor: COLOR_MAP[inspiration.type] }]}>
          <Ionicons
            name={ICON_MAP[inspiration.type]}
            size={32}
            color={inspiration.type === 'youtube' || inspiration.type === 'spotify' ? '#FFFFFF' : Palette.textPrimary}
          />
        </View>
      )}
      
      {/* Type badge */}
      <View style={[styles.badge, { backgroundColor: COLOR_MAP[inspiration.type] }]}>
        <Ionicons
          name={ICON_MAP[inspiration.type]}
          size={14}
          color={inspiration.type === 'youtube' || inspiration.type === 'spotify' ? '#FFFFFF' : Palette.textPrimary}
        />
      </View>
      
      {/* Title/Content preview for notes and articles */}
      {(inspiration.type === 'note' || inspiration.type === 'article') && (
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>
            {inspiration.title || inspiration.content}
          </Text>
          {inspiration.type === 'article' && (
            <Text style={styles.url} numberOfLines={1}>
              {inspiration.content}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: Spacing.xs,
    borderRadius: Radius.md,
    backgroundColor: Palette.cardBackground,
    overflow: 'hidden',
    ...Shadows.md,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 28,
    height: 28,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
  },
  content: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: Palette.textPrimary,
  },
  url: {
    fontSize: 12,
    color: Palette.textMuted,
    marginTop: 2,
  },
});
