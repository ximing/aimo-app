/**
 * Keep MainActivity alive across cover/inner density changes and allow resize.
 * Expo prebuild regenerates android/, so this has to live in a config plugin.
 */

function ensureFoldableActivity(attrs) {
  const current = attrs["android:configChanges"] || "";
  const parts = current.split("|").filter(Boolean);
  if (!parts.includes("density")) parts.push("density");
  return {
    ...attrs,
    "android:configChanges": parts.join("|"),
    "android:resizeableActivity": "true",
  };
}

module.exports = { ensureFoldableActivity };
