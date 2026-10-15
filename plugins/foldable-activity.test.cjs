const assert = require("node:assert/strict");
const { ensureFoldableActivity } = require("./foldable-activity.cjs");

const updated = ensureFoldableActivity({
  "android:name": ".MainActivity",
  "android:configChanges":
    "keyboard|keyboardHidden|orientation|screenSize|screenLayout|uiMode|smallestScreenSize",
  "android:screenOrientation": "portrait",
});

assert.equal(
  updated["android:configChanges"],
  "keyboard|keyboardHidden|orientation|screenSize|screenLayout|uiMode|smallestScreenSize|density",
);
assert.equal(updated["android:resizeableActivity"], "true");
assert.equal(updated["android:screenOrientation"], "portrait");

const again = ensureFoldableActivity(updated);
assert.equal(again["android:configChanges"], updated["android:configChanges"]);

console.log("foldable activity checks passed");
