import heroBaseline from "./hero-guide-baseline.json";
import baseline from "./reference-guide-baseline.json";
import { detailedGuides, type DetailedGuide } from "./guide-content";
export const referenceGuideIds = Object.keys(baseline);
/** Merge only unchanged original fields. User edits and added rows stay intact. */
export function mergeReferenceGuide(
  current: DetailedGuide,
  id: string,
): DetailedGuide {
  const old = (baseline as Record<string, DetailedGuide>)[id],
    next = (detailedGuides as Record<string, DetailedGuide>)[id];
  const same = (a: unknown, b: unknown) =>
    JSON.stringify(a) === JSON.stringify(b);
  const merge = (value: any, previous: any, fresh: any): any => {
    if (same(value, previous)) return structuredClone(fresh);
    if (Array.isArray(value) && Array.isArray(previous) && Array.isArray(fresh))
      return value.map((item, index) =>
        merge(item, previous[index], fresh[index]),
      );
    if (
      value &&
      previous &&
      fresh &&
      typeof value === "object" &&
      typeof previous === "object" &&
      typeof fresh === "object"
    )
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
          key,
          Object.hasOwn(previous, key) && Object.hasOwn(fresh, key)
            ? merge(item, previous[key], fresh[key])
            : item,
        ]),
      );
    return value;
  };
  if (!old || !next) return current;
  const updated = merge(current, old, next);
  return id === "hero-section" ? merge(updated, heroBaseline, next) : updated;
}
