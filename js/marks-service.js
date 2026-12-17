// ===== Marks service =====
// Job: save and load things in the browser's own storage (localStorage).
// Nothing is sent to a server, so every person's marks stay private.

const MARKS_KEY = "rip2027-marks";    // all marks, e.g. { "Friday|Turnstile": "must" }
const TAB_KEY = "rip2027-last-tab";   // the tab that was open last time

// Each band gets a unique key, e.g. "Friday|Turnstile"
function keyFor(band) {
  return band.day + "|" + band.name;
}

function loadAll() {
  try {
    return JSON.parse(localStorage.getItem(MARKS_KEY)) || {};
  } catch (e) {
    return {};
  }
}

let marks = loadAll();

// Returns "must", "nice" or undefined (= not marked)
export function getMark(band) {
  return marks[keyFor(band)];
}

// Sets a mark. Choosing the mark that is already set removes it.
export function toggleMark(band, type) {
  const key = keyFor(band);
  if (marks[key] === type) {
    delete marks[key];
  } else {
    marks[key] = type;
  }
  localStorage.setItem(MARKS_KEY, JSON.stringify(marks));
}

// "lineup" (the main page) or a day like "Friday". New visitors start on the lineup.
export function getLastTab() {
  return localStorage.getItem(TAB_KEY) || "lineup";
}

export function saveLastTab(tab) {
  localStorage.setItem(TAB_KEY, tab);
}
