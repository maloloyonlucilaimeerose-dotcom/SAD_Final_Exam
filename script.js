"use strict";

const focusDuration = 25 * 60;
const breakDuration = 5 * 60;

const display = document.querySelector("#timer-display");
const clockFace = document.querySelector("#clock-face");
const clockCaption = document.querySelector("#clock-caption");
const status = document.querySelector("#timer-status");
const startButton = document.querySelector("#start-button");
const resetButton = document.querySelector("#reset-button");
const modeButtons = [...document.querySelectorAll(".mode-button")];
const planChecks = [...document.querySelectorAll(".plan-check")];
const planProgressBar = document.querySelector("#plan-progress-bar");
const planProgressText = document.querySelector("#plan-progress-text");

let mode = "focus";
let remainingSeconds = focusDuration;
let intervalId = null;
let endTime = null;

function durationForMode() {
  return mode === "focus" ? focusDuration : breakDuration;
}

function renderTimer() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const time = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const progress = 1 - remainingSeconds / durationForMode();

  display.textContent = time;
  display.setAttribute("aria-label", `${minutes} minutes and ${seconds} seconds remaining`);
  clockFace.style.setProperty("--progress", `${progress * 360}deg`);
}

function stopTimer() {
  window.clearInterval(intervalId);
  intervalId = null;
  endTime = null;
}

function finishTimer() {
  stopTimer();
  remainingSeconds = 0;
  renderTimer();
  clockCaption.textContent = "SESSION COMPLETE";
  startButton.textContent = mode === "focus" ? "Start a break →" : "Back to focus →";
  status.textContent = mode === "focus"
    ? "Lovely work. Take a short break before your next session."
    : "Break time is over. You can start another focus session whenever you’re ready.";
}

function tick() {
  if (endTime === null) return;

  remainingSeconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
  renderTimer();

  if (remainingSeconds === 0) {
    finishTimer();
  }
}

function startTimer() {
  if (intervalId !== null) {
    remainingSeconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    stopTimer();
    clockCaption.textContent = "PAUSED";
    startButton.innerHTML = `Resume ${mode === "focus" ? "focus" : "break"} <span aria-hidden="true">→</span>`;
    status.textContent = "Paused. Pick it up again when you’re ready.";
    renderTimer();
    return;
  }

  if (remainingSeconds === 0) {
    remainingSeconds = durationForMode();
  }

  endTime = Date.now() + remainingSeconds * 1000;
  clockCaption.textContent = mode === "focus" ? "YOU’RE IN FOCUS" : "TAKE A BREATHER";
  startButton.innerHTML = "Pause session <span aria-hidden=\"true\">Ⅱ</span>";
  status.textContent = mode === "focus"
    ? "One thing at a time. You’ve got this."
    : "Step away from your screen and let your mind rest.";
  tick();

  if (remainingSeconds > 0) {
    intervalId = window.setInterval(tick, 250);
  }
}

function resetTimer() {
  stopTimer();
  remainingSeconds = durationForMode();
  clockCaption.textContent = "READY WHEN YOU ARE";
  startButton.innerHTML = `Start ${mode === "focus" ? "focus" : "break"} <span aria-hidden="true">→</span>`;
  status.textContent = "Take a breath. You can begin whenever you like.";
  renderTimer();
}

function chooseMode(nextMode) {
  mode = nextMode;
  modeButtons.forEach((button) => {
    const active = button.dataset.mode === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  resetTimer();
}

function updatePlanProgress() {
  const completed = planChecks.filter((checkbox) => checkbox.checked).length;
  planProgressBar.style.width = `${(completed / planChecks.length) * 100}%`;
  planProgressText.textContent = `${completed} of ${planChecks.length} ready`;
}

startButton.addEventListener("click", startTimer);
resetButton.addEventListener("click", resetTimer);

modeButtons.forEach((button) => {
  button.addEventListener("click", () => chooseMode(button.dataset.mode));
});

planChecks.forEach((checkbox) => {
  checkbox.addEventListener("change", updatePlanProgress);
});

renderTimer();
