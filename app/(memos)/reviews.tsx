/**
 * Review history. Today is the default day. Earlier days stay on this screen.
 */

import { ContentColumn } from '@/components/layout/content-column';
import { MemoItem } from '@/components/memos/memo-item';
import { useTheme } from '@/hooks/use-theme';
import { clockLabel, dayLabel, localDay } from '@/lib/review-day';
import CategoryService from '@/services/category-service';
import ReviewHistoryService from '@/services/review-history.service';
import { MaterialIcons } from '@expo/vector-icons';
import { bindServices, useService, view } from '@rabjs/react';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ReviewsContent = view(() => {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const history = useService(ReviewHistoryService);
  const categoryService = useService(CategoryService);
  const today = localDay();
  const atToday = history.selectedDay >= today;

  useEffect(() => {
    void history.load(localDay());
    if (categoryService.categories.length === 0) {
      void categoryService.fetchCategories().catch(() => undefined);
    }
  }, [history, categoryService]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ContentColumn style={{ paddingTop: insets.top }}>
        <View style={[styles.header, { backgroundColor: theme.colors.background }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={24} color={theme.colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.foreground }]}>复习</Text>
        </View>

        <View style={styles.dayBanner}>
          <View
            style={[
              styles.dayCard,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <TouchableOpacity
              style={styles.dayButton}
              onPress={() => void history.shift(-1)}
              accessibilityLabel="前一天"
            >
              <MaterialIcons name="chevron-left" size={22} color={theme.colors.foreground} />
            </TouchableOpacity>
            <View style={styles.dayLabelWrap}>
              <Text style={[styles.dayLabel, { color: theme.colors.foreground }]}>
                {dayLabel(history.selectedDay, today)}
              </Text>
              <Text style={[styles.dayCount, { color: theme.colors.foregroundSecondary }]}>
                {history.loading ? '加载中' : `${history.cards.length} 张`}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.dayButton}
              onPress={() => void history.shift(1)}
              disabled={atToday}
              accessibilityLabel="后一天"
            >
              <MaterialIcons
                name="chevron-right"
                size={22}
                color={atToday ? theme.colors.foregroundTertiary : theme.colors.foreground}
              />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {history.loading ? (
            <ActivityIndicator color={theme.colors.primary} style={styles.status} />
          ) : null}
          {!history.loading && history.error ? (
            <TouchableOpacity onPress={() => void history.load()}>
              <Text style={[styles.statusText, { color: theme.colors.destructive }]}>
                {history.error}，点此重试
              </Text>
            </TouchableOpacity>
          ) : null}
          {!history.loading && !history.error && history.cards.length === 0 ? (
            <Text style={[styles.statusText, { color: theme.colors.foregroundSecondary }]}>
              这一天没有复习卡片
            </Text>
          ) : null}
          {!history.loading && history.items.map(({ card, memo }) => {
            const reviewed = card.status === 'reviewed' && card.reviewedAt;
            const badge = reviewed
              ? `已复习 ${clockLabel(card.reviewedAt!)}`
              : atToday
                ? '待复习'
                : '复习';
            return (
              <View key={card.memoId}>
                <Text
                  style={[
                    styles.statusLabel,
                    {
                      color: reviewed ? theme.colors.primary : theme.colors.foregroundTertiary,
                    },
                  ]}
                >
                  {badge}
                </Text>
                <MemoItem
                  memo={memo}
                  onPress={(memoId) => router.push(`/(memos)/${memoId}`)}
                />
              </View>
            );
          })}
        </ScrollView>
      </ContentColumn>
    </View>
  );
});

export default bindServices(ReviewsContent, [ReviewHistoryService]);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  dayBanner: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  dayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  dayButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabelWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  dayCount: {
    marginLeft: 6,
    fontSize: 13,
  },
  list: {
    paddingBottom: 32,
  },
  status: {
    marginTop: 32,
  },
  statusText: {
    marginTop: 32,
    textAlign: 'center',
    fontSize: 15,
  },
  statusLabel: {
    marginHorizontal: 12,
    marginTop: 8,
    fontSize: 12,
  },
});
