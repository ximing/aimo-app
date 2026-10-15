import { CONTENT_MAX_WIDTH } from "@/utils/window-layout";
import React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

/**
 * Centers a reading column. On a phone the max width is wider than the window,
 * so the column still fills the screen.
 */
export function ContentColumn({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.column, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  column: {
    flex: 1,
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: "center",
  },
});
