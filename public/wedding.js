const journey = document.querySelector(".journey");
const stage = journey.querySelector(".stage");
const film = stage.querySelector(".mandap-film");
const poster = stage.querySelector(".mandap-scene");
const portraitLayout = window.matchMedia("(max-aspect-ratio: 4/5)");
const fullScreenSlides = window.matchMedia("(max-width: 767px), (pointer: coarse) and (max-width: 960px) and (orientation: landscape)");
const connection = navigator.connection;
const explicitlySlow = () => !!connection?.saveData ||
  ["slow-2g", "2g", "3g"].includes(connection?.effectiveType) ||
  (connection?.downlink > 0 && connection.downlink < 1.6);

function canLoadHeroFilm() {
  if (explicitlySlow() || !poster.complete || !poster.naturalWidth) return false;
  // Safari does not expose connection quality. Use a cold poster transfer as a hint.
  if (!connection?.effectiveType) {
    const timing = performance.getEntriesByName(poster.currentSrc).at(-1);
    const seconds = (timing?.responseEnd - timing?.responseStart) / 1000;
    if (timing?.transferSize > 0 && seconds > .35 && timing.encodedBodySize * 8 / seconds < 650_000) return false;
  }
  return true;
}
const skyWash = stage.querySelector(".sky-wash");
const arrivalShade = stage.querySelector(".arrival-shade");
const clouds = stage.querySelector(".clouds");
const invitation = stage.querySelector(".invitation");
const invitationMessage = stage.querySelector(".invitation-message");
const invitationWords = invitationMessage.querySelectorAll(".invitation-word");
const masthead = document.querySelector(".masthead");
const cue = stage.querySelector(".scroll-cue");
const photoScenes = Array.from(document.querySelectorAll(".photo-scene"), (section) => ({
  section,
  panel: section.querySelector(".photo-stage"),
}));
const storyPanel = document.querySelector("#story .photo-stage");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const storyFireworks = createStoryFireworks(storyPanel.querySelector(".story-fireworks"));

if ("IntersectionObserver" in window) {
  const ceremonyObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const showing = entry.isIntersecting && entry.intersectionRatio >= .13;
      entry.target.toggleAttribute("data-florals-paused", !showing);
      if (showing) entry.target.setAttribute("data-ceremony-entered", "");
    }
  }, { threshold: [0, .13] });
  for (const { section, panel } of photoScenes) {
    if (section.classList.contains("event-scene")) ceremonyObserver.observe(panel);
  }
}

const sceneLayers = [
  skyWash, arrivalShade, clouds, invitation, invitationMessage, cue,
  ...photoScenes.map(({ panel }) => panel),
];

let frame = 0;
let filmProgress = 0;
let navigationHeight = 0;
let lastFilmSeek = -Infinity;
let filmSeekTimer = 0;
let heroVisible = false;
let lastHeroProgress = -1;
let previousScrollY = 0;
let reversingHero = false;
const lastCeremonyShift = new WeakMap();

function finishPosterLoad() {
  if (!motionPreference.matches) scheduleRender();
}

if (poster.complete) finishPosterLoad();
else {
  poster.addEventListener("load", finishPosterLoad, { once: true });
  poster.addEventListener("error", finishPosterLoad, { once: true });
}

invitationWords.forEach((word, index) => word.style.setProperty("--word-index", index));

function clamp(value) {
  return Math.min(1, Math.max(0, value));
}

function ease(start, end, progress) {
  const position = clamp((progress - start) / (end - start));
  return position * position * (3 - 2 * position);
}

function pinnedProgress(bounds, panelHeight, top = 0) {
  const travel = bounds.height - panelHeight;
  return travel > 0 ? clamp((top - bounds.top) / travel) : 0;
}

function readPhotoScenes(viewportHeight) {
  return photoScenes.map(({ section, panel }) => {
    const bounds = section.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= viewportHeight) return { panel };
    return { bounds, panel, panelHeight: panel.offsetHeight,
      panelBottom: panel === storyPanel ? panel.getBoundingClientRect().bottom : 0 };
  });
}

