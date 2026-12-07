const weddingTime = Date.parse(document.querySelector("#wedding-date").dateTime);
const countdownSection = document.querySelector("#countdown");
const countdown = countdownSection.querySelector(".countdown-time");
const daysLabel = countdown.querySelector(".countdown-number");
const unitLabel = countdown.querySelector(".countdown-unit");
const celebration = countdownSection.querySelector(".countdown-celebrate");
const day = 86_400_000;
let countdownTimer;

function renderCountdown() {
  window.clearTimeout(countdownTimer);
  const remaining = weddingTime - Date.now();
  if (!Number.isFinite(remaining)) return;
  const started = remaining <= 0;
  countdown.hidden = started;
  celebration.hidden = !started;
  if (started) return;

  const days = Math.floor(remaining / day);
  daysLabel.textContent = days ? String(days) : "<1";
  unitLabel.textContent = days > 1 ? "days to go" : "day to go";
  // Update at the next displayed-day boundary, not once per second.
  const untilChange = days ? remaining - days * day + 20 : remaining + 20;
  countdownTimer = window.setTimeout(renderCountdown, Math.max(20, untilChange));
}

renderCountdown();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) renderCountdown();
});
if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || entry.intersectionRatio < .26) return;
    countdownSection.setAttribute("data-countdown-entered", "");
    reveal.disconnect();
  }, { threshold: .26 });
  reveal.observe(countdownSection);
}
