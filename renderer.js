const presets = [
  {
    name: "Classic",
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    sessionsBeforeLongBreak: 4
  },
  {
    name: "Deep",
    focusMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
    sessionsBeforeLongBreak: 3
  },
  {
    name: "Sprint",
    focusMinutes: 15,
    shortBreakMinutes: 3,
    longBreakMinutes: 10,
    sessionsBeforeLongBreak: 4
  }
];

const state = {
  presetIndex: 0,
  currentPhase: "focus",
  sessionInCycle: 1,
  completedFocusSessions: 0,
  completedFocusMinutes: 0,
  streak: 0,
  timerId: null,
  isRunning: false,
  remainingSeconds: presets[0].focusMinutes * 60,
  totalSeconds: presets[0].focusMinutes * 60,
  history: []
};

const elements = {
  phaseCard: document.getElementById("phase-card"),
  phaseLabel: document.getElementById("phase-label"),
  phaseDetail: document.getElementById("phase-detail"),
  timerCaption: document.getElementById("timer-caption"),
  timerValue: document.getElementById("timer-value"),
  timerSubtitle: document.getElementById("timer-subtitle"),
  ringProgress: document.getElementById("ring-progress"),
  toggleButton: document.getElementById("toggle-button"),
  resetButton: document.getElementById("reset-button"),
  skipButton: document.getElementById("skip-button"),
  presetGrid: document.getElementById("preset-grid"),
  sessionsCompleted: document.getElementById("sessions-completed"),
  minutesCompleted: document.getElementById("minutes-completed"),
  streakCompleted: document.getElementById("streak-completed"),
  historyList: document.getElementById("history-list")
};

const ringCircumference = 2 * Math.PI * 92;

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatTimestamp(date) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function getActivePreset() {
  return presets[state.presetIndex];
}

function syncCompactTimer() {
  const phaseConfig = getPhaseConfig();
  const statusLabel = state.isRunning ? "Running" : state.remainingSeconds === state.totalSeconds ? "Ready" : "Paused";

  window.pomodoreAPI.syncCompactTimer({
    phaseLabel: phaseConfig.label,
    timeRemaining: formatDuration(state.remainingSeconds),
    statusLabel
  });
}

function getPhaseConfig(phase = state.currentPhase) {
  const preset = getActivePreset();

  if (phase === "focus") {
    return {
      label: "Focus block",
      subtitle: "Protect the next stretch for one clear task.",
      seconds: preset.focusMinutes * 60
    };
  }

  const isLongBreak = phase === "longBreak";

  return {
    label: isLongBreak ? "Long reset" : "Short break",
    subtitle: isLongBreak ? "Step away and recover attention before the next round." : "Shake out the tension and reset your eyes.",
    seconds: (isLongBreak ? preset.longBreakMinutes : preset.shortBreakMinutes) * 60
  };
}

function setPhase(phase) {
  state.currentPhase = phase;
  const config = getPhaseConfig();
  state.totalSeconds = config.seconds;
  state.remainingSeconds = config.seconds;
}

function createPresetCards() {
  elements.presetGrid.innerHTML = "";

  presets.forEach((preset, index) => {
    const button = document.createElement("button");
    button.className = `preset-card${index === state.presetIndex ? " active" : ""}`;
    button.type = "button";
    button.innerHTML = `
      <strong>${preset.name}</strong>
      <span>${preset.focusMinutes}m focus</span>
      <span>${preset.shortBreakMinutes}m short break</span>
    `;

    button.addEventListener("click", () => {
      state.presetIndex = index;
      state.sessionInCycle = 1;
      stopTimer();
      setPhase("focus");
      window.pomodoreAPI.hideCompactTimer();
      createPresetCards();
      render();
    });

    elements.presetGrid.appendChild(button);
  });
}

