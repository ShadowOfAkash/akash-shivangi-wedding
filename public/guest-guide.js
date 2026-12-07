const weddingTime = new Date(document.querySelector("#wedding-date").dateTime).getTime();
const countdown = document.querySelector(".countdown-time");
const daysLabel = countdown.querySelector("strong");
const clockLabel = countdown.querySelector("span");

function renderCountdown() {
  const seconds = Math.max(0, Math.ceil((weddingTime - Date.now()) / 1000));
  if (seconds === 0) {
    countdown.hidden = true;
    return;
  }

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;
  daysLabel.textContent = `${days} ${days === 1 ? "day" : "days"}`;
  clockLabel.textContent = `${hours}h ${minutes}m ${seconds % 60}s`;
  countdown.hidden = false;
  window.setTimeout(renderCountdown, 1000);
}

renderCountdown();
