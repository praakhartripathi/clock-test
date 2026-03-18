const phaseElement = document.getElementById("mini-phase");
const timeElement = document.getElementById("mini-time");
const statusElement = document.getElementById("mini-status");
const toggleButton = document.getElementById("mini-toggle");

window.pomodoreAPI.onCompactTimerState((payload) => {
  phaseElement.textContent = payload.phaseLabel;
  timeElement.textContent = payload.timeRemaining;
  statusElement.textContent = payload.statusLabel;
});

toggleButton.addEventListener("click", () => {
  window.pomodoreAPI.toggleMainWindow();
});
