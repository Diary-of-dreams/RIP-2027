// ===== Poster view =====
// Job: draw the "Poster" tab – ONE card with all three days and your picks,
// made to fit on the screen without scrolling (phone and computer), so a
// single screenshot can be sent to friends. Read only, like the Lineup page.

import { dayContent } from "./lineup-view.js";
import { fitOnScreen } from "./fit-on-screen.js";

// Limits for the base text size (in pixels). On a phone it ends up small –
// that's OK, the goal is one screenshot with everything.
const MIN_SIZE = 5;
const MAX_SIZE = 40;

const page = document.getElementById("poster-page");
const daysBox = document.getElementById("poster-days");

// days: [{ day: "Friday", items: [{ band, mark }] }, ...]
export function showPoster(days) {
  const anyPicks = days.some((d) => d.items.some((i) => i.mark));
  // Fade out unpicked bands only once you've picked something (same as Lineup)
  page.classList.toggle("has-picks", anyPicks);

  daysBox.innerHTML = "";
  days.forEach((d) => {
    const section = document.createElement("section");
    section.className = "poster-day";
    section.append(...dayContent(d));
    daysBox.appendChild(section);
  });
}

// Always: the whole page fits on the screen, as big as possible
export function fitToScreen() {
  if (page.hidden) return;
  fitOnScreen(page, MIN_SIZE, MAX_SIZE);
}
