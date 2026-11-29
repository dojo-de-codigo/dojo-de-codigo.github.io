/**
 * Domínio puro da Fila de Rotação (Piloto, Copiloto e Plateia).
 * Todas as operações retornam novos arrays (imutabilidade).
 */

export function sanitizeParticipants(list) {
  if (!Array.isArray(list)) return [];
  return list.map((name) => String(name ?? "").trim()).filter(Boolean);
}

export function addParticipant(queue, rawName) {
  const name = String(rawName ?? "").trim();
  if (!name) return [...queue];
  return [...queue, name];
}

export function removeParticipantAt(queue, index) {
  if (index < 0 || index >= queue.length) return [...queue];
  return queue.filter((_, i) => i !== index);
}

/**
 * Rotaciona a dupla:
 * - Piloto atual (índice 0) vai para o final da fila
 * - Copiloto atual (índice 1) vira o novo Piloto (índice 0)
 * - Próximo da fila (índice 2) vira o novo Copiloto (índice 1)
 */
export function rotateParticipants(queue) {
  if (queue.length <= 1) return [...queue];
  const [previousPilot, ...rest] = queue;
  return [...rest, previousPilot];
}

export function shuffleParticipants(queue, randomFn = Math.random) {
  const copy = [...queue];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getCurrentRoles(queue) {
  return {
    pilot: queue[0] || null,
    copilot: queue[1] || null,
    nextUp: queue[2] || (queue.length === 2 ? `${queue[0]} (volta)` : null),
  };
}
