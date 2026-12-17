// ===== Lineup view (the main page) =====
// Job: draw the poster-style lineup. You can't mark bands here –
// it only SHOWS what you picked in the day tabs.

import { fitOnScreen } from "./fit-on-screen.js";

const DATES = { Friday: "4 June", Saturday: "5 June", Sunday: "6 June" };

// Big screens (like a Mac) show the days side by side and fit on one screen.
// This must match the "@media (min-width: 900px)" in css/lineup.css.
const WIDE_SCREEN = "(min-width: 900px)";

// Limits for the "fit on one screen" base text size (in pixels).
// MAX is high so the lineup can grow to fill big monitors too.
const MIN_SIZE = 8;
const MAX_SIZE = 40;

// Sizes, like the poster. The headliner (Headliner = yes in the CSV) is the biggest
// and gets its own spotlight. The other bands follow the CSV order:
const BIG = 2;      // next 2 bands = big
const MEDIUM = 6;   // next 6 bands = medium; everything after = small

const page = document.getElementById("lineup-page");
const daysBox = document.getElementById("lineup-days");
const summary = document.getElementById("lineup-summary");

// days:      [{ day: "Friday", items: [{ band, mark }] }, ...]
// onEditDay: function called with the day name when "Pick bands" is tapped
export function showLineup(days, onEditDay) {
  const all = days.flatMap((d) => d.items);
  const mustCount = all.filter((i) => i.mark === "must").length;
  const niceCount = all.filter((i) => i.mark === "nice").length;

  // Fade out unpicked bands only once you've picked something
  page.classList.toggle("has-picks", mustCount + niceCount > 0);
  showSummary(days, mustCount, niceCount);

  daysBox.innerHTML = "";
  days.forEach((d) => daysBox.appendChild(planet(d, onEditDay)));
}

// On big screens: the whole page fits on the screen without scrolling,
// as big as possible (see js/fit-on-screen.js).
// On phones: normal size, the days are one under another and you scroll.
export function fitToScreen() {
  if (page.hidden) return;

  if (!window.matchMedia(WIDE_SCREEN).matches) {
    page.style.fontSize = "";   // back to the normal size from lineup.css
    return;
  }

  fitOnScreen(page, MIN_SIZE, MAX_SIZE);
}

// --- helpers used only in this file ---

// A short, fun summary of your picks. It also explains ♥ (must see) and ★ (nice to see).
function showSummary(days, mustCount, niceCount) {
  summary.innerHTML = "";
  const add = (text, className) => {
    const span = document.createElement("span");
    span.textContent = text;
    if (className) span.className = className;
    summary.appendChild(span);
  };

  if (mustCount + niceCount === 0) {
    add("Mark bands in the day tabs: ");
    add("♥︎ must see", "summary-must");
    add(" · ");
    add("★ nice to see", "summary-nice");
    return;
  }

  // Find the day with the most picks
  let busiest = days[0];
  let busiestCount = -1;
  days.forEach((d) => {
    const picks = d.items.filter((i) => i.mark).length;
    if (picks > busiestCount) { busiest = d; busiestCount = picks; }
  });

  add("♥︎ " + mustCount + " must see", "summary-must");
  add(" · ");
  add("★ " + niceCount + " nice to see", "summary-nice");
  if (mustCount >= 15) add(" · Your feet will hate you 🔥");
  else add(" · " + busiest.day + " is your big day 🤘");
}

// One glowing card for one day
function planet({ day, items }, onEditDay) {
  const box = document.createElement("article");
  box.className = "planet";
  box.append(...dayContent({ day, items }));

  // "Pick Friday bands →" at the bottom: jumps to this day's tab
  const edit = document.createElement("button");
  edit.className = "edit-day";
  edit.textContent = "Pick " + day + " bands →";
  edit.addEventListener("click", () => onEditDay(day));
  box.appendChild(edit);

  return box;
}

// Everything inside one day: the day name, the headliner and all the bands.
// Used by this page AND by the Poster page (js/poster-view.js), so both
// always look the same. Returns a list of elements to put in a box.
export function dayContent({ day, items }) {
  const parts = [];

  // "FRIDAY 4 JUNE": the date is inside the day name, but hangs to the right
  // of it (see .day-tag in lineup.css), so "FRIDAY" itself is exactly centered
  const head = document.createElement("div");
  head.className = "day-head";
  const name = document.createElement("h3");
  name.className = "day-name";
  name.textContent = day;
  const tag = document.createElement("span");
  tag.className = "day-tag";
  tag.textContent = DATES[day] || "";
  name.appendChild(tag);
  head.appendChild(name);
  parts.push(head);

  const headliners = items.filter((i) => i.band.headliner);
  const others = items.filter((i) => !i.band.headliner);

  const big = others.slice(0, BIG);
  const rest = others.slice(BIG);   // medium + small

  // headliner → line → big bands → line → medium and small bands
  // (a line is only added when there are bands after it)
  if (headliners.length > 0) {
    parts.push(spotlight(headliners));
    if (others.length > 0) parts.push(divider());
  }
  parts.push(tier(1, big));
  if (rest.length > 0) parts.push(divider());
  parts.push(tier(2, rest.slice(0, MEDIUM)));
  parts.push(tier(3, rest.slice(MEDIUM)));

  return parts;
}

// The headliner's spotlight: a "⚡ Headliner ⚡" label and a huge name
function spotlight(items) {
  const box = document.createElement("div");
  box.className = "headliner";

  const label = document.createElement("p");
  label.className = "headliner-label";
  label.textContent = "⚡ Headliner ⚡";
  box.appendChild(label);

  box.appendChild(tier(0, items));
  return box;
}

// A thin glowing line between groups (<hr> = a "separator" in HTML)
function divider() {
  const line = document.createElement("hr");
  line.className = "tier-divider";
  return line;
}

// One group of band names in the same size
function tier(level, items) {
  const p = document.createElement("p");
  p.className = "tier tier-" + level;
  items.forEach(({ band, mark }) => {
    const span = document.createElement("span");
    span.className = "lineup-band" + (mark ? " is-" + mark : "");
    span.textContent = band.name;
    // Screen readers can't "see" the star/heart, so tell them in words
    if (mark) span.setAttribute("aria-label", band.name + (mark === "must" ? ", must see" : ", nice to see"));
    p.appendChild(span);
  });
  return p;
}
