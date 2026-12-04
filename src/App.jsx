import React, { useEffect, useMemo, useRef, useState } from 'react';
import questionBank from './data/questions.json';
import trainingQuestionBank from './data/trainingQuestions.json';
import {
  PASS_THRESHOLD,
  normalizeSavedState,
  getAchievement,
  calculateQuestionScore,
  getWeakConcepts
} from './gameLogic';

const STORAGE_KEY = 'bug-hunter-state-v1';

const MISSIONS = [
  { id: 1, title: 'Docker Hunter', short: 'Docker', description: 'Images, conteneurs, Dockerfile et commandes essentielles.', accent: 'cyan', icon: 'DH' },
  { id: 2, title: 'Docker Hub Explorer', short: 'Docker Hub', description: 'Registries, tags, pull, push et publication.', accent: 'violet', icon: 'RH' },
  { id: 3, title: 'Kubernetes Master', short: 'Kubernetes', description: 'Architecture, Pods, Deployments, Services et kubectl.', accent: 'green', icon: 'KM' },
  { id: 4, title: 'Final Boss', short: 'Challenge', description: 'Scénarios pratiques mêlant Docker, registry et Kubernetes.', accent: 'gold', icon: 'FB' }
];

const INITIAL_STATE = {
  unlocked: [1],
  completed: {},
  bestScores: {},
  achievements: [],
  attempts: []
};

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return normalizeSavedState(stored);
  } catch {
    return INITIAL_STATE;
  }
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

