// ===== Fit on screen =====
// Job: make a page fit in the window WITHOUT SCROLLING, as big as possible.
// Used by the Lineup page (on big screens) and the Poster page (always).
//
// How: all sizes inside the page are in "em" (= times the base text size).
// This tries base sizes and keeps the biggest one where nothing is left to
// scroll. "Binary search": each try cuts the range of possible sizes in half,
// so 10 tries are enough to get very close to the best size.

export function fitOnScreen(element, minSize, maxSize) {
  let fits = minSize;
  let tooBig = maxSize + 0.5;
  for (let i = 0; i < 10; i++) {
    const size = (fits + tooBig) / 2;
    element.style.fontSize = size + "px";
    if (pageFitsOnScreen()) fits = size;
    else tooBig = size;
  }
  element.style.fontSize = fits + "px";
}

// true if there's nothing to scroll: the page is no taller than the window
function pageFitsOnScreen() {
  const root = document.documentElement;
  return root.scrollHeight <= root.clientHeight;
}
