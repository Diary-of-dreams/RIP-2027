// ===== Day view =====
// Job: draw the tabs and the "pick bands for one day" page. It doesn't save anything or decide anything:
// the controller tells it what to show and what to do when a button is tapped.

const list = document.getElementById("band-list");
const message = document.getElementById("message");
const lineupPage = document.getElementById("lineup-page");
const posterPage = document.getElementById("poster-page");
const dayPage = document.getElementById("day-page");
const searchInput = document.getElementById("band-search");
const searchClear = document.getElementById("search-clear");

// Highlights the selected tab and shows the matching page.
// tab is "lineup" (the main page), "poster", or a day like "Friday".
export function showSelectedTab(tab) {
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.setAttribute("aria-selected", btn.dataset.tab === tab);
  });
  lineupPage.hidden = tab !== "lineup";
  posterPage.hidden = tab !== "poster";
  dayPage.hidden = tab === "lineup" || tab === "poster";
  // Lets the CSS know which page is open (e.g. Lineup and Poster get a wider page on big screens)
  document.body.dataset.tab = tab;
}

// Highlights the selected filter and updates the numbers
export function showFilters(selected, counts) {
  document.querySelectorAll(".filter").forEach((btn) => {
    btn.setAttribute("aria-pressed", btn.dataset.filter === selected);
  });
  document.querySelectorAll("[data-count]").forEach((el) => {
    el.textContent = counts[el.dataset.count];
  });
}

// Draws the band list.
// items: [{ band, mark }]   onMark: function called with (band, "must" or "nice")
export function showBands(items, onMark) {
  list.innerHTML = "";
  items.forEach(({ band, mark }) => list.appendChild(bandItem(band, mark, onMark)));
}

// Shows a message under the list (or hides it when text is "").
// actions (optional): buttons to show with it, e.g. [{ label: "Go to Sunday →", onClick }]
export function showMessage(text, actions = []) {
  message.textContent = text;
  actions.forEach(({ label, onClick }) => {
    const btn = document.createElement("button");
    btn.className = "message-action";
    btn.textContent = label;
    btn.addEventListener("click", onClick);
    message.appendChild(btn);
  });
  message.hidden = text === "";
}

// Shows the ✕ (clear) button only when something is typed in the search bar
export function showSearch(query) {
  searchClear.hidden = query === "";
}

// Calls handler with the search text every time it changes:
// typing, deleting, tapping ✕, or pressing Esc.
export function onSearch(handler) {
  searchInput.addEventListener("input", () => handler(searchInput.value));

  const clear = () => {
    searchInput.value = "";
    handler("");
    searchInput.focus();
  };
  searchClear.addEventListener("click", clear);

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") clear();
    // "Enter" / "Search" on the phone keyboard: close the keyboard so you see the results
    if (event.key === "Enter") searchInput.blur();
  });
}

// Connects the tab and filter buttons to the controller's functions
export function onTabClick(handler) {
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => handler(btn.dataset.tab));
  });
}

export function onFilterClick(handler) {
  document.querySelectorAll(".filter").forEach((btn) => {
    btn.addEventListener("click", () => handler(btn.dataset.filter));
  });
}

// --- helpers used only in this file ---

// One row: band name + "Must see" + "Nice to see" buttons
function bandItem(band, mark, onMark) {
  const li = document.createElement("li");
  li.className = "band" + (mark ? " is-" + mark : "");

  const name = document.createElement("span");
  name.className = "band-name";
  name.textContent = band.name;
  if (band.headliner) {
    li.classList.add("is-headliner");
    const badge = document.createElement("span");
    badge.className = "headliner-badge";
    badge.textContent = "Headliner";
    name.appendChild(badge);
  }
  // "aka The Butcher Sisters" in small text, from the CSV's "Also known as" column
  if (band.alsoKnownAs.length > 0) {
    const aka = document.createElement("span");
    aka.className = "band-aka";
    aka.textContent = "aka " + band.alsoKnownAs.join(" / ");
    name.appendChild(aka);
  }
  li.appendChild(name);

  const buttons = document.createElement("div");
  buttons.className = "marks";
  buttons.appendChild(markButton("must", "Must see", mark, () => onMark(band, "must")));
  buttons.appendChild(markButton("nice", "Nice to see", mark, () => onMark(band, "nice")));
  li.appendChild(buttons);

  return li;
}

function markButton(type, label, currentMark, onClick) {
  const btn = document.createElement("button");
  btn.className = "mark mark-" + type;
  btn.textContent = label;
  btn.setAttribute("aria-pressed", currentMark === type);
  btn.addEventListener("click", onClick);
  return btn;
}
