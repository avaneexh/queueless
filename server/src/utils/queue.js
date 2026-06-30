const PRIORITY_SCORE = {
  vip: 0,
  senior: 1,
  priority: 2,
  normal: 3,
};

export const ACTIVE_WAITING_STATUSES = new Set(["waiting", "recalled"]);

const getTokenScore = (token) => {
  const base = PRIORITY_SCORE[token.priorityType] ?? PRIORITY_SCORE.normal;
  const recallBoost = token.status === "recalled" ? -0.5 : 0;
  return base + recallBoost;
};

export const sortQueueTokens = (tokens) =>
  [...tokens].sort((left, right) => {
    const leftServing = left.status === "serving";
    const rightServing = right.status === "serving";

    if (leftServing !== rightServing) {
      return leftServing ? -1 : 1;
    }

    const scoreDelta = getTokenScore(left) - getTokenScore(right);
    if (scoreDelta !== 0) {
      return scoreDelta;
    }

    return new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
  });

export const buildQueueMetrics = (tokens, averageServiceTime) => {
  const ordered = sortQueueTokens(tokens);
  let waitingIndex = 0;
  let servingAhead = 0;

  return ordered.map((token) => {
    if (token.status === "serving") {
      servingAhead += 1;
      return {
        ...token,
        queuePosition: 0,
        peopleAhead: 0,
        estimatedWaitMinutes: 0,
      };
    }

    const enrichedToken = {
      ...token,
      queuePosition: waitingIndex + 1,
      peopleAhead: waitingIndex + servingAhead,
      estimatedWaitMinutes: (waitingIndex + servingAhead) * averageServiceTime,
    };

    waitingIndex += 1;
    return enrichedToken;
  });
};