function renderPhotoScenes(scenes, viewportHeight) {
  const dockTop = fullScreenSlides.matches ? 0 : navigationHeight;
  const availableHeight = Math.max(1, viewportHeight - dockTop);
  for (const { bounds, panel, panelHeight, panelBottom } of scenes) {
    if (!bounds) {
      if (panel === storyPanel && panel.hasAttribute("data-date-reveal")) {
        panel.removeAttribute("data-date-reveal");
        storyFireworks.show(false);
      }
      continue;
    }
    const progress = pinnedProgress(bounds, panelHeight, dockTop);
    const drift = bounds.height > panelHeight + 1 ? 1 - 2 * progress :
      Math.max(-1, Math.min(1, (bounds.top - dockTop) / availableHeight));

    if (panel !== storyPanel) {
      const shift = Math.round(panelHeight * 0.13 * drift) / 2;
      if (lastCeremonyShift.get(panel) !== shift || !panel.style.getPropertyValue("--ceremony-shift")) {
        lastCeremonyShift.set(panel, shift);
        panel.style.setProperty("--ceremony-shift", `${shift}px`);
      }
      continue;
    }
    const namesIn = ease(0.32, 0.88, 1 - (bounds.top - dockTop) / availableHeight);
    const namesOut = ease(0.34, 0.58, progress);
    panel.style.setProperty("--scene-drift", `${panelHeight * 0.03 * drift}px`);
    panel.style.setProperty("--story-names-alpha", namesIn * (1 - namesOut));
    panel.style.setProperty("--story-names-shift", `${16 * (1 - namesIn) - 28 * namesOut}px`);
    panel.style.setProperty("--story-date-rise", ease(0.61, 0.94, progress));
    panel.style.setProperty("--story-date-alpha", ease(0.64, 0.80, progress));
    const dateVisible = progress >= .69 && panelBottom > viewportHeight * .53;
    if (panel.hasAttribute("data-date-reveal") !== dateVisible) {
      panel.toggleAttribute("data-date-reveal", dateVisible);
      storyFireworks.show(dateVisible);
    }
  }
}

function seekFilm() {
  if (!heroVisible || !filmProgress || !film.hasAttribute("src") ||
      motionPreference.matches || !Number.isFinite(film.duration) || film.seeking) return;
  const now = performance.now();
  const interval = fullScreenSlides.matches ? (reversingHero ? 165 : 100) : 66;
  const frameStep = fullScreenSlides.matches ? 1 / 12 : 1 / 18;
  const lastFrame = Math.max(0, film.duration - 1 / 24);
  const time = Math.min(lastFrame, Math.round(filmProgress * lastFrame / frameStep) * frameStep);
  if (Math.abs(film.currentTime - time) < 1 / 60) {
    if (film.readyState >= 2) film.setAttribute("data-frame-ready", "");
    return;
  }
  if (now - lastFilmSeek < interval) {
    if (!filmSeekTimer) filmSeekTimer = window.setTimeout(() => {
      filmSeekTimer = 0;
      seekFilm();
    }, interval - (now - lastFilmSeek));
    return;
  }
  lastFilmSeek = now;
  film.currentTime = time;
}

function showDecodedFrame() {
  if (heroVisible && filmProgress > 0 && film.readyState >= 2) film.setAttribute("data-frame-ready", "");
  seekFilm();
}

