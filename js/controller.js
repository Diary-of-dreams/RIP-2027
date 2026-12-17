// ===== Controller =====
// Job: the "boss" of the page. It keeps track of the current tab and filter,
// asks the services for data, and tells the views what to draw.
// This is the file index.html starts.

import { loadBands, CSV_FILE } from "./band-service.js";
import * as marks from "./marks-service.js";
import * as view from "./view.js";
import * as lineupView from "./lineup-view.js";
import * as posterView from "./poster-view.js";
import { startStarfield } from "./starfield.js";
import { matchesSearch } from "./search.js";

const DAY_ORDER = ["Friday", "Saturday", "Sunday"];

// The current state of the page
let bands = [];
let currentTab = marks.getLastTab();   // "lineup", "poster" or a day like "Friday"
let currentFilter = "all";             // "all", "must" or "nice"
let currentSearch = "";                // what's typed in the search bar

// Draws the page again from the current state
function render() {
  view.showSelectedTab(currentTab);
  if (currentTab === "lineup") {
    renderLineup();
  } else if (currentTab === "poster") {
    renderPoster();
  } else {
    renderDay();
  }
}

// All days in festival order, each with its bands and your marks
function allDays() {
  return [...new Set(bands.map((band) => band.day))]   // each day once, as in the CSV
    .sort((a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b))
    .map((day) => ({ day, items: bandsWithMarks(day) }));
}

// Main page: all days, with your picks lit up
function renderLineup() {
  lineupView.showLineup(allDays(), handleTab);
  view.showMessage("");
  lineupView.fitToScreen();   // all three days on one screen (big screens)
}

// Poster page: one card with everything, for a screenshot
function renderPoster() {
  posterView.showPoster(allDays());
  view.showMessage("");
  posterView.fitToScreen();   // always fits the screen, phone too
}

// Fits whichever page is open (each one does nothing when it's hidden)
function fitPages() {
  lineupView.fitToScreen();
  posterView.fitToScreen();
}

// Day page: one day's bands with the mark buttons
function renderDay() {
  // the headliner goes to the top of the list
  const dayBands = bandsWithMarks(currentTab)
    .sort((a, b) => Number(b.band.headliner) - Number(a.band.headliner));

  const counts = {
    all: dayBands.length,
    must: dayBands.filter((item) => item.mark === "must").length,
    nice: dayBands.filter((item) => item.mark === "nice").length,
  };

  // A band is shown if it fits the filter (All / Must see / Nice to see) AND the search
  const visible = dayBands.filter(
    (item) =>
      (currentFilter === "all" || item.mark === currentFilter) &&
      matchesSearch(item.band, currentSearch)
  );

  view.showFilters(currentFilter, counts);
  view.showSearch(currentSearch);
  view.showBands(visible, handleMark);

  if (visible.length > 0) {
    view.showMessage("");
  } else if (currentSearch === "") {
    view.showMessage("No bands marked here yet.");
  } else {
    showSearchHelp(dayBands);
  }
}

// Nothing found on this day: explain why, and offer to jump to the right day
function showSearchHelp(dayBands) {
  const quoted = "“" + currentSearch.trim() + "”";

  // Found on this day, but hidden by the Must see / Nice to see filter
  if (dayBands.some((item) => matchesSearch(item.band, currentSearch))) {
    view.showMessage("No " + quoted + " in this filter. ", [
      { label: "Show all bands", onClick: () => handleFilter("all") },
    ]);
    return;
  }

  // Found on other days
  const otherDays = DAY_ORDER.filter(
    (day) =>
      day !== currentTab &&
      bands.some((band) => band.day === day && matchesSearch(band, currentSearch))
  );
  if (otherDays.length > 0) {
    view.showMessage(
      "No " + quoted + " on " + currentTab + ". Found on: ",
      otherDays.map((day) => ({ label: day + " →", onClick: () => handleTab(day) }))
    );
    return;
  }

  view.showMessage("No band matches " + quoted + ".");
}

// The bands of one day, each with its mark: [{ band, mark }]
function bandsWithMarks(day) {
  return bands
    .filter((band) => band.day === day)
    .map((band) => ({ band, mark: marks.getMark(band) }));
}

// --- What happens when someone taps something ---

function handleMark(band, type) {
  marks.toggleMark(band, type);
  render();
}

function handleTab(tab) {
  currentTab = tab;
  marks.saveLastTab(tab);
  render();
  window.scrollTo({ top: 0 });
}

function handleFilter(filter) {
  currentFilter = filter;
  render();
}

// The search text stays when you switch days, so "Found on: Sunday →" keeps working
function handleSearch(query) {
  currentSearch = query;
  render();
}

// --- Start ---

async function start() {
  startStarfield();
  view.onTabClick(handleTab);

  // Fit the lineup again when the screen size changes (e.g. turning the phone)
  // and when the poster font has finished loading (it changes the text widths).
  window.addEventListener("resize", fitPages);
  document.fonts.ready.then(fitPages);

  view.onFilterClick(handleFilter);
  view.onSearch(handleSearch);
  try {
    bands = await loadBands();
    render();
  } catch (error) {
    console.error(error);
    view.showMessage(
      "Could not load the band list (" + CSV_FILE + "). " +
      "If you opened index.html by double-clicking it, run a local server instead – see README."
    );
  }
}

start();
