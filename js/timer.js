(() => {
  const config = window.DOJO_CONFIG || {};
  const defaults = config.timerDefaults || {};
  const BASE_TITLE = "Timer ao vivo · {dojô de código}";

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

  const CIRCUMFERENCE = 2 * Math.PI * 96; // r="96"
  const STORAGE_PARTICIPANTS = "dojo_de_codigo_participants_v1";
  const STORAGE_KATA = "dojo_de_codigo_kata_title_v1";
  const STORAGE_DURATION = "dojo_de_codigo_duration_sec_v1";
  const warningThreshold = defaults.warningSeconds || 30;

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined) continue;
      if (key === "className") {
        node.className = value;
      } else if (key === "textContent") {
        node.textContent = value;
      } else if (key.startsWith("on") && typeof value === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else {
        node.setAttribute(key, String(value));
      }
    }
    const list = Array.isArray(children) ? children : [children];
    for (const child of list) {
      if (child === null || child === undefined) continue;
      node.append(
        typeof child === "string" ? document.createTextNode(child) : child
      );
    }
    return node;
  }

  function loadParticipants() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_PARTICIPANTS) || "null"
      );
      if (Array.isArray(saved)) {
        return saved.map((s) => String(s).trim()).filter(Boolean);
      }
    } catch {
      // Ignora falhas em navegação privada
    }
    return [
      ...(defaults.defaultParticipants || ["Ana", "Bruno", "Carla", "Diego"]),
    ];
  }

  function loadDuration() {
    const fallback =
      (defaults.roundMinutes || 5) * 60 + (defaults.roundSeconds || 0);
    try {
      const saved = Number(localStorage.getItem(STORAGE_DURATION));
      if (Number.isFinite(saved) && saved >= 5 && saved <= 120 * 60) {
        return Math.floor(saved);
      }
    } catch {
      // Ignora
    }
    return fallback;
  }

  let participants = loadParticipants();
  let totalSeconds = loadDuration();
  let remainingSeconds = totalSeconds;
  let roundNumber = 1;
  let running = false;
  let soundEnabled = true;
  let intervalId = null;

  if (kataTitleInput) {
    try {
      const savedTitle = localStorage.getItem(STORAGE_KATA);
      if (savedTitle) kataTitleInput.value = savedTitle;
    } catch {
      // Ignora
    }
    kataTitleInput.addEventListener("input", () => {
      try {
        localStorage.setItem(STORAGE_KATA, kataTitleInput.value);
      } catch {
        // Ignora
      }
    });
  }

  function saveParticipants() {
    try {
      localStorage.setItem(STORAGE_PARTICIPANTS, JSON.stringify(participants));
    } catch {
      // Ignora
    }
  }

  function saveDuration() {
    try {
      localStorage.setItem(STORAGE_DURATION, String(totalSeconds));
    } catch {
      // Ignora
    }
  }

  function playGong() {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.2, now + idx * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.6);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.65);
      });
    } catch {
      // Ignora restrições de autoplay
    }
  }

  function formatClock(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function syncInputsAndChips() {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    if (customMinInput) customMinInput.value = String(mins);
    if (customSecInput) customSecInput.value = String(secs);

    durationBtns.forEach((b) => {
      const presetSeconds = Number(b.dataset.minutes) * 60;
      b.classList.toggle("is-active", presetSeconds === totalSeconds);
    });
  }

  function renderTimer() {
    const clockText = formatClock(remainingSeconds);
    displayEl.textContent = clockText;
    roundEl.textContent = `Rodada #${roundNumber}`;

    const ratio = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
    const offset = CIRCUMFERENCE * (1 - ratio);
    progressEl.style.strokeDasharray = String(CIRCUMFERENCE);
    progressEl.style.strokeDashoffset = String(offset);

    ringWrapEl.classList.toggle(
      "is-warning",
      remainingSeconds > 0 && remainingSeconds <= warningThreshold
    );
    ringWrapEl.classList.toggle("is-finished", remainingSeconds === 0);

    startBtn.disabled = running;
    pauseBtn.disabled = !running;
    stopBtn.disabled = !running && remainingSeconds === totalSeconds;
    if (resetRoundsBtn) {
      resetRoundsBtn.disabled =
        roundNumber === 1 && !running && remainingSeconds === totalSeconds;
    }

    if (remainingSeconds === 0) {
      statusEl.textContent = "⏰ Tempo esgotado! Troque a dupla.";
      startBtn.textContent = "▶ Start";
      document.title = `⏰ Troca! · ${BASE_TITLE}`;
    } else if (running) {
      statusEl.textContent =
        remainingSeconds <= warningThreshold
          ? "Últimos segundos da rodada!"
          : "Rodada em andamento";
      startBtn.textContent = "▶ Start";
      document.title = `${clockText} · ${BASE_TITLE}`;
    } else if (remainingSeconds < totalSeconds) {
      statusEl.textContent = "Pausado";
      startBtn.textContent = "▶ Retomar";
      document.title = `⏸ ${clockText} · ${BASE_TITLE}`;
    } else {
      statusEl.textContent = "Pronto para começar";
      startBtn.textContent = "▶ Start";
      document.title = BASE_TITLE;
    }
  }

  function renderQueue() {
    pilotEl.textContent = participants[0] || "Adicione alguém";
    copilotEl.textContent =
      participants[1] ||
      (participants.length === 1 ? "Aguardando 2ª pessoa" : "—");
    if (nextParticipantEl) {
      nextParticipantEl.textContent =
        participants[2] ||
        (participants.length === 2 ? `${participants[0]} (volta)` : "—");
    }
    queueCountEl.textContent = String(participants.length);

    if (participants.length === 0) {
      queueListEl.replaceChildren(
        el("li", {
          className: "queue-item",
          textContent: "Nenhum participante na fila. Adicione nomes acima!",
        })
      );
      return;
    }

    const items = participants.map((name, index) => {
      const leftChildren = [
        el("span", {
          className: "queue-item__pos",
          textContent: `${index + 1}.`,
        }),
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
            participants.splice(index, 1);
            saveParticipants();
            renderQueue();
          },
        }),
      ]);
    });

    queueListEl.replaceChildren(...items);
  }

  function clearTick() {
    running = false;
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function applyDurationSeconds(newTotal) {
    const clamped = Math.max(5, Math.min(120 * 60, Math.floor(newTotal)));
    clearTick();
    totalSeconds = clamped;
    remainingSeconds = clamped;
    saveDuration();
    syncInputsAndChips();
    renderTimer();
  }

  function rotatePair() {
    clearTick();
    if (participants.length > 1) {
      const previousPilot = participants.shift();
      participants.push(previousPilot);
      saveParticipants();
      renderQueue();
    }
    roundNumber += 1;
    remainingSeconds = totalSeconds;
    renderTimer();
  }

  function startTimer() {
    if (running) return;
    if (remainingSeconds === 0) {
      rotatePair();
    }
    running = true;
    renderTimer();
    intervalId = window.setInterval(() => {
      if (remainingSeconds > 0) {
        remainingSeconds -= 1;
        if (remainingSeconds === 0) {
          clearTick();
          playGong();
        }
        renderTimer();
      }
    }, 1000);
  }

  function pauseTimer() {
    if (!running) return;
    clearTick();
    renderTimer();
  }

  function stopTimer() {
    clearTick();
    remainingSeconds = totalSeconds;
    renderTimer();
  }

  function resetRounds() {
    clearTick();
    roundNumber = 1;
    remainingSeconds = totalSeconds;
    renderTimer();
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    soundBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function updateFullscreenButton() {
    if (!fullscreenBtn) return;
    fullscreenBtn.textContent = document.fullscreenElement
      ? "✕ Sair tela cheia"
      : "⛶ Tela cheia";
  }

  startBtn.addEventListener("click", startTimer);
  pauseBtn.addEventListener("click", pauseTimer);
  stopBtn.addEventListener("click", stopTimer);
  rotateBtn.addEventListener("click", rotatePair);
  if (resetRoundsBtn) {
    resetRoundsBtn.addEventListener("click", resetRounds);
  }
  soundBtn.addEventListener("click", toggleSound);

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", toggleFullscreen);
    document.addEventListener("fullscreenchange", updateFullscreenButton);
  }

  durationBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mins = Number(btn.dataset.minutes);
      if (!mins) return;
      applyDurationSeconds(mins * 60);
    });
  });

  if (customForm && customMinInput && customSecInput) {
    customForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const mins = Math.max(
        0,
        Math.min(120, Number(customMinInput.value) || 0)
      );
      const secs = Math.max(
        0,
        Math.min(59, Number(customSecInput.value) || 0)
      );
      const total = mins * 60 + secs;
      applyDurationSeconds(total < 5 ? 5 : total);
    });
  }

  queueForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = participantInput.value.trim();
    if (!name) return;
    participants.push(name);
    participantInput.value = "";
    saveParticipants();
    renderQueue();
    participantInput.focus();
  });

  shuffleBtn.addEventListener("click", () => {
    for (let i = participants.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [participants[i], participants[j]] = [participants[j], participants[i]];
    }
    saveParticipants();
    renderQueue();
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      participants = [];
      saveParticipants();
      renderQueue();
    });
  }

  // Atalhos de teclado (ignorados quando o usuário está digitando em um input)
  document.addEventListener("keydown", (event) => {
    const tag = (event.target && event.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    if (event.code === "Space") {
      event.preventDefault();
      if (running) pauseTimer();
      else startTimer();
    } else if (event.key.toLowerCase() === "s") {
      event.preventDefault();
      stopTimer();
    } else if (event.key.toLowerCase() === "n") {
      event.preventDefault();
      rotatePair();
    } else if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      resetRounds();
    } else if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      toggleFullscreen();
    } else if (event.key.toLowerCase() === "m") {
      event.preventDefault();
      toggleSound();
    }
  });

  syncInputsAndChips();
  renderTimer();
  renderQueue();
})();
