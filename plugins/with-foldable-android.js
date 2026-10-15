const { withAndroidManifest } = require("@expo/config-plugins");
const { ensureFoldableActivity } = require("./foldable-activity.cjs");

/** Adds density to MainActivity configChanges and marks the activity resizable. */
function withFoldableAndroid(config) {
  return withAndroidManifest(config, (mod) => {
    const activities = mod.modResults.manifest.application?.[0]?.activity ?? [];
    for (const activity of activities) {
      if (activity.$?.["android:name"] !== ".MainActivity") continue;
      activity.$ = ensureFoldableActivity(activity.$);
    }
    return mod;
  });
}

module.exports = withFoldableAndroid;
