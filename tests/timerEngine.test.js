import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clampDurationSeconds,
  computeRingOffset,
  formatClock,
  getTimerPhase,
  minutesAndSecondsToTotal,
  splitSeconds,
} from "../src/domain/timerEngine.js";

describe("timerEngine", () => {
  it("limita duração entre 5s e 120m", () => {
    assert.equal(clampDurationSeconds(0), 5);
    assert.equal(clampDurationSeconds(-10), 5);
    assert.equal(clampDurationSeconds(300), 300);
    assert.equal(clampDurationSeconds(99999), 7200);
    assert.equal(clampDurationSeconds("invalido"), 5);
  });

  it("converte minutos e segundos em total de segundos", () => {
    assert.equal(minutesAndSecondsToTotal(5, 0), 300);
    assert.equal(minutesAndSecondsToTotal(7, 30), 450);
    assert.equal(minutesAndSecondsToTotal(0, 2), 5);
  });

  it("formata o relógio em MM:SS e divide corretamente", () => {
    assert.equal(formatClock(300), "05:00");
    assert.equal(formatClock(65), "01:05");
    assert.equal(formatClock(0), "00:00");
    assert.deepEqual(splitSeconds(425), { minutes: 7, seconds: 5 });
  });

  it("calcula offset do anel SVG proporcionalmente", () => {
    assert.equal(computeRingOffset(300, 300, 600), 0);
    assert.equal(computeRingOffset(150, 300, 600), 300);
    assert.equal(computeRingOffset(0, 300, 600), 600);
  });

  it("identifica corretamente a fase do timer", () => {
    assert.equal(
      getTimerPhase({ remainingSeconds: 300, totalSeconds: 300, running: false }),
      "idle"
    );
    assert.equal(
      getTimerPhase({ remainingSeconds: 200, totalSeconds: 300, running: true }),
      "running"
    );
    assert.equal(
      getTimerPhase({ remainingSeconds: 20, totalSeconds: 300, running: true }),
      "warning"
    );
    assert.equal(
      getTimerPhase({ remainingSeconds: 200, totalSeconds: 300, running: false }),
      "paused"
    );
    assert.equal(
      getTimerPhase({ remainingSeconds: 0, totalSeconds: 300, running: false }),
      "finished"
    );
  });
});
