// Aggregated catalogue data used by build.mjs.
import { meta } from "./meta.mjs";
import { stylesA } from "./styles-a.mjs";
import { stylesB } from "./styles-b.mjs";
import { layouts } from "./layouts.mjs";
import { purposesA } from "./purposes-a.mjs";
import { purposesB } from "./purposes-b.mjs";

export const entries = [...stylesA, ...stylesB, ...layouts, ...purposesA, ...purposesB];
export { meta };

export const families = ["Style", "Layout", "Purpose"];

export const byFamily = Object.fromEntries(
  families.map((kind) => [kind, entries.filter((entry) => entry.kind === kind)]),
);