function renderHistory() {
  elements.historyList.innerHTML = "";

  if (state.history.length === 0) {
    const empty = document.createElement("p");
    empty.className = "history-empty";
    empty.textContent = "No completed sessions yet.";
    elements.historyList.appendChild(empty);
    return;
  }

  state.history.slice(0, 6).forEach((entry) => {
    const row = document.createElement("article");
    row.className = "history-item";
    row.innerHTML = `
      <div>
        <div class="history-title">${entry.title}</div>
        <span class="history-meta">${formatTimestamp(entry.completedAt)}</span>
      </div>
      <div class="history-duration">${entry.durationMinutes}m</div>
    `;
    elements.historyList.appendChild(row);
  });
}

function render() {
  const phaseConfig = getPhaseConfig();
  const completionRatio = state.totalSeconds === 0 ? 0 : 1 - state.remainingSeconds / state.totalSeconds;
  const strokeOffset = ringCircumference * (1 - completionRatio);

  elements.phaseLabel.textContent = phaseConfig.label;
  elements.phaseDetail.textContent = `Session ${state.sessionInCycle} of ${getActivePreset().sessionsBeforeLongBreak}`;
  elements.timerCaption.textContent = state.isRunning ? "Time remaining" : "Next up";
  elements.timerValue.textContent = formatDuration(state.remainingSeconds);
  elements.timerSubtitle.textContent = phaseConfig.subtitle;
  elements.toggleButton.textContent = state.isRunning ? "Pause" : "Start";
  elements.sessionsCompleted.textContent = String(state.completedFocusSessions);
  elements.minutesCompleted.textContent = String(state.completedFocusMinutes);
  elements.streakCompleted.textContent = String(state.streak);
  elements.ringProgress.style.strokeDasharray = String(ringCircumference);
  elements.ringProgress.style.strokeDashoffset = String(strokeOffset);
  elements.phaseCard.style.background = state.currentPhase === "focus" ? "rgba(255, 255, 255, 0.72)" : "rgba(243, 209, 188, 0.7)";

  syncCompactTimer();
  renderHistory();
}

function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }

  state.isRunning = false;
}

function advancePhase() {
  const preset = getActivePreset();

  if (state.currentPhase === "focus") {
    state.completedFocusSessions += 1;
    state.completedFocusMinutes += preset.focusMinutes;
    state.streak += 1;
    state.history.unshift({
      title: `${preset.name} focus complete`,
      durationMinutes: preset.focusMinutes,
      completedAt: new Date()
    });

    const completedCycle = state.sessionInCycle >= preset.sessionsBeforeLongBreak;
    const nextPhase = completedCycle ? "longBreak" : "shortBreak";

    if (completedCycle) {
      state.sessionInCycle = 1;
    } else {
      state.sessionInCycle += 1;
    }

    setPhase(nextPhase);
    window.pomodoreAPI.notifyCycleComplete({
      title: nextPhase === "longBreak" ? "Long break started" : "Break started",
      body: completedCycle
        ? `You finished ${preset.sessionsBeforeLongBreak} focus sessions. Take a longer reset.`
        : "Focus block complete. Step away for a short break."
    });
  } else {
    setPhase("focus");
    window.pomodoreAPI.notifyCycleComplete({
      title: "Focus time",
      body: "Break complete. The next focus block is ready."
    });
  }

  render();
}

function tick() {
  if (state.remainingSeconds > 0) {
    state.remainingSeconds -= 1;
    render();
    return;
  }

  stopTimer();
  advancePhase();
}

elements.toggleButton.addEventListener("click", () => {
  if (state.isRunning) {
    stopTimer();
    render();
    return;
  }

  window.pomodoreAPI.showCompactTimer();
  state.isRunning = true;
  state.timerId = setInterval(tick, 1000);
  render();
});

elements.resetButton.addEventListener("click", () => {
  stopTimer();
  setPhase(state.currentPhase);
  window.pomodoreAPI.hideCompactTimer();
  render();
});

elements.skipButton.addEventListener("click", () => {
  stopTimer();
  if (state.currentPhase !== "focus") {
    state.streak = 0;
  }
  advancePhase();
});

createPresetCards();
render();
