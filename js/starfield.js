// ===== Starfield =====
// Job: draw the stars in the background.
// The stars are painted ONCE on a <canvas> (like a picture), so the phone
// doesn't have to work while you scroll. Only a few separate stars twinkle.

const STAR_DENSITY = 1 / 1700;   // about 1 star per 1700 pixels of screen
const TWINKLE_COUNT = 9;
const SEED = 2027;               // same "random" stars on every visit

// A tiny random-number maker that always gives the same numbers for the same seed
function makeRandom(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawStars(canvas) {
  const width = window.innerWidth;
  // Use the full screen height, so there are stars even when the phone's address bar hides
  const height = Math.max(window.innerHeight, window.screen.height);
  const ratio = window.devicePixelRatio || 1;   // sharp stars on Retina screens

  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);

  const random = makeRandom(SEED);
  const count = Math.round(width * height * STAR_DENSITY);

  for (let i = 0; i < count; i++) {
    const x = random() * width;
    const y = random() * height;
    const r = random();
    // Most stars are tiny, a few are bigger
    const size = r < 0.75 ? 0.5 + random() * 0.4 : r < 0.95 ? 0.9 + random() * 0.4 : 1.4 + random() * 0.5;
    const alpha = 0.25 + random() * 0.55;
    // Most stars are white, some are a little green
    const color = random() < 0.2 ? "157, 255, 208" : "255, 255, 255";

    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(" + color + ", " + alpha + ")";
    ctx.fill();
  }
}

function addTwinkles(space) {
  const random = makeRandom(SEED + 1);
  for (let i = 0; i < TWINKLE_COUNT; i++) {
    const star = document.createElement("span");
    star.className = "space-twinkle";
    star.style.left = (random() * 100).toFixed(1) + "%";
    star.style.top = (random() * 100).toFixed(1) + "%";
    // each star twinkles at its own speed and time, so they don't blink together
    star.style.animationDuration = (3 + random() * 4).toFixed(1) + "s";
    star.style.animationDelay = (-random() * 6).toFixed(1) + "s";
    space.appendChild(star);
  }
}

export function startStarfield() {
  const space = document.querySelector(".space");
  const canvas = document.querySelector(".space-stars");
  if (!space || !canvas) return;

  drawStars(canvas);
  addTwinkles(space);

  // Redraw only when the WIDTH changes (e.g. turning the phone).
  // On phones the height changes all the time when the address bar hides,
  // and redrawing then would make the stars jump.
  let lastWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      drawStars(canvas);
    }
  });
}
