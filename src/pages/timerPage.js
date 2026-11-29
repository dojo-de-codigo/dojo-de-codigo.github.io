import { SITE_CONFIG } from "../config/site.config.js";
import {
  addParticipant,
  getCurrentRoles,
  removeParticipantAt,
  rotateParticipants,
  sanitizeParticipants,
  shuffleParticipants,
} from "../domain/rotationQueue.js";
import {
  clampDurationSeconds,
  computeRingOffset,
  formatClock,
  getTimerPhase,
  minutesAndSecondsToTotal,
  splitSeconds,
} from "../domain/timerEngine.js";
import { playRoundEndGong } from "../services/audioGongService.js";
import { storageService } from "../services/storageService.js";
import { el } from "../ui/dom.js";

const STORAGE_KEYS = Object.freeze({
  participants: "dojo_de_codigo_participants_v1",
  kataTitle: "dojo_de_codigo_kata_title_v1",
  durationSeconds: "dojo_de_codigo_duration_sec_v1",
});

const RING_CIRCUMFERENCE = 2 * Math.PI * 96;
const BASE_TITLE = "Timer ao vivo · {dojô de código}";

const STATUS_LABELS = Object.freeze({
  idle: "Pronto para começar",
  running: "Rodada em andamento",
  warning: "Últimos segundos da rodada!",
  paused: "Pausado",
  finished: "⏰ Tempo esgotado! Troque a dupla.",
});

/**
 * Composition Root da página dedicada do Timer (/timer/).
 */
