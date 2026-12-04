export const PASS_THRESHOLD = 70;

export function normalizeSavedState(value) {
  const fallback = {
    unlocked: [1],
    completed: {},
    bestScores: {},
    achievements: [],
    attempts: []
  };
  if (!value || typeof value !== 'object') return fallback;

  const unlocked = Array.isArray(value.unlocked)
    ? [...new Set(value.unlocked.filter((id) => Number.isInteger(id) && id >= 1 && id <= 4))]
    : [1];
  if (!unlocked.includes(1)) unlocked.unshift(1);

  return {
    unlocked,
    completed: value.completed && typeof value.completed === 'object' ? value.completed : {},
    bestScores: value.bestScores && typeof value.bestScores === 'object'
      ? value.bestScores
      : {},
    achievements: Array.isArray(value.achievements)
      ? value.achievements.filter((item) => typeof item === 'string')
      : [],
    attempts: Array.isArray(value.attempts)
      ? value.attempts.filter((attempt) => attempt && typeof attempt === 'object')
      : []
  };
}

export function calculateQuestionScore(correct, timeLeft, training) {
  if (!correct) return 0;
  return 100 + (training ? 0 : Math.max(0, timeLeft) * 2);
}

export function getAchievement(missionId, training, percentage, perfect) {
  if (training) return null;
  if (missionId === 1 && percentage >= PASS_THRESHOLD) return 'Bronze';
  if (missionId === 2 && percentage >= PASS_THRESHOLD) return 'Silver';
  if (missionId === 3 && percentage >= PASS_THRESHOLD) return 'Gold';
  if (missionId === 4 && perfect) return 'Bug Hunter Master';
  return null;
}

export function getWeakConcepts(attempts, limit = 5) {
  const counts = {};
  attempts.forEach((attempt) => {
    attempt.answers?.forEach((answer) => {
      if (!answer.correct && answer.concept) {
        counts[answer.concept] = (counts[answer.concept] || 0) + 1;
      }
    });
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, limit);
}
