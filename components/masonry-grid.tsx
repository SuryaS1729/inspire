import { Spacing } from '@/constants/theme';
import React, { useMemo } from 'react';
import { Dimensions, ScrollView, StyleSheet, View } from 'react-native';

interface MasonryGridProps<T> {
  data: T[];
  renderItem: (item: T, width: number) => React.ReactNode;
  numColumns?: number;
  keyExtractor: (item: T) => string | number;
}

const SCREEN_WIDTH = Dimensions.get('window').width;

export function MasonryGrid<T>({
  data,
  renderItem,
  numColumns = 2,
  keyExtractor,
}: MasonryGridProps<T>) {
  const itemWidth = (SCREEN_WIDTH - Spacing.md * 2 - Spacing.xs * (numColumns - 1)) / numColumns;
  
  // Distribute items into columns
  const columns = useMemo(() => {
    const cols: T[][] = Array.from({ length: numColumns }, () => []);
    
    data.forEach((item, index) => {
      // Simple round-robin distribution
      cols[index % numColumns].push(item);
    });
    
    return cols;
  }, [data, numColumns]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.row}>
        {columns.map((column, colIndex) => (
          <View key={colIndex} style={styles.column}>
            {column.map((item) => (
              <View key={keyExtractor(item)}>
                {renderItem(item, itemWidth)}
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.sm,
    paddingBottom: 100, // Space for FAB
  },
  row: {
    flexDirection: 'row',
  },
  column: {
    flex: 1,
  },
});
