import { describe, expect, it } from 'vitest';
import questionBank from './data/questions.json';
import trainingQuestionBank from './data/trainingQuestions.json';
import {
  PASS_THRESHOLD,
  normalizeSavedState,
  calculateQuestionScore,
  getAchievement,
  getWeakConcepts
} from './gameLogic';

describe('game logic', () => {
  it('has 10 questions for each mission and unique identifiers', () => {
    const counts = Object.groupBy
      ? Object.groupBy(questionBank, (question) => question.mission)
      : questionBank.reduce((acc, question) => {
          acc[question.mission] = (acc[question.mission] || 0) + 1;
          return acc;
        }, {});

    expect([1, 2, 3, 4].every((mission) => counts[mission]?.length === 10 || counts[mission] === 10)).toBe(true);
    expect(new Set(questionBank.map((question) => question.id)).size).toBe(questionBank.length);
  });

  it('uses a training bank with no repeated question identifiers', () => {
    const challengeIds = new Set(questionBank.map((question) => question.id));
    expect(trainingQuestionBank.every((question) => !challengeIds.has(question.id))).toBe(true);
    for (const mission of [1, 2, 3, 4]) {
      expect(trainingQuestionBank.filter((question) => question.mission === mission)).toHaveLength(8);
    }
  });

  it('uses the centralized passing threshold', () => {
    expect(PASS_THRESHOLD).toBe(70);
  });

  it('awards points once and gives no points to a wrong answer', () => {
    expect(calculateQuestionScore(true, 10, false)).toBe(120);
    expect(calculateQuestionScore(true, 10, true)).toBe(100);
    expect(calculateQuestionScore(false, 10, false)).toBe(0);
  });

  it('never awards the ultimate trophy with an imperfect Final Boss', () => {
    expect(getAchievement(4, false, 90, false)).toBeNull();
    expect(getAchievement(4, true, 100, true)).toBeNull();
    expect(getAchievement(4, false, 100, true)).toBe('Bug Hunter Master');
  });

  it('awards standard missions at the pass threshold', () => {
    expect(getAchievement(1, false, 70, false)).toBe('Bronze');
    expect(getAchievement(2, false, 70, false)).toBe('Silver');
    expect(getAchievement(3, false, 70, false)).toBe('Gold');
  });

  it('normalizes malformed saved state', () => {
    expect(normalizeSavedState(null)).toEqual({
      unlocked: [1],
      completed: {},
      bestScores: {},
      achievements: [],
      attempts: []
    });
    expect(normalizeSavedState({ unlocked: [1, 99, 3, '2'], completed: null }).unlocked).toEqual([1, 3]);
  });

  it('builds weak points only from real incorrect answers', () => {
    const attempts = [{
      answers: [
        { concept: 'Pods', correct: false },
        { concept: 'Pods', correct: false },
        { concept: 'Ports', correct: true }
      ]
    }];
    expect(getWeakConcepts(attempts)).toEqual([['Pods', 2]]);
  });
});