function render() {
  frame = 0;
  const viewportHeight = window.innerHeight;
  const bounds = journey.getBoundingClientRect();
  const animate = !motionPreference.matches;
  heroVisible = animate && bounds.bottom > 0 && bounds.top < viewportHeight;
  // Batch layout reads before changing inline styles.
  const stageHeight = heroVisible ? stage.offsetHeight : 0;
  const photoBounds = animate ? readPhotoScenes(viewportHeight) : [];
  const scrollY = window.scrollY;
  if (scrollY !== previousScrollY) reversingHero = scrollY < previousScrollY;
  previousScrollY = scrollY;
  const overContent = scrollY > 12;
  if (masthead.hasAttribute("data-over-content") !== overContent) masthead.toggleAttribute("data-over-content", overContent);
  if (!animate) return;
  renderPhotoScenes(photoBounds, viewportHeight);
  if (!heroVisible) return;

  const progress = pinnedProgress(bounds, stageHeight);
  const arrivalTime = ease(0.82, 1, progress);
  const titleFade = ease(0.015, 0.13, progress);
  const messageReveal = ease(0.12, 0.23, progress);
  const messageFill = clamp((progress - 0.25) / 0.45) * invitationWords.length;
  const messageFade = ease(0.82, 1, progress);
  const messageOpacity = messageReveal * (1 - messageFade);

  filmProgress = clamp((progress - 0.025) / 0.975);
  if (progress >= .035 && fullScreenSlides.matches && !connection?.saveData && !stage.hasAttribute("data-hero-depth")) {
    stage.setAttribute("data-hero-depth", "");
  }
  const source = portraitLayout.matches ? "/assets/mandap-portrait.mp4" : "/assets/mandap-wide.mp4";
  if (progress >= .10 && film.getAttribute("src") !== source && canLoadHeroFilm()) {
    film.removeAttribute("data-frame-ready");
    film.preload = "auto";
    film.src = source;
    film.load();
  }
  if (!filmProgress) film.removeAttribute("data-frame-ready");
  seekFilm();
  if (lastHeroProgress === progress) return;
  lastHeroProgress = progress;
  stage.style.setProperty("--slide-shift", Math.min(progress * 5, 1));
  skyWash.style.opacity = 1 - messageFade;
  arrivalShade.style.opacity = arrivalTime;

  clouds.style.setProperty("--cloud-drift", ease(0, 0.7, progress));
  clouds.style.setProperty("--cloud-visibility", 1 - ease(0.27, 0.66, progress));

  invitation.style.opacity = 1 - titleFade;
  invitation.style.visibility = titleFade === 1 ? "hidden" : "visible";
  invitation.style.transform = `translateY(${-18 * titleFade}px)`;
  invitationMessage.style.opacity = messageOpacity;
  invitationMessage.style.setProperty("--invitation-fill", messageFill);
  invitationMessage.style.visibility = messageOpacity > 0 ? "visible" : "hidden";
  invitationMessage.style.transform = `translateY(${14 * (1 - messageReveal) - 18 * messageFade}px)`;
  cue.style.opacity = 1 - titleFade;
  cue.style.visibility = titleFade === 1 ? "hidden" : "visible";
}

function scheduleRender() {
  if (!frame) frame = requestAnimationFrame(render);
}

function updateNavigationHeight() {
  navigationHeight = masthead.getBoundingClientRect().bottom;
  scheduleRender();
}

function updateMotionPreference() {
  const animate = !motionPreference.matches;
  document.documentElement.classList.toggle("has-scroll-journey", animate);

  if (animate) {
    film.addEventListener("loadedmetadata", seekFilm);
    film.addEventListener("loadeddata", showDecodedFrame);
    film.addEventListener("seeked", showDecodedFrame);
    scheduleRender();
  } else {
    film.removeEventListener("loadedmetadata", seekFilm);
    film.removeEventListener("loadeddata", showDecodedFrame);
    film.removeEventListener("seeked", showDecodedFrame);
    stage.style.removeProperty("--slide-shift");
    stage.removeAttribute("data-hero-depth");
    lastHeroProgress = -1;
    clearTimeout(filmSeekTimer);
    filmSeekTimer = 0;
    film.removeAttribute("data-frame-ready");
    if (film.hasAttribute("src")) {
      film.removeAttribute("src");
      film.load();
    }

    cancelAnimationFrame(frame);
    frame = 0;
    storyFireworks.show(false);
    for (const layer of sceneLayers) {
      layer.removeAttribute("style");
      layer.removeAttribute("data-date-reveal");
    }
    scheduleRender();
  }
}

motionPreference.addEventListener("change", updateMotionPreference);
updateNavigationHeight();
new ResizeObserver(updateNavigationHeight).observe(masthead);
window.addEventListener("scroll", scheduleRender, { passive: true });
window.addEventListener("resize", scheduleRender);
window.visualViewport?.addEventListener("resize", scheduleRender);
updateMotionPreference();

let jumpSnapFrame = 0;
function jumpWithoutSnapping(scroll, updateDestination = () => {}) {
  const root = document.documentElement;
  cancelAnimationFrame(jumpSnapFrame);
  root.setAttribute("data-section-jump", "");
  try {
    updateDestination();
    scroll();
  } catch (error) {
    root.removeAttribute("data-section-jump");
    throw error;
  }
  jumpSnapFrame = requestAnimationFrame(() => {
    // Let the explicit jump settle before turning swipe snapping back on.
    scroll();
    jumpSnapFrame = requestAnimationFrame(() => {
      root.removeAttribute("data-section-jump");
      scheduleRender();
    });
  });
}

function returnToInvitation() {
  jumpWithoutSnapping(
    () => window.scrollTo({ top: 0, left: 0, behavior: "instant" }),
    () => {
      if (location.search || location.hash) history.replaceState(history.state, "", location.pathname);
    },
  );
}

