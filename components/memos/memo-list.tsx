/**
 * Memo list column. Mounted by the index route on a narrow window,
 * and by the memos layout as the left pane on a wide window.
 */

import {
  FilterDrawer,
  FloatingActionBar,
  RecommendationSection,
  SearchHeader,
  SidebarDrawer,
} from "@/components/memos";
import { MemoItem } from "@/components/memos/memo-item";
import { useTheme } from "@/hooks/use-theme";
import CategoryService from "@/services/category-service";
import FilterService from "@/services/filter-service";
import MemoService from "@/services/memo-service";
import TagService from "@/services/tag-service";
import type { Memo } from "@/types/memo";
import { selectedMemoIdFromPath } from "@/utils/window-layout";
import { MaterialIcons } from "@expo/vector-icons";
import { useService, view } from "@rabjs/react";
import { usePathname, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const MemosListContent = () => {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const selectedMemoId = selectedMemoIdFromPath(pathname);
  const memoService = useService(MemoService);
  const categoryService = useService(CategoryService);
  const filterService = useService(FilterService);
  const tagService = useService(TagService);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [filterDrawerVisible, setFilterDrawerVisible] = useState(false);

  const handleOpenFilterDrawer = useCallback(() => {
    setFilterDrawerVisible(true);
    categoryService.fetchCategories();
    tagService.fetchTags();
  }, [categoryService, tagService]);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const flatListRef = React.useRef<FlatList>(null);

  useEffect(() => {
    memoService.refreshMemos();
    categoryService.initialize();
    filterService.loadFilterPrefs();
    tagService.fetchTags();
  }, [memoService, categoryService, filterService, tagService]);

  useEffect(() => {
    if (filterService.initialized) {
      memoService.refreshMemos();
    }
  }, [
    filterService.selectedCategoryId,
    filterService.selectedTags,
    filterService.sortField,
    filterService.sortOrder,
    filterService.initialized,
    memoService,
  ]);

  const renderEmpty = () => {
    return (
      <View style={styles.emptyContainer}>
        <Text
          style={[styles.emptyText, { color: theme.colors.foregroundTertiary }]}
        >
          暂无备忘录
        </Text>
        <Text
          style={[
            styles.emptySubText,
            { color: theme.colors.foregroundSecondary },
          ]}
        >
          下拉刷新或创建新的备忘录
        </Text>
      </View>
    );
  };

  const handleScroll = useCallback((event: { nativeEvent: { contentOffset: { y: number } } }) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    setShowScrollToTop(offsetY > 300);
  }, []);

  const handleScrollToTop = useCallback(() => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const handleMemoPress = useCallback(
    (memoId: string) => {
      router.push(`/(memos)/${memoId}`);
    },
    [router],
  );

  const renderItem = ({ item }: { item: Memo }) => (
    <MemoItem
      memo={item}
      onPress={handleMemoPress}
      selected={item.memoId === selectedMemoId}
    />
  );

  const renderFooter = () => {
    if (memoService.memos.length === 0) {
      return null;
    }

    if (memoService.loading) {
      return (
        <View style={styles.footer}>
          <ActivityIndicator color={theme.colors.info} />
        </View>
      );
    }

    return null;
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SearchHeader
        onDrawerToggle={() => setDrawerVisible(!drawerVisible)}
        onFilterPress={handleOpenFilterDrawer}
      />

      <SidebarDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      />

      <FilterDrawer
        visible={filterDrawerVisible}
        onClose={() => setFilterDrawerVisible(false)}
        categories={categoryService.categories}
        selectedCategoryId={filterService.selectedCategoryId}
        onSelectCategory={filterService.setSelectedCategory}
        tags={tagService.tags}
        selectedTagIds={filterService.selectedTags}
        onToggleTag={filterService.toggleTag}
        sortField={filterService.sortField}
        sortOrder={filterService.sortOrder}
        onChangeSort={filterService.setSortOption}
      />

      <FlatList
        ref={flatListRef}
        data={memoService.memos}
        renderItem={renderItem}
        keyExtractor={(item) => item.memoId}
        ListHeaderComponent={<RecommendationSection />}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl
            refreshing={memoService.loading && memoService.currentPage === 1}
            onRefresh={memoService.refreshMemos}
            tintColor={theme.colors.info}
          />
        }
        onEndReached={memoService.loadNextPage}
        onEndReachedThreshold={0.5}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        scrollEnabled={true}
        contentContainerStyle={{ paddingBottom: 120 }}
      />

      {showScrollToTop && (
        <TouchableOpacity
          style={[
            styles.scrollToTopButton,
            { backgroundColor: theme.colors.primary },
          ]}
          onPress={handleScrollToTop}
          activeOpacity={0.8}
        >
          <MaterialIcons name="arrow-upward" size={24} color="#fff" />
        </TouchableOpacity>
      )}

      <FloatingActionBar />

      {memoService.error && (
        <View
          style={[
            styles.errorContainer,
            { backgroundColor: theme.colors.destructive },
          ]}
        >
          <Text style={styles.errorText}>{memoService.error}</Text>
        </View>
      )}
    </View>
  );
};

export default view(MemosListContent);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
  },
  footer: {
    paddingVertical: 16,
    alignItems: "center",
  },
  errorContainer: {
    position: "absolute",
    bottom: 100,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorText: {
    fontSize: 14,
    textAlign: "center",
    color: "#fff",
  },
  scrollToTopButton: {
    position: "absolute",
    bottom: 100,
    right: 16,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 100,
  },
});
