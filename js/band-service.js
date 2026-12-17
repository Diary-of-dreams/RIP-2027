// ===== Band service =====
// Job: get the list of bands. Nothing else.
// The rest of the site doesn't need to know the bands come from a CSV file.

import { parseCsv } from "./csv-parser.js";

export const CSV_FILE = "bands.csv";

// Returns a list like:
// [{ name: "TBS", day: "Friday", headliner: false, alsoKnownAs: ["The Butcher Sisters"] }, ...]
export async function loadBands() {
  const response = await fetch(CSV_FILE);
  if (!response.ok) throw new Error("HTTP " + response.status);
  const text = await response.text();

  const rows = parseCsv(text);
  rows.shift(); // remove the header row ("Band,Day,Headliner,Also known as")
  return rows
    .filter((r) => r[0] && r[1])
    .map((r) => ({
      name: r[0],
      day: r[1],
      headliner: (r[2] || "").toLowerCase() === "yes",   // "yes" in the 3rd column
      // 4th column: other names the search should find, separated by ";"
      // e.g. "The Butcher Sisters" or "BMTH; Bring Me"
      alsoKnownAs: (r[3] || "").split(";").map((n) => n.trim()).filter((n) => n !== ""),
    }));
}