for (const link of document.querySelectorAll("[data-invitation-home]")) {
  link.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    try {
      returnToInvitation();
      event.preventDefault();
    } catch {
      // The real home URL still works if the browser denies a history update.
    }
  });
}

// Direct itinerary links should skip intermediate snap stops. Keep real
// fragment URLs so they remain shareable and preserve browser history.
for (const link of document.querySelectorAll(".schedule-link")) {
  link.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    try {
      jumpWithoutSnapping(
        () => target.scrollIntoView({ block: "start", behavior: "instant" }),
        () => {
          if (location.hash !== link.hash) location.hash = link.hash;
        },
      );
      event.preventDefault();
      if (event.detail === 0) target.querySelector("h2")?.focus({ preventScroll: true });
    } catch {
      // The native link still works if an enhanced jump fails.
    }
  });
}

// Scroll directly to the invitation's next beat. A native fragment jump can
// fight the mobile snap points and move the page again when the cue loses focus.
cue.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById("flight");
  if (!target) return;
  try {
    if (location.hash !== cue.hash) history.pushState(history.state, "", cue.hash);
  } catch {
    return; // Keep the native anchor as a fallback.
  }
  event.preventDefault();
  target.scrollIntoView({ block: "start", behavior: motionPreference.matches ? "instant" : "smooth" });
});

// Previously shared #top links still return to the hero, without keeping the suffix.
if (location.hash === "#top") {
  try { returnToInvitation(); } catch {}
}

const weddingMusic = document.querySelector("#wedding-music");
const musicToggle = document.querySelector(".music-toggle");
const musicIcon = musicToggle.querySelector(".music-icon");
const musicLabel = musicToggle.querySelector(".music-label");

function reflectMusicPlayback() {
  const playing = !weddingMusic.paused;
  musicToggle.toggleAttribute("data-playing", playing);
  musicToggle.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  musicIcon.textContent = playing ? "Ⅱ" : "♪";
  musicLabel.textContent = playing ? "Pause music" : "Play music";
}

const musicPauseKey = "wedding-music-paused";
const musicGestures = ["pointerup", "touchend", "click", "keydown"];
let musicPausedByGuest = false;
try { musicPausedByGuest = sessionStorage.getItem(musicPauseKey) === "yes"; } catch {}

function rememberMusicPause(paused) {
  musicPausedByGuest = paused;
  try {
    if (paused) sessionStorage.setItem(musicPauseKey, "yes");
    else sessionStorage.removeItem(musicPauseKey);
  } catch {}
}

function stopAwaitingMusicGesture() {
  for (const type of musicGestures) document.removeEventListener(type, startMusicOnGesture, true);
}

function startMusic() {
  return weddingMusic.play().then(stopAwaitingMusicGesture, reflectMusicPlayback);
}

function startMusicOnGesture(event) {
  if (!event.isTrusted || musicPausedByGuest || musicToggle.contains(event.target)) return;
  if (event.type === "keydown" && (event.repeat || event.key === "Escape" ||
      event.altKey || event.ctrlKey || event.metaKey || ["Tab", "Shift", "Control", "Alt", "Meta"].includes(event.key))) return;
  // Keep play() in this trusted event so mobile browsers can allow audible playback.
  if (weddingMusic.paused) startMusic();
}

weddingMusic.volume = 0.4;
weddingMusic.addEventListener("play", () => {
  stopAwaitingMusicGesture();
  reflectMusicPlayback();
});
weddingMusic.addEventListener("pause", reflectMusicPlayback);
weddingMusic.addEventListener("error", () => {
  stopAwaitingMusicGesture();
  musicToggle.disabled = true;
  musicToggle.setAttribute("aria-label", "Music unavailable");
  musicLabel.textContent = "Music unavailable";
});
musicToggle.addEventListener("click", () => {
  stopAwaitingMusicGesture();
  if (weddingMusic.paused) {
    rememberMusicPause(false);
    startMusic();
  } else {
    rememberMusicPause(true);
    weddingMusic.pause();
  }
});
musicToggle.hidden = false;
if (!musicPausedByGuest) {
  for (const type of musicGestures) {
    document.addEventListener(type, startMusicOnGesture, { capture: true, passive: true });
  }
  // Try as soon as the page initializes. If autoplay is denied, keep the first-tap fallback.
  startMusic();
}

