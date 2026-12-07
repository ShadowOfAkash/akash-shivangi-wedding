const journey = document.querySelector(".journey");
const stage = journey.querySelector(".stage");
const film = stage.querySelector(".mandap-film");
const poster = stage.querySelector(".mandap-scene");
const portraitLayout = window.matchMedia("(max-aspect-ratio: 4/5)");
const fullScreenSlides = window.matchMedia("(max-width: 767px), (pointer: coarse) and (max-width: 960px) and (orientation: landscape)");
const connection = navigator.connection;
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
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window) {
  const ceremonyObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const showing = entry.isIntersecting && entry.intersectionRatio >= .13;
      entry.target.toggleAttribute("data-florals-paused", !showing);
      if (showing) entry.target.setAttribute("data-ceremony-entered", "");
      if (!entry.isIntersecting) entry.target.removeAttribute("data-ceremony-entered");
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

function renderPhotoScenes(viewportHeight) {
  const dockTop = fullScreenSlides.matches ? 0 : navigationHeight;
  const availableHeight = Math.max(1, viewportHeight - dockTop);
  for (const { section, panel } of photoScenes) {
    const bounds = section.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= viewportHeight) continue;
    const panelHeight = panel.offsetHeight;
    const reveal = ease(0.18, 0.86, 1 - (bounds.top - dockTop) / availableHeight);
    const progress = pinnedProgress(bounds, panelHeight, dockTop);
    const drift = bounds.height > panelHeight + 1 ? 1 - 2 * progress :
      Math.max(-1, Math.min(1, (bounds.top - dockTop) / availableHeight));

    panel.style.setProperty("--scene-opacity", reveal);
    panel.style.setProperty("--scene-lift", `${18 * (1 - reveal)}px`);
    panel.style.setProperty("--scene-drift", `${panelHeight * 0.03 * drift}px`);
    if (section.classList.contains("event-scene")) {
      panel.style.setProperty("--ceremony-shift", `${panelHeight * 0.065 * drift}px`);
    }
    if (section.id === "story") {
      const namesIn = ease(0.32, 0.88, 1 - (bounds.top - dockTop) / availableHeight);
      const namesOut = ease(0.34, 0.58, progress);
      panel.style.setProperty("--story-names-alpha", namesIn * (1 - namesOut));
      panel.style.setProperty("--story-names-shift", `${16 * (1 - namesIn) - 28 * namesOut}px`);
      panel.style.setProperty("--story-date-rise", ease(0.61, 0.94, progress));
      panel.style.setProperty("--story-date-alpha", ease(0.64, 0.80, progress));
      panel.toggleAttribute("data-date-reveal", progress >= 0.63);
    }
  }
}

function seekFilm() {
  if (motionPreference.matches || !Number.isFinite(film.duration) || film.seeking) return;

  const lastFrame = Math.max(0, film.duration - 1 / 24);
  const time = filmProgress * lastFrame;
  if (Math.abs(film.currentTime - time) >= 1 / 60) {
    film.currentTime = time;
  } else if (filmProgress > 0 && film.readyState >= 2) {
    film.setAttribute("data-frame-ready", "");
  }
}

function showDecodedFrame() {
  film.toggleAttribute("data-frame-ready", filmProgress > 0 && film.readyState >= 2);
  seekFilm();
}

function render() {
  frame = 0;
  const viewportHeight = window.innerHeight;
  const bounds = journey.getBoundingClientRect();
  masthead.toggleAttribute("data-over-content", window.scrollY > 12);
  if (motionPreference.matches) return;
  renderPhotoScenes(viewportHeight);
  if (bounds.bottom <= 0 || bounds.top >= viewportHeight) return;

  const progress = pinnedProgress(bounds, stage.offsetHeight);
  const arrivalTime = ease(0.82, 1, progress);
  const titleFade = ease(0.015, 0.13, progress);
  const messageReveal = ease(0.12, 0.23, progress);
  const messageFill = clamp((progress - 0.25) / 0.45) * invitationWords.length;
  const messageFade = ease(0.82, 1, progress);
  const messageOpacity = messageReveal * (1 - messageFade);

  filmProgress = clamp((progress - 0.025) / 0.975);
  stage.style.setProperty("--slide-shift", Math.min(progress * 5, 1));
  const source = portraitLayout.matches ? "/assets/mandap-portrait.mp4" : "/assets/mandap-wide.mp4";
  if (film.getAttribute("src") !== source && poster.complete &&
      !connection?.saveData && !["slow-2g", "2g"].includes(connection?.effectiveType)) {
    film.removeAttribute("data-frame-ready");
    film.preload = "auto";
    film.src = source;
    film.load();
  }
  if (!filmProgress) film.removeAttribute("data-frame-ready");
  seekFilm();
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
    film.removeAttribute("data-frame-ready");
    if (film.hasAttribute("src")) {
      film.removeAttribute("src");
      film.load();
    }

    cancelAnimationFrame(frame);
    frame = 0;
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

weddingMusic.volume = 0.4;
weddingMusic.addEventListener("play", reflectMusicPlayback);
weddingMusic.addEventListener("pause", reflectMusicPlayback);
weddingMusic.addEventListener("error", () => {
  musicToggle.disabled = true;
  musicToggle.setAttribute("aria-label", "Music unavailable");
  musicLabel.textContent = "Music unavailable";
});
musicToggle.addEventListener("click", () => {
  if (weddingMusic.paused) {
    weddingMusic.play().catch(reflectMusicPlayback);
  } else {
    weddingMusic.pause();
  }
});
musicToggle.hidden = false;
