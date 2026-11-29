/**
 * Domínio puro do Cronômetro de Dojo.
 * Sem dependências de DOM, browser ou timers externos.
 */

export const MIN_DURATION_SECONDS = 5;
export const MAX_DURATION_SECONDS = 120 * 60;

export function clampDurationSeconds(
  seconds,
  min = MIN_DURATION_SECONDS,
  max = MAX_DURATION_SECONDS
) {
  const numeric = Number(seconds);
  if (!Number.isFinite(numeric)) return min;
  return Math.max(min, Math.min(max, Math.floor(numeric)));
}

export function minutesAndSecondsToTotal(minutes, seconds) {
  const safeMin = Math.max(0, Math.min(120, Math.floor(Number(minutes) || 0)));
  const safeSec = Math.max(0, Math.min(59, Math.floor(Number(seconds) || 0)));
  return clampDurationSeconds(safeMin * 60 + safeSec);
}

export function splitSeconds(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  return {
    minutes: Math.floor(safe / 60),
    seconds: safe % 60,
  };
}

export function formatClock(totalSeconds) {
  const { minutes, seconds } = splitSeconds(totalSeconds);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
    2,
    "0"
  )}`;
}

export function computeRingOffset(remainingSeconds, totalSeconds, circumference) {
  if (totalSeconds <= 0) return circumference;
  const ratio = Math.max(0, Math.min(1, remainingSeconds / totalSeconds));
  return circumference * (1 - ratio);
}

export function getTimerPhase({
  remainingSeconds,
  totalSeconds,
  running,
  warningSeconds = 30,
}) {
  if (remainingSeconds === 0) return "finished";
  if (running && remainingSeconds <= warningSeconds) return "warning";
  if (running) return "running";
  if (remainingSeconds < totalSeconds) return "paused";
  return "idle";
}