function TrophyArt({ type = 'bronze', unlocked = true, size = 'card' }) {
  const palette = {
    bronze: { main: '#d99057', light: '#ffd0a3', dark: '#70401f', glow: 'rgba(217,144,87,.28)' },
    silver: { main: '#b9c4d3', light: '#eff7ff', dark: '#697587', glow: 'rgba(185,196,211,.28)' },
    gold: { main: '#ffc44d', light: '#fff1a8', dark: '#a8751d', glow: 'rgba(255,196,77,.32)' },
    master: { main: '#ffc44d', light: '#fff4b0', dark: '#9a6517', glow: 'rgba(255,196,77,.38)' }
  };
  const colors = palette[type] || palette.bronze;
  const safeId = `trophy-${type}-${size}`;

  return (
    <div
      className={`trophy-art ${type} ${unlocked ? 'unlocked' : 'locked'} trophy-${size}`}
      style={{ '--trophy-glow': colors.glow }}
      role="img"
      aria-label={`${type} trophy ${unlocked ? 'unlocked' : 'locked'}`}
    >
      <svg viewBox="0 0 160 160" aria-hidden="true">
        <defs>
          <linearGradient id={`${safeId}-cup`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={colors.light} />
            <stop offset=".48" stopColor={colors.main} />
            <stop offset="1" stopColor={colors.dark} />
          </linearGradient>
          <linearGradient id={`${safeId}-base`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={colors.light} />
            <stop offset="1" stopColor={colors.dark} />
          </linearGradient>
          <filter id={`${safeId}-shadow`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#05070c" floodOpacity=".75" />
          </filter>
        </defs>
        <ellipse className="trophy-shadow" cx="80" cy="143" rx="42" ry="7" />
        <g filter={`url(#${safeId}-shadow)`} className="trophy-body">
          <path d="M50 39h60v18c0 27-13 46-30 46S50 84 50 57V39z" fill={`url(#${safeId}-cup)`} />
          <path d="M50 48H31c1 29 13 43 31 46" fill="none" stroke={`url(#${safeId}-cup)`} strokeWidth="10" strokeLinecap="round" />
          <path d="M110 48h19c-1 29-13 43-31 46" fill="none" stroke={`url(#${safeId}-cup)`} strokeWidth="10" strokeLinecap="round" />
          <path d="M80 102v22" stroke={colors.dark} strokeWidth="12" />
          <path d="M57 122h46l9 15H48l9-15z" fill={`url(#${safeId}-base)`} />
          <rect x="43" y="137" width="74" height="11" rx="4" fill={`url(#${safeId}-base)`} />
          <ellipse cx="80" cy="38" rx="30" ry="7" fill={colors.light} opacity=".95" />
          {type === 'master' ? (
            <path d="M80 60l7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2 7-14z" fill="#fff4b0" opacity=".95" />
          ) : (
            <circle cx="80" cy="73" r="12" fill={colors.light} opacity=".32" />
          )}
          <path className="trophy-shine" d="M58 49c3 25 9 39 22 48" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".42" />
        </g>
        {!unlocked && (
          <g className="trophy-lock">
            <circle cx="80" cy="82" r="23" fill="#090b12" stroke="#697287" strokeWidth="3" />
            <rect x="68" y="82" width="24" height="20" rx="4" fill="#697287" />
            <path d="M72 82v-7a8 8 0 0116 0v7" fill="none" stroke="#697287" strokeWidth="5" />
          </g>
        )}
        {unlocked && (
          <g className="trophy-sparks">
            <circle cx="28" cy="43" r="2" />
            <circle cx="132" cy="58" r="2" />
            <circle cx="122" cy="22" r="2" />
          </g>
        )}
      </svg>
    </div>
  );
}

function Icon({ name }) {
  const icons = {
    home: '⌂', missions: '▦', dashboard: '◫', trophy: '◆',
    clock: '◷', target: '◎', bolt: 'ϟ', shield: '⬡'
  };
  return <span className="icon" aria-hidden="true">{icons[name] || '•'}</span>;
}

export default function App() {
  const [page, setPage] = useState('home');
  const [game, setGame] = useState(null);
  const [state, setState] = useState(loadState);
  const [review, setReview] = useState(null);
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const navigate = (next) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startMission = (missionId, training = false) => {
    const mission = MISSIONS.find((item) => item.id === missionId);
    if (!training && !state.unlocked.includes(missionId)) return;

    const sourceBank = training ? trainingQuestionBank : questionBank;
    const prepared = shuffle(sourceBank.filter((q) => q.mission === missionId)).map((q) => ({
      ...q,
      shuffledOptions: shuffle(q.options)
    }));

    setGame({
      mission,
      training,
      questions: prepared,
      index: 0,
      score: 0,
      correct: 0,
      streak: 0,
      answers: [],
      timeLeft: 20,
      startedAt: Date.now(),
      elapsed: 0,
      locked: false
    });
    setPage('game');
  };

  const resetProgress = () => {
    setShowReset(true);
  };

  const confirmReset = () => {
    setState(normalizeSavedState(null));
    setShowReset(false);
    navigate('dashboard');
  };

  return (
    <div className="app-shell">
      <Header page={page} navigate={navigate} />
      <main>
        {page === 'home' && <Home navigate={navigate} startMission={startMission} state={state} />}
        {page === 'missions' && <Missions state={state} startMission={startMission} />}
        {page === 'dashboard' && <Dashboard state={state} resetProgress={resetProgress} />}
        {page === 'achievements' && <Achievements state={state} />}
        {page === 'game' && game && (
          <Quiz
            game={game}
            setGame={setGame}
            state={state}
            setState={setState}
            setReview={setReview}
            setPage={setPage}
          />
        )}
        {page === 'results' && review && (
          <Results
            review={review}
            navigate={navigate}
            startMission={startMission}
          />
        )}
      </main>
      {showReset && (
        <div className="modal-backdrop" role="presentation">
          <div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title">
            <span className="modal-icon">⌫</span>
            <h2 id="reset-title">Reset all progress?</h2>
            <p>This removes unlocked missions, scores, achievements and attempt history.</p>
            <div>
              <button className="ghost-btn" onClick={() => setShowReset(false)}>Cancel</button>
              <button className="danger-btn" onClick={confirmReset}>Reset everything</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Header({ page, navigate }) {
  const items = [
    ['home', 'Home', 'home'],
    ['missions', 'Missions', 'missions'],
    ['dashboard', 'Dashboard', 'dashboard'],
    ['achievements', 'Achievements', 'trophy']
  ];
  return (
    <header className="topbar">
      <button className="brand" onClick={() => navigate('home')} aria-label="Accueil Bug Hunter">
        <span className="brand-mark"><span>BUG</span><b>H</b></span>
        <span>BUG <strong>HUNTER</strong></span>
      </button>
      <nav>
        {items.map(([id, label, icon]) => (
          <button key={id} className={page === id ? 'active' : ''} onClick={() => navigate(id)}>
            <Icon name={icon} /><span>{label}</span>
          </button>
        ))}
      </nav>
    </header>
  );
}

function Home({ navigate, startMission, state }) {
  const completedCount = Object.keys(state.completed).length;
  return (
    <section className="home-page">
      <div className="hero-grid">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> INTERACTIVE DEVOPS TRAINING</div>
          <h1>Hunt the bugs.<br /><span>Master DevOps.</span></h1>
          <p>Progresse à travers quatre missions, teste tes connaissances sur Docker, Docker Hub et Kubernetes, et décroche le badge ultime.</p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => navigate('missions')}>
              Start Hunting <span>→</span>
            </button>
            <button className="ghost-btn" onClick={() => navigate('dashboard')}>
              View Progress
            </button>
          </div>
          <div className="hero-stats">
            <div><strong>4</strong><span>Missions</span></div>
            <div><strong>40</strong><span>Challenges</span></div>
            <div><strong>{PASS_THRESHOLD}%</strong><span>To unlock</span></div>
          </div>
        </div>

        <div className="radar-card" aria-label="Aperçu des domaines">
          <div className="radar">
            <div className="radar-ring ring-one" />
            <div className="radar-ring ring-two" />
            <div className="radar-sweep" />
            <div className="radar-node n1"><span>DH</span></div>
            <div className="radar-node n2"><span>RH</span></div>
            <div className="radar-node n3"><span>KM</span></div>
          </div>
          <div className="radar-status"><span>4 MISSION TRACK</span><strong>{completedCount}/4 COMPLETED</strong></div>
        </div>
      </div>

      <div className="domain-section">
        <div className="section-heading">
          <div><span>01</span><h2>Choose your target</h2></div>
          <button onClick={() => navigate('missions')}>All missions →</button>
        </div>
        <div className="domain-grid">
          {MISSIONS.slice(0, 3).map((mission) => (
            <article className={`domain-card ${mission.accent}`} key={mission.id}>
              <div className="domain-top"><span className="domain-icon">{mission.icon}</span><b>0{mission.id}</b></div>
              <h3>{mission.short}</h3>
              <p>{mission.description}</p>
              <button onClick={() => state.unlocked.includes(mission.id) ? startMission(mission.id) : navigate('missions')}>
                {state.unlocked.includes(mission.id) ? 'Start mission' : 'Locked'} <span>→</span>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Missions({ state, startMission }) {
  return (
    <section className="page-content">
      <div className="page-heading">
        <div><span className="kicker">MISSION CONTROL</span><h1>Choose your hunt</h1></div>
        <div className="global-progress">
          <span>Global progression</span>
          <strong>{Object.keys(state.completed).length}/4</strong>
          <div><i style={{ width: `${Object.keys(state.completed).length * 25}%` }} /></div>
        </div>
      </div>
      <div className="mission-track">
        {MISSIONS.map((mission, index) => {
          const unlocked = state.unlocked.includes(mission.id);
          const completed = Boolean(state.completed[mission.id]);
          const best = state.bestScores[mission.id];
          return (
            <article className={`mission-card ${mission.accent} ${completed ? 'completed' : ''} ${!unlocked ? 'locked' : ''}`} key={mission.id}>
              {index < MISSIONS.length - 1 && <div className="track-line" />}
              <div className="mission-node">{completed ? '✓' : unlocked ? mission.icon : '⌑'}</div>
              <div className="mission-card-body">
                <div className="mission-status">{completed ? 'COMPLETED' : unlocked ? 'AVAILABLE' : 'LOCKED'}</div>
                <span className="mission-number">MISSION 0{mission.id}</span>
                <h2>{mission.title}</h2>
                <p>{mission.description}</p>
                {best && <div className="best-score">Best score <strong>{best.score}%</strong></div>}
                <div className="mission-actions">
                  <button disabled={!unlocked} className="primary-btn" onClick={() => startMission(mission.id)}>
                    {completed ? 'Rejouer' : unlocked ? 'Start challenge' : 'Locked'} <span>→</span>
                  </button>
                  {unlocked && (
                    <button className="training-btn" onClick={() => startMission(mission.id, true)}>Training</button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Quiz({ game, setGame, state, setState, setReview, setPage }) {
  const { mission, questions, index, locked } = game;
  const question = questions[index];
  const [feedback, setFeedback] = useState(null);
  const validationRef = useRef(false);

  useEffect(() => {
    if (!game || game.training || locked || feedback) return;
    const timer = window.setInterval(() => {
      setGame((current) => {
        if (!current || current.locked) return current;
        if (current.timeLeft <= 1) {
          return { ...current, timeLeft: 0, elapsed: current.elapsed + 1 };
        }
        return { ...current, timeLeft: current.timeLeft - 1, elapsed: current.elapsed + 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [game?.index, game?.training, locked, feedback, setGame]);

  useEffect(() => {
    if (game?.training || locked || feedback) return;
    if (game?.timeLeft === 0) {
      answerQuestion(null);
    }
  }, [game?.timeLeft]);

  const answerQuestion = (optionId) => {
    if (locked || validationRef.current) return;
    validationRef.current = true;
    const correct = optionId === question.correctId;
    const nextScore = game.score + calculateQuestionScore(correct, game.timeLeft, game.training);
    const nextCorrect = correct ? game.correct + 1 : game.correct;
    const nextStreak = correct ? game.streak + 1 : 0;
    setFeedback({ correct, selected: optionId });
    setGame({
      ...game,
      locked: true,
      score: nextScore,
      correct: nextCorrect,
      streak: nextStreak,
      answers: [...game.answers, {
        questionId: question.id,
        question: question.question,
        selectedId: optionId,
        correctId: question.correctId,
        correct,
        explanation: question.explanation,
        command: question.command,
        concept: question.concept,
        options: question.shuffledOptions
      }]
    });
  };

  const nextQuestion = () => {
    validationRef.current = false;
    if (index + 1 >= questions.length) {
      finishGame();
      return;
    }
    setFeedback(null);
    setGame((current) => ({
      ...current,
      index: current.index + 1,
      timeLeft: 20,
      locked: false
    }));
  };

  const finishGame = () => {
    const elapsed = game.training
      ? Math.round((Date.now() - game.startedAt) / 1000)
      : game.elapsed;
    const total = game.questions.length;
    const percentage = Math.round((game.correct / total) * 100);
    const perfect = percentage === 100;
    const passed = percentage >= PASS_THRESHOLD;
    const achievement = getAchievement(game.mission.id, game.training, percentage, perfect);

    const result = {
      missionId: game.mission.id,
      missionTitle: game.mission.title,
      training: game.training,
      date: new Date().toISOString(),
      score: game.score,
      correct: game.correct,
      incorrect: total - game.correct,
      percentage,
      elapsed,
      answers: game.answers,
      achievement
    };

    setReview(result);

    if (!game.training) {
      setState((current) => {
        const completed = passed
          ? { ...current.completed, [game.mission.id]: true }
          : current.completed;
        const unlocked = [...current.unlocked];
        if (passed && game.mission.id < 4 && !unlocked.includes(game.mission.id + 1)) {
          unlocked.push(game.mission.id + 1);
        }
        const achievements = [...current.achievements];
        if (achievement && !achievements.includes(achievement)) achievements.push(achievement);
        const previousBest = current.bestScores[game.mission.id];
        const previousRate = previousBest?.score ?? -1;
        const previousPoints = previousBest?.points ?? -1;
        const bestScores = {
          ...current.bestScores,
          [game.mission.id]: {
            score: Math.max(previousRate, percentage),
            points: Math.max(previousPoints, game.score),
            date: percentage >= previousRate
              ? result.date
              : previousBest?.date
          }
        };
        return {
          ...current,
          completed,
          unlocked,
          achievements,
          bestScores,
          attempts: [{ ...result, id: crypto.randomUUID() }, ...current.attempts].slice(0, 100)
        };
      });
    }

    setPage('results');
  };

  const progress = ((index + (feedback ? 1 : 0)) / questions.length) * 100;

  return (
    <section className="quiz-page">
      <div className="quiz-header">
        <button className="quit-btn" onClick={() => setPage('missions')}>← Missions</button>
        <div className="quiz-mission">
          <span>{mission.icon}</span>
          <div><small>{game.training ? 'TRAINING MODE' : 'CHALLENGE MODE'}</small><strong>{mission.title}</strong></div>
        </div>
        <div className="quiz-stat"><Icon name="target" /><span>Score</span><strong>{game.score}</strong></div>
        <div className={`quiz-stat timer ${game.timeLeft <= 5 && !game.training ? 'danger' : ''}`}>
          <Icon name="clock" /><span>Time</span><strong>{game.training ? '∞' : formatTime(game.timeLeft)}</strong>
        </div>
      </div>

      <div className="question-progress"><i style={{ width: `${progress}%` }} /></div>

      <div className="question-layout">
        <aside className="question-meta">
          <span>QUESTION</span>
          <strong>{String(index + 1).padStart(2, '0')}</strong>
          <small>/ {String(questions.length).padStart(2, '0')}</small>
          <div className={`difficulty ${question.difficulty.toLowerCase()}`}>{question.difficulty}</div>
        </aside>

        <div className="question-main">
          <div className="concept-label">{question.domain} · {question.concept}</div>
          <h1>{question.question}</h1>

          <div className="answer-grid">
            {question.shuffledOptions.map((option, optionIndex) => {
              const selected = feedback?.selected === option.id;
              const correct = feedback && option.id === question.correctId;
              const wrong = selected && !correct;
              return (
                <button
                  key={option.id}
                  disabled={locked}
                  className={`answer-card ${correct ? 'correct' : ''} ${wrong ? 'wrong' : ''}`}
                  onClick={() => answerQuestion(option.id)}
                >
                  <span className="answer-key">{String.fromCharCode(65 + optionIndex)}</span>
                  <span>{option.text}</span>
                  {correct && <b className="answer-result">✓</b>}
                  {wrong && <b className="answer-result">×</b>}
                </button>
              );
            })}
          </div>

          {feedback && (
            <div className={`feedback ${feedback.correct ? 'success' : 'error'}`}>
              <div className="feedback-icon">{feedback.correct ? '✓' : '×'}</div>
              <div>
                <strong>{feedback.correct ? 'Correct hit!' : 'Bug detected!'}</strong>
                <p>{question.explanation}</p>
                {question.command && <code>{question.command}</code>}
              </div>
              <button onClick={nextQuestion}>
                {index + 1 >= questions.length ? 'See results' : 'Next question'} →
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="quiz-footer">
        <span>Streak <strong>{game.streak}</strong></span>
        <span>Correct <strong>{game.correct}/{questions.length}</strong></span>
      </div>
    </section>
  );
}

function Results({ review, navigate, startMission }) {
  const passed = review.percentage >= PASS_THRESHOLD;
  return (
    <section className="results-page">
      {review.achievement === 'Bug Hunter Master' && (
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 28 }, (_, index) => (
            <i key={index} style={{ '--i': index, '--x': `${(index * 37) % 100}%` }} />
          ))}
        </div>
      )}
      <div className={`result-hero ${review.achievement ? 'master' : ''}`}>
        <div className={`result-badge ${review.achievement ? 'has-trophy' : ''}`}>
          {review.achievement ? (
            <TrophyArt
              type={review.achievement === 'Bug Hunter Master' ? 'master' : review.achievement.toLowerCase()}
              size="result"
            />
          ) : passed ? '◆' : '⌁'}
        </div>
        <span className="kicker">{review.training ? 'TRAINING COMPLETE' : 'MISSION REPORT'}</span>
        <h1>{review.achievement === 'Bug Hunter Master' ? 'BUG HUNTER MASTER!' : passed ? 'Mission accomplished!' : 'Keep hunting!'}</h1>
        <p>{review.training ? 'Les statistiques officielles n’ont pas été modifiées.' : review.achievement ? `Récompense obtenue : ${review.achievement}` : passed ? 'Mission réussie. Le prochain parcours est disponible.' : 'Cette mission nécessite encore quelques révisions.'}</p>

        <div className="result-score"><strong>{review.percentage}%</strong><span>Success rate</span></div>
        <div className="result-stats">
          <div><strong>{review.correct}</strong><span>Correct</span></div>
          <div><strong>{review.incorrect}</strong><span>Incorrect</span></div>
          <div><strong>{review.score}</strong><span>Points</span></div>
          <div><strong>{formatTime(review.elapsed)}</strong><span>Time</span></div>
        </div>
      </div>

      <div className="result-actions">
        <button className="primary-btn" onClick={() => startMission(review.missionId, review.training)}>Play Again <span>↻</span></button>
        <button className="ghost-btn" onClick={() => navigate('missions')}>Back to Missions</button>
        <button className="ghost-btn" onClick={() => navigate('home')}>Back to Home</button>
        <button className="ghost-btn" onClick={() => navigate('dashboard')}>Dashboard</button>
      </div>

      <div className="review-section">
        <div className="section-heading"><div><span>02</span><h2>Review your answers</h2></div></div>
        <div className="review-grid">
          {review.answers.map((answer, index) => (
            <article className={`review-card ${answer.correct ? 'correct' : 'incorrect'}`} key={answer.questionId}>
              <div className="review-number">{answer.correct ? '✓' : '×'} 0{index + 1}</div>
              <div>
                <span className="concept-label">{answer.concept}</span>
                <h3>{answer.question}</h3>
                {!answer.correct ? (
                  <>
                    <p><span>Your answer</span>{answer.options.find((o) => o.id === answer.selectedId)?.text || 'Aucune réponse — temps écoulé'}</p>
                    <p className="good-answer"><span>Good answer</span>{answer.options.find((o) => o.id === answer.correctId)?.text}</p>
                  </>
                ) : (
                  <p className="good-answer"><span>Answer</span>{answer.options.find((o) => o.id === answer.correctId)?.text}</p>
                )}
                <p className="explanation">{answer.explanation}</p>
                {answer.command && <code>{answer.command}</code>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Dashboard({ state, resetProgress }) {
  const attempts = state.attempts.filter((attempt) => !attempt.training);
  const totals = attempts.reduce((acc, attempt) => ({
    correct: acc.correct + attempt.correct,
    incorrect: acc.incorrect + attempt.incorrect,
    points: acc.points + attempt.score,
    time: acc.time + attempt.elapsed
  }), { correct: 0, incorrect: 0, points: 0, time: 0 });
  const answered = totals.correct + totals.incorrect;
  const globalRate = answered ? Math.round(totals.correct / answered * 100) : 0;

  const domainStats = [
    { domain: 'Docker', missionId: 1, className: 'cyan' },
    { domain: 'Docker Hub', missionId: 2, className: 'violet' },
    { domain: 'Kubernetes', missionId: 3, className: 'green' }
  ].map((item) => {
    const related = attempts.filter((attempt) => attempt.missionId === item.missionId);
    const correct = related.reduce((sum, attempt) => sum + attempt.correct, 0);
    const count = related.reduce((sum, attempt) => sum + attempt.correct + attempt.incorrect, 0);
    return { ...item, rate: count ? Math.round(correct / count * 100) : null, count };
  });

  const weakConcepts = useMemo(() => {
    return getWeakConcepts(attempts);
  }, [attempts]);

  const recentAttempts = [...attempts].reverse().slice(-8);

  return (
    <section className="page-content dashboard">
      <div className="page-heading">
        <div><span className="kicker">PERFORMANCE CENTER</span><h1>Intelligence dashboard</h1></div>
        <button className="reset-btn" onClick={resetProgress}>Reset progress</button>
      </div>

      {attempts.length === 0 ? (
        <div className="empty-dashboard">
          <span className="empty-icon">◫</span>
          <h2>No mission data yet</h2>
          <p>Complete a challenge in Challenge mode to generate real statistics.</p>
        </div>
      ) : (
        <>
          <div className="stat-grid">
            <article><span>Completed missions</span><strong>{Object.keys(state.completed).length}</strong><small>/ 4</small></article>
            <article><span>Questions answered</span><strong>{answered}</strong><small>official attempts</small></article>
            <article><span>Global success</span><strong>{globalRate}%</strong><small>{totals.correct} correct</small></article>
            <article><span>Total score</span><strong>{totals.points}</strong><small>{formatTime(totals.time)} played</small></article>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card domain-performance">
              <div className="card-heading"><div><span>01</span><h2>Domain performance</h2></div></div>
              {domainStats.map((item) => (
                <div className="domain-row" key={item.domain}>
                  <div className={`domain-glyph ${item.className}`}>{item.domain === 'Docker' ? 'DH' : item.domain === 'Docker Hub' ? 'RH' : 'KM'}</div>
                  <div className="domain-bar">
                    <div><strong>{item.domain}</strong><span>{item.rate === null ? 'No official data' : `${item.rate}%`}</span></div>
                    <div><i className={item.className} style={{ width: `${item.rate || 0}%` }} /></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="dashboard-card weak-points">
              <div className="card-heading"><div><span>02</span><h2>Weak points</h2></div></div>
              {weakConcepts.length ? weakConcepts.map(([concept, count]) => (
                <div className="weak-row" key={concept}>
                  <b>{concept}</b>
                  <span>{count} erreur{count > 1 ? 's' : ''}</span>
                  <small>Review this concept in Training mode.</small>
                </div>
              )) : <p className="no-weakness">Aucune difficulté enregistrée pour le moment.</p>}
            </div>
          </div>

          <div className="evolution-card">
            <div className="card-heading"><div><span>03</span><h2>Performance evolution</h2></div></div>
            {recentAttempts.length > 0 ? (
              <div className="evolution-chart" aria-label="Evolution des huit dernières tentatives">
                {recentAttempts.map((attempt, index) => (
                  <div className="evolution-point" key={`${attempt.id || attempt.date}-${index}`}>
                    <div className="evolution-bar" title={`${attempt.percentage}%`}>
                      <i style={{ height: `${attempt.percentage}%` }} />
                    </div>
                    <span>{attempt.missionId}</span>
                    <b>{attempt.percentage}%</b>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-weakness">Aucune évolution disponible.</p>
            )}
          </div>

          <div className="history-card">
            <div className="card-heading"><div><span>04</span><h2>Attempt history</h2></div></div>
            <div className="history-table">
              <div className="history-row table-head"><span>Mission</span><span>Date</span><span>Score</span><span>Success</span><span>Reward</span></div>
              {attempts.slice(0, 20).map((attempt) => (
                <div className="history-row" key={attempt.id}>
                  <span>{attempt.missionTitle}</span>
                  <span>{new Date(attempt.date).toLocaleDateString()}</span>
                  <span>{attempt.score} pts</span>
                  <span>{attempt.percentage}%</span>
                  <span>{attempt.achievement || '—'}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function Achievements({ state }) {
  const achievements = [
    { name: 'Bronze', type: 'bronze', condition: 'Réussir Docker Hunter avec au moins 70 %', unlock: state.achievements.includes('Bronze') },
    { name: 'Silver', type: 'silver', condition: 'Réussir Docker Hub Explorer avec au moins 70 %', unlock: state.achievements.includes('Silver') },
    { name: 'Gold', type: 'gold', condition: 'Réussir Kubernetes Master avec au moins 70 %', unlock: state.achievements.includes('Gold') },
    { name: 'Bug Hunter Master', type: 'master', condition: 'Répondre correctement à toutes les questions du Final Boss', unlock: state.achievements.includes('Bug Hunter Master') }
  ];
  return (
    <section className="page-content achievements-page">
      <div className="page-heading">
        <div><span className="kicker">TROPHY VAULT</span><h1>Achievements</h1></div>
      </div>
      <div className="achievement-grid">
        {achievements.map((item) => (
          <article className={`${item.name.includes('Bug') ? 'ultimate' : ''} ${item.unlock ? 'unlocked' : 'locked'}`} key={item.name}>
            <div className="achievement-icon">
              <TrophyArt type={item.type} unlocked={item.unlock} />
            </div>
            <span>{item.unlock ? 'UNLOCKED' : 'LOCKED'}</span>
            <h2>{item.name}</h2>
            <p>{item.condition}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
