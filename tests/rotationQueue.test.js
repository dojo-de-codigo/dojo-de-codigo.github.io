import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addParticipant,
  getCurrentRoles,
  removeParticipantAt,
  rotateParticipants,
  sanitizeParticipants,
  shuffleParticipants,
} from "../src/domain/rotationQueue.js";

describe("rotationQueue", () => {
  it("sanitiza espaços e valores vazios", () => {
    assert.deepEqual(sanitizeParticipants([" Ana ", "", "  ", "Bruno"]), [
      "Ana",
      "Bruno",
    ]);
  });

  it("adiciona e remove participantes de forma imutável", () => {
    const base = ["Ana", "Bruno"];
    const added = addParticipant(base, " Carla ");
    assert.deepEqual(base, ["Ana", "Bruno"]);
    assert.deepEqual(added, ["Ana", "Bruno", "Carla"]);

    const removed = removeParticipantAt(added, 1);
    assert.deepEqual(removed, ["Ana", "Carla"]);
  });

  it("rotaciona Piloto para o fim da fila e promove Copiloto", () => {
    const queue = ["Ana", "Bruno", "Carla", "Diego"];
    const next = rotateParticipants(queue);
    assert.deepEqual(next, ["Bruno", "Carla", "Diego", "Ana"]);
    assert.deepEqual(getCurrentRoles(next), {
      pilot: "Bruno",
      copilot: "Carla",
      nextUp: "Diego",
    });
  });

  it("indica retorno do piloto quando há apenas 2 participantes", () => {
    assert.deepEqual(getCurrentRoles(["Ana", "Bruno"]), {
      pilot: "Ana",
      copilot: "Bruno",
      nextUp: "Ana (volta)",
    });
  });

  it("embaralha mantendo todos os elementos", () => {
    const queue = ["Ana", "Bruno", "Carla", "Diego"];
    const shuffled = shuffleParticipants(queue, () => 0);
    assert.equal(shuffled.length, queue.length);
    assert.deepEqual([...shuffled].sort(), [...queue].sort());
  });
});
