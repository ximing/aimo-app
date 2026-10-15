/**
 * Memos index. On a narrow window this is the list.
 * On a wide window the list lives in the layout's left pane, and this
 * screen is the empty detail state.
 */

import MemoList from "@/components/memos/memo-list";
import { useTheme } from "@/hooks/use-theme";
import { isSplitWidth } from "@/utils/window-layout";
import { view } from "@rabjs/react";
import React from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function MemosIndex() {
  const { width } = useWindowDimensions();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  if (isSplitWidth(width)) {
    return (
      <View
        style={[
          styles.empty,
          {
            backgroundColor: theme.colors.background,
            paddingTop: insets.top,
          },
        ]}
      >
        <Text style={[styles.emptyText, { color: theme.colors.foregroundTertiary }]}>
          选择一条备忘录
        </Text>
      </View>
    );
  }

  return <MemoList />;
}

export default view(MemosIndex);

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 16,
  },
});