function createStoryFireworks(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { show() {} };
  // Keep the spark tips golden; the falling embers borrow the meadow's petal tones.
  const gold = ["#92531c", "#e9a33e", "#fff2bf"];
  const cosmos = ["#9c5064", "#df8ea6", gold[2]];
  const ivory = ["#947153", "#ecd5aa", gold[2]];
  const crackleGold = ["#a15a20", "#f2b74a", "#fff6d0"];
  const random = (min, max) => min + Math.random() * (max - min);
  const band = [[7, 8], [4, 5], [7, 8], [2, 3]];
  const rockets = [], embers = [], cores = [], queue = [];
  let width = 0, height = 0, ratio = 1, skyTop = 0, scale = 1;
  let frameId = 0, previous = 0, clock = 0, nextVolley = 0;
  let shown = false, volleyIndex = 0, lastCount = 0;

  function measure() {
    const rect = canvas.getBoundingClientRect();
    const newWidth = Math.round(rect.width);
    const newHeight = Math.round(rect.height);
    const newRatio = Math.min(window.devicePixelRatio || 1, fullScreenSlides.matches ? 1 : 1.5);
    skyTop = Math.max(0, masthead.getBoundingClientRect().bottom + 10 - rect.top);
    if (newWidth > 0 && newHeight > 0 &&
        (newWidth !== width || newHeight !== height || newRatio !== ratio)) {
      [width, height, ratio] = [newWidth, newHeight, newRatio];
      scale = Math.max(.64, Math.min(1.35, width / 720));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
  }

  function scheduleVolley() {
    // Alternate crowd-pleasing volleys with quieter ones, varying the actual count.
    const [low, high] = band[volleyIndex++ % band.length];
    let count = Math.random() < .5 ? low : high;
    if (count === lastCount) count = count === low ? high : low;
    lastCount = count;
    let offset = 0;
    const flip = Math.random() < .5;
    const crackleIndex = Math.floor(random(1, count));
    for (let i = 0; i < count; i++) {
      const side = (i % 2 === 0) === flip ? -1 : 1;
      // Keep most blooms beside the date; a few higher ones cross the open center.
      const middle = i > 3 && Math.random() < .35;
      const x = middle ? random(.32, .68) : .5 + side * random(.23, .39);
      queue.push({
        at: clock + offset, x, middle,
        colors: i % 5 === 1 ? cosmos : i % 5 === 3 ? ivory : gold,
        crackles: i === crackleIndex || (i > 0 && Math.random() < .24),
      });
      offset += random(.12, .33);
    }
    nextVolley = clock + offset + random(.65, 1.3);
  }

  function launch(shot) {
    const y0 = height * .604;
    const lowerSky = height * .49;
    const yMin = Math.min(lowerSky - 10, skyTop + 23 * scale);
    const skyDepth = Math.max(14, lowerSky - yMin);
    const finalY = yMin + skyDepth * (shot.middle ? random(.18, .43) : random(.23, .82));
    const finalX = shot.x * width;
    rockets.push({
      t: 0, life: random(.51, .97),
      x0: finalX + random(-.105, .105) * width, y0, finalX, finalY,
      colors: shot.colors, crackles: shot.crackles, trail: [],
    });
  }

  function explode(rocket) {
    const large = random(.68, 1.38);
    const size = scale * large;
    const count = Math.round(25 + large * 17);
    const phase = random(0, Math.PI * 2);
    cores.push({ x: rocket.finalX, y: rocket.finalY, age: 0, radius: 13 * size });
    for (let i = 0; i < count; i++) {
      const angle = phase + i / count * Math.PI * 2 + random(-.09, .09);
      const speed = random(36, 102) * size;
      const fork = rocket.crackles && i % 3 === 0;
      embers.push({
        x: rocket.finalX, y: rocket.finalY,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        age: 0, life: random(1.3, 2.6), weight: random(.85, 1.75) * scale,
        colors: rocket.colors, phase: random(0, 6.28), forkAt: fork ? random(.22, .57) : Infinity,
      });
    }
    if (embers.length > 420) embers.splice(0, embers.length - 420);
  }

  function forkSparks(ember) {
    const direction = Math.atan2(ember.vy, ember.vx);
    const turns = [-.82, -.31, .32, .83];
    for (const turn of turns) {
      const angle = direction + turn + random(-.14, .14);
      const speed = random(31, 62) * scale;
      embers.push({
        x: ember.x, y: ember.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        age: 0, life: random(.24, .55), weight: random(.9, 1.65) * scale,
        colors: crackleGold, phase: random(0, 6.28),
        forkAt: Infinity, jagged: true,
      });
    }
  }

  function streak(x0, y0, x1, y1, color, opacity, weight) {
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }

  function tick(now) {
    const mobile = fullScreenSlides.matches;
    if (mobile && previous && now - previous < 30) {
      frameId = requestAnimationFrame(tick);
      return;
    }
    const dt = previous ? Math.min((now - previous) / 1000, mobile ? .05 : .034) : 0;
    previous = now;
    clock += dt;
    if (clock >= nextVolley) scheduleVolley();
    while (queue.length && queue[0].at <= clock) launch(queue.shift());

    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += dt;
      const p = Math.min(1, r.t / r.life);
      if (p >= 1) { explode(r); rockets.splice(i, 1); continue; }
      const lift = 1 - (1 - p) ** 1.62;
      const x = r.x0 + (r.finalX - r.x0) * p ** 1.35;
      const y = r.y0 + (r.finalY - r.y0) * lift;
      r.trail.push([x, y]);
      if (r.trail.length > 8) r.trail.shift();
      for (let j = 1; j < r.trail.length; j++) {
        const [ax, ay] = r.trail[j - 1], [bx, by] = r.trail[j];
        streak(ax, ay, bx, by, gold[1], .75 * j / r.trail.length, (1 + j * .2) * scale);
      }
      streak(x, y + 3 * scale, x, y, gold[0], 1, 3.7 * scale);
      streak(x, y + 2 * scale, x, y, gold[2], 1, 1.95 * scale);
    }

    for (let i = cores.length - 1; i >= 0; i--) {
      const core = cores[i];
      core.age += dt;
      if (core.age >= .16) { cores.splice(i, 1); continue; }
      const radius = core.radius * (1 + core.age * 3);
      const glow = ctx.createRadialGradient(core.x, core.y, 0, core.x, core.y, radius);
      glow.addColorStop(0, gold[2]);
      glow.addColorStop(.26, "#ffd377a1");
      glow.addColorStop(1, "#ffc86400");
      ctx.fillStyle = glow;
      ctx.globalAlpha = .78 * (1 - core.age / .16);
      ctx.fillRect(core.x - radius, core.y - radius, radius * 2, radius * 2);
    }

    const gravity = 32 * scale;
    const damping = Math.exp(-1.42 * dt);
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.age += dt;
      if (e.age >= e.life) { embers.splice(i, 1); continue; }
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vx *= damping;
      e.vy = e.vy * damping + gravity * dt;
      if (e.age >= e.forkAt) { forkSparks(e); e.forkAt = Infinity; }
      const fade = (1 - e.age / e.life) ** .72;
      const shimmer = .9 + .1 * Math.sin(e.phase + e.age * 9);
      const tail = e.jagged ? .16 : e.age < .25 ? .12 : .19;
      const x0 = e.x - e.vx * tail, y0 = e.y - e.vy * tail;
      if (e.jagged) {
        const kink = Math.sin(e.phase) * 3.5 * scale;
        const midX = (x0 + e.x) * .5 + kink, midY = (y0 + e.y) * .5 - kink * .65;
        streak(x0, y0, midX, midY, e.colors[1], fade * .82, e.weight * 1.6);
        streak(midX, midY, e.x, e.y, e.colors[0], fade, e.weight * 1.6);
        streak(midX, midY, e.x, e.y, e.colors[2], fade * .9, e.weight * .63);
      } else {
        streak(x0, y0, e.x, e.y, e.colors[1], fade * .64, e.weight * 2.45);
        streak(x0, y0, e.x, e.y, e.colors[0], fade * shimmer, e.weight);
        streak(e.x - e.vx * .025, e.y - e.vy * .025, e.x, e.y, e.colors[2], fade, Math.max(.65, e.weight * .6));
      }
    }
    if (embers.length > 420) embers.splice(0, embers.length - 420);
    ctx.globalAlpha = 1;
    frameId = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frameId);
    frameId = previous = clock = nextVolley = 0;
    rockets.length = embers.length = cores.length = queue.length = 0;
    ctx.clearRect(0, 0, width, height);
  }

  function sync() {
    if (!shown || document.hidden) { if (frameId) stop(); return; }
    measure();
    if (!frameId) frameId = requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange", sync);
  new ResizeObserver(() => { if (shown) sync(); }).observe(canvas);
  return { show(visible) { if (visible !== shown) { shown = visible; sync(); } } };
}