function bootstrapTimerPage() {
  const displayEl = document.getElementById("timer-display");
  const statusEl = document.getElementById("timer-status");
  const roundEl = document.getElementById("timer-round-label");
  const progressEl = document.getElementById("timer-progress");
  const ringWrapEl = progressEl ? progressEl.closest(".timer-ring-wrap") : null;

  const startBtn = document.getElementById("timer-start");
  const pauseBtn = document.getElementById("timer-pause");
  const stopBtn = document.getElementById("timer-stop");
  const rotateBtn = document.getElementById("timer-rotate");
  const resetRoundsBtn = document.getElementById("timer-reset-rounds");
  const soundBtn = document.getElementById("timer-sound-btn");
  const soundIcon = document.getElementById("timer-sound-icon");
  const fullscreenBtn = document.getElementById("timer-fullscreen-btn");
  const kataTitleInput = document.getElementById("kata-title-input");

  const durationBtns = document.querySelectorAll("[data-minutes]");
  const customForm = document.getElementById("timer-custom-form");
  const customMinInput = document.getElementById("timer-custom-min");
  const customSecInput = document.getElementById("timer-custom-sec");

  const pilotEl = document.getElementById("current-pilot");
  const copilotEl = document.getElementById("current-copilot");
  const nextParticipantEl = document.getElementById("next-participant");
  const queueListEl = document.getElementById("queue-list");
  const queueCountEl = document.getElementById("queue-count");
  const queueForm = document.getElementById("queue-form");
  const participantInput = document.getElementById("participant-input");
  const shuffleBtn = document.getElementById("queue-shuffle");
  const clearBtn = document.getElementById("queue-clear");

  if (!displayEl || !startBtn || !pauseBtn || !stopBtn || !queueListEl) return;

  const defaults = SITE_CONFIG.timerDefaults;
  const fallbackDuration =
    defaults.roundMinutes * 60 + defaults.roundSeconds;

  const storedParticipants = storageService.getJson(
    STORAGE_KEYS.participants,
    null
  );
  const storedDuration = Number(
    storageService.getText(STORAGE_KEYS.durationSeconds, "")
  );

  const state = {
    participants: Array.isArray(storedParticipants)
      ? sanitizeParticipants(storedParticipants)
      : [...defaults.defaultParticipants],
    totalSeconds:
      Number.isFinite(storedDuration) && storedDuration >= defaults.minSeconds
        ? clampDurationSeconds(storedDuration)
        : fallbackDuration,
    remainingSeconds: 0,
    roundNumber: 1,
    running: false,
    soundEnabled: true,
    intervalId: null,
  };
  state.remainingSeconds = state.totalSeconds;

  if (kataTitleInput) {
    const savedTitle = storageService.getText(STORAGE_KEYS.kataTitle, "");
    if (savedTitle) kataTitleInput.value = savedTitle;
    kataTitleInput.addEventListener("input", () => {
      storageService.setText(STORAGE_KEYS.kataTitle, kataTitleInput.value);
    });
  }

  function syncInputsAndChips() {
    const { minutes, seconds } = splitSeconds(state.totalSeconds);
    if (customMinInput) customMinInput.value = String(minutes);
    if (customSecInput) customSecInput.value = String(seconds);

    durationBtns.forEach((btn) => {
      const presetSeconds = Number(btn.dataset.minutes) * 60;
      btn.classList.toggle("is-active", presetSeconds === state.totalSeconds);
    });
  }

  function renderTimer(customStatusMessage = "") {
    const clockText = formatClock(state.remainingSeconds);
    const phase = getTimerPhase({
      remainingSeconds: state.remainingSeconds,
      totalSeconds: state.totalSeconds,
      running: state.running,
      warningSeconds: defaults.warningSeconds,
    });

    displayEl.textContent = clockText;
    roundEl.textContent = `Rodada #${state.roundNumber}`;

    progressEl.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    progressEl.style.strokeDashoffset = String(
      computeRingOffset(
        state.remainingSeconds,
        state.totalSeconds,
        RING_CIRCUMFERENCE
      )
    );

    ringWrapEl.classList.toggle("is-warning", phase === "warning");
    ringWrapEl.classList.toggle("is-finished", phase === "finished");

    startBtn.disabled = state.running;
    pauseBtn.disabled = !state.running;
    stopBtn.disabled =
      !state.running && state.remainingSeconds === state.totalSeconds;

    startBtn.textContent = phase === "paused" ? "▶ Retomar" : "▶ Start";
    statusEl.textContent = customStatusMessage || STATUS_LABELS[phase];

    if (phase === "finished") {
      document.title = `⏰ Troca! · ${BASE_TITLE}`;
    } else if (phase === "running" || phase === "warning") {
      document.title = `${clockText} · ${BASE_TITLE}`;
    } else if (phase === "paused") {
      document.title = `⏸ ${clockText} · ${BASE_TITLE}`;
    } else {
      document.title = BASE_TITLE;
    }
  }

  function renderQueue() {
    const roles = getCurrentRoles(state.participants);
    pilotEl.textContent = roles.pilot || "Adicione alguém";
    copilotEl.textContent =
      roles.copilot ||
      (state.participants.length === 1 ? "Aguardando 2ª pessoa" : "—");
    if (nextParticipantEl) {
      nextParticipantEl.textContent = roles.nextUp || "—";
    }
    queueCountEl.textContent = String(state.participants.length);

    if (state.participants.length === 0) {
      queueListEl.replaceChildren(
        el("li", {
          className: "queue-item",
          textContent: "Nenhum participante na fila. Adicione nomes acima!",
        })
      );
      return;
    }

    const items = state.participants.map((name, index) => {
      const leftChildren = [
        el("span", { className: "queue-item__pos", textContent: `${index + 1}.` }),
        el("span", { textContent: name }),
      ];

      if (index === 0) {
        leftChildren.push(
          el("span", {
            className: "queue-item__role queue-item__role--pilot",
            textContent: "PILOTO",
          })
        );
      } else if (index === 1) {
        leftChildren.push(
          el("span", {
            className: "queue-item__role queue-item__role--copilot",
            textContent: "COPILOTO",
          })
        );
      }

      return el("li", { className: "queue-item" }, [
        el("div", { className: "queue-item__left" }, leftChildren),
        el("button", {
          type: "button",
          className: "queue-item__remove",
          "aria-label": `Remover ${name} da fila`,
          textContent: "×",
          onClick: () => {
            state.participants = removeParticipantAt(state.participants, index);
            storageService.setJson(STORAGE_KEYS.participants, state.participants);
            renderQueue();
          },
        }),
      ]);
    });

    queueListEl.replaceChildren(...items);
  }

  function clearTick() {
    state.running = false;
    if (state.intervalId !== null) {
      window.clearInterval(state.intervalId);
      state.intervalId = null;
    }
  }

  function applyDuration(newSeconds) {
    clearTick();
    state.totalSeconds = clampDurationSeconds(newSeconds);
    state.remainingSeconds = state.totalSeconds;
    storageService.setText(STORAGE_KEYS.durationSeconds, state.totalSeconds);
    syncInputsAndChips();
    renderTimer();
  }

  function rotatePair() {
    clearTick();
    if (state.participants.length > 1) {
      state.participants = rotateParticipants(state.participants);
      storageService.setJson(STORAGE_KEYS.participants, state.participants);
      renderQueue();
    }
    state.roundNumber += 1;
    state.remainingSeconds = state.totalSeconds;
    renderTimer();
  }

  function startTimer() {
    if (state.running) return;
    if (state.remainingSeconds === 0) rotatePair();
    state.running = true;
    renderTimer();
    state.intervalId = window.setInterval(() => {
      if (state.remainingSeconds > 0) {
        state.remainingSeconds -= 1;
        if (state.remainingSeconds === 0) {
          clearTick();
          if (state.soundEnabled) playRoundEndGong();
        }
        renderTimer();
      }
    }, 1000);
  }

  function pauseTimer() {
    if (!state.running) return;
    clearTick();
    renderTimer();
  }

  function stopTimer() {
    clearTick();
    state.remainingSeconds = state.totalSeconds;
    renderTimer();
  }

  function resetRounds() {
    clearTick();
    state.roundNumber = 1;
    state.remainingSeconds = state.totalSeconds;
    renderTimer("Reiniciado · Rodada #1");
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    soundBtn.setAttribute("aria-pressed", String(state.soundEnabled));
    soundIcon.textContent = state.soundEnabled ? "🔊" : "🔇";
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  startBtn.addEventListener("click", startTimer);
  pauseBtn.addEventListener("click", pauseTimer);
  stopBtn.addEventListener("click", stopTimer);
  rotateBtn.addEventListener("click", rotatePair);
  if (resetRoundsBtn) resetRoundsBtn.addEventListener("click", resetRounds);
  soundBtn.addEventListener("click", toggleSound);

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", toggleFullscreen);
    document.addEventListener("fullscreenchange", () => {
      fullscreenBtn.textContent = document.fullscreenElement
        ? "✕ Sair tela cheia"
        : "⛶ Tela cheia";
    });
  }

  durationBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mins = Number(btn.dataset.minutes);
      if (mins) applyDuration(mins * 60);
    });
  });

  if (customForm && customMinInput && customSecInput) {
    customForm.addEventListener("submit", (event) => {
      event.preventDefault();
      applyDuration(
        minutesAndSecondsToTotal(customMinInput.value, customSecInput.value)
      );
    });
  }

  queueForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const updated = addParticipant(state.participants, participantInput.value);
    if (updated.length === state.participants.length) return;
    state.participants = updated;
    participantInput.value = "";
    storageService.setJson(STORAGE_KEYS.participants, state.participants);
    renderQueue();
    participantInput.focus();
  });

  shuffleBtn.addEventListener("click", () => {
    state.participants = shuffleParticipants(state.participants);
    storageService.setJson(STORAGE_KEYS.participants, state.participants);
    renderQueue();
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      state.participants = [];
      storageService.setJson(STORAGE_KEYS.participants, state.participants);
      renderQueue();
    });
  }

  document.addEventListener("keydown", (event) => {
    const tag = (event.target && event.target.tagName) || "";
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey
    ) {
      return;
    }

    const key = event.key.toLowerCase();
    if (event.code === "Space") {
      event.preventDefault();
      if (state.running) pauseTimer();
      else startTimer();
    } else if (key === "s") {
      event.preventDefault();
      stopTimer();
    } else if (key === "n") {
      event.preventDefault();
      rotatePair();
    } else if (key === "r") {
      event.preventDefault();
      resetRounds();
    } else if (key === "f") {
      event.preventDefault();
      toggleFullscreen();
    } else if (key === "m") {
      event.preventDefault();
      toggleSound();
    }
  });

  syncInputsAndChips();
  renderTimer();
  renderQueue();
}

bootstrapTimerPage();
