/**
 * Memos layout.
 * Narrow windows keep a single stack. Wide windows pin the list on the left
 * and keep the same stack on the right, so folding does not reset navigation.
 */

import MemoList from "@/components/memos/memo-list";
import { useTheme } from "@/hooks/use-theme";
import { listPaneWidth, shouldShowListPane } from "@/utils/window-layout";
import { view } from "@rabjs/react";
import { Stack, usePathname } from "expo-router";
import React from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";

function MemosLayout() {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const theme = useTheme();
  const showList = shouldShowListPane(width, pathname);

  return (
    <View style={[styles.row, { backgroundColor: theme.colors.background }]}>
      {showList ? (
        <View
          key="list"
          style={[
            styles.listPane,
            {
              width: listPaneWidth(width),
              borderRightColor: theme.colors.border,
              backgroundColor: theme.colors.background,
            },
          ]}
        >
          <MemoList />
        </View>
      ) : null}
      <View key="detail" style={styles.detailPane}>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen
            name="[id]"
            options={{ headerShown: false, presentation: "card" }}
          />
          <Stack.Screen
            name="create"
            options={{ headerShown: false, presentation: "card" }}
          />
          <Stack.Screen
            name="settings"
            options={{ headerShown: false, presentation: "card" }}
          />
          <Stack.Screen
            name="about"
            options={{ headerShown: false, presentation: "card" }}
          />
          <Stack.Screen
            name="reviews"
            options={{ headerShown: false, presentation: "card" }}
          />
        </Stack>
      </View>
    </View>
  );
}

export default view(MemosLayout);

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: "row",
  },
  listPane: {
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  detailPane: {
    flex: 1,
    minWidth: 0,
  },
});
