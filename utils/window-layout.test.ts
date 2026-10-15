import assert from "node:assert/strict";

import {
  CONTENT_MAX_WIDTH,
  isSingleColumnPath,
  isSplitWidth,
  listPaneWidth,
  selectedMemoIdFromPath,
  shouldShowListPane,
  SPLIT_MIN_WIDTH,
} from "./window-layout";

assert.equal(isSplitWidth(599), false);
assert.equal(isSplitWidth(SPLIT_MIN_WIDTH), true);
assert.equal(isSplitWidth(Number.NaN), false);

assert.equal(shouldShowListPane(360, "/"), false);
assert.equal(shouldShowListPane(690, "/"), true);
assert.equal(shouldShowListPane(690, "/memo_1"), true);
assert.equal(shouldShowListPane(690, "/create"), true);
assert.equal(shouldShowListPane(1200, "/settings"), false);
assert.equal(shouldShowListPane(1200, "/about"), false);
assert.equal(shouldShowListPane(1200, "/search"), false);
assert.equal(shouldShowListPane(1200, "/reviews"), false);
assert.equal(shouldShowListPane(1200, "/(memos)/settings"), false);
assert.equal(shouldShowListPane(840, "/settings?from=sidebar"), false);

assert.equal(isSingleColumnPath("/memo_1"), false);
assert.equal(isSingleColumnPath("/"), false);

assert.equal(listPaneWidth(600), 280);
assert.equal(listPaneWidth(690), 280);
assert.equal(listPaneWidth(1000), 380);
assert.equal(listPaneWidth(1400), 420);
assert.ok(listPaneWidth(1400) < CONTENT_MAX_WIDTH);

assert.equal(selectedMemoIdFromPath("/"), null);
assert.equal(selectedMemoIdFromPath("/(memos)"), null);
assert.equal(selectedMemoIdFromPath("/create"), null);
assert.equal(selectedMemoIdFromPath("/settings"), null);
assert.equal(selectedMemoIdFromPath("/about"), null);
assert.equal(selectedMemoIdFromPath("/reviews"), null);
assert.equal(selectedMemoIdFromPath("/search"), null);
assert.equal(selectedMemoIdFromPath("/memo_1"), "memo_1");
assert.equal(selectedMemoIdFromPath("/(memos)/memo_1"), "memo_1");
assert.equal(selectedMemoIdFromPath("/memo%201"), "memo 1");
assert.equal(selectedMemoIdFromPath("/memo_1?x=1"), "memo_1");

console.log("window-layout checks passed");
