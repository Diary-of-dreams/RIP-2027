// ===== Search =====
// Job: decide if a band matches what you typed in the search bar.
// It's forgiving: upper/lower case, spaces, dashes, dots and accents don't matter.
// So "blink 182" finds "Blink-182", and "the dark fm" finds "THE DARK.FM".

// Turns text into a simple form for comparing:
// "Maple’s Pet Dinosaur" → "maplespetdinosaur"
function simplify(text) {
  return text
    .toLowerCase()
    .normalize("NFD")                    // splits "ü" into "u" + the dots…
    .replace(/[̀-ͯ]/g, "")     // …and removes the dots
    .replace(/[^a-z0-9]/g, "");          // removes spaces, dashes, dots, ’ etc.
}

// true if the band's name – or one of its "Also known as" names from the CSV –
// contains what you typed. So "butcher" finds "TBS". An empty search matches everything.
export function matchesSearch(band, query) {
  const wanted = simplify(query);
  if (wanted === "") return true;
  const names = [band.name, ...(band.alsoKnownAs || [])];
  return names.some((name) => simplify(name).includes(wanted));
}
