import { cache } from "react";
import groups from "./wedding-fields.json";

const fields = Object.assign({}, ...Object.values(groups));
const defaults = Object.fromEntries(
  Object.entries(fields).map(([key, field]) => [key, field.default])
);

export const getWeddingContent = cache(async () => {
  const origin = process.env.MARRIAGE_MANAGER_URL;
  if (!origin) return defaults;

  try {
    const response = await fetch(new URL("/api/public/wedding-site", origin), {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { content } = await response.json();
    return Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => {
      const value = content?.[key];
      if (key === "tilakName" && typeof value === "string" && /^tilak\s+ceremony$/i.test(value.trim())) {
        return [key, fallback];
      }
      // Do not let a saved copy of the old default override the corrected venue.
      if (key === "weddingVenue" && typeof value === "string" &&
          /^alankar guest house,\s*saket nagar,\s*kanpur\.?$/i.test(value.trim())) {
        return [key, fallback];
      }
      if (key === "secondParentOne" && typeof value === "string" &&
          /^shyam\s+mohan\s+mishra$/i.test(value.trim())) {
        return [key, fallback];
      }
      const isDateTime = key.endsWith("At");
      const isDay = key.endsWith("Date");
      const valid = typeof value === "string" && value.trim() &&
        (!isDay || (/^\d{4}-\d{2}-\d{2}$/.test(value) &&
          Number.isFinite(Date.parse(value)) &&
          new Date(value).toISOString().slice(0, 10) === value)) &&
        (!isDateTime || (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) &&
          Number.isFinite(Date.parse(value + ":00+05:30"))));
      return [key, valid ? value : fallback];
    }));
  } catch (error) {
    console.error("Could not load wedding content from Marriage Expense Manager:", error.message);
    return defaults;
  }
});
