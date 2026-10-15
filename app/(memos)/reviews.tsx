/**
 * Review history. Today is the default day. Earlier days stay on this screen.
 */

import { ContentColumn } from '@/components/layout/content-column';
import { useTheme } from '@/hooks/use-theme';
import { clockLabel, dayLabel, localDay } from '@/lib/review-day';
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
  const today = localDay();
  const atToday = history.selectedDay >= today;

  useEffect(() => {
    void history.load(localDay());
  }, [history]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ContentColumn style={{ paddingTop: insets.top }}>
        <View
          style={[
            styles.header,
            {
              backgroundColor: theme.colors.background,
              borderBottomColor: theme.colors.border,
            },
          ]}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={24} color={theme.colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.foreground }]}>复习</Text>
          <View style={styles.backButton} />
        </View>

        <View style={styles.dayRow}>
          <TouchableOpacity
            style={styles.dayButton}
            onPress={() => void history.shift(-1)}
            accessibilityLabel="前一天"
          >
            <MaterialIcons name="chevron-left" size={28} color={theme.colors.foreground} />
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
              size={28}
              color={atToday ? theme.colors.foregroundTertiary : theme.colors.foreground}
            />
          </TouchableOpacity>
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
          {history.cards.map((card) => {
            const reviewed = card.status === 'reviewed' && card.reviewedAt;
            const badge = reviewed ? '已复习' : atToday ? '待复习' : '复习';
            return (
              <TouchableOpacity
                key={card.memoId}
                style={[styles.card, { backgroundColor: theme.colors.card }]}
                onPress={() => router.push(`/(memos)/${card.memoId}`)}
                activeOpacity={0.8}
              >
                <View style={styles.cardTop}>
                  <Text
                    style={[styles.cardTitle, { color: theme.colors.foreground }]}
                    numberOfLines={2}
                  >
                    {card.title}
                  </Text>
                  <Text
                    style={[
                      styles.badge,
                      {
                        color: reviewed ? theme.colors.primary : theme.colors.foregroundSecondary,
                      },
                    ]}
                  >
                    {reviewed ? `${badge} ${clockLabel(card.reviewedAt!)}` : badge}
                  </Text>
                </View>
                {card.content ? (
                  <Text
                    style={[styles.cardBody, { color: theme.colors.foregroundSecondary }]}
                    numberOfLines={3}
                  >
                    {card.content}
                  </Text>
                ) : null}
              </TouchableOpacity>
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
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  dayButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabelWrap: {
    flex: 1,
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: 18,
    fontWeight: '600',
  },
  dayCount: {
    marginTop: 2,
    fontSize: 13,
  },
  list: {
    padding: 16,
    gap: 12,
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
  card: {
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  cardTop: {
    gap: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  badge: {
    fontSize: 12,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
  },
});
