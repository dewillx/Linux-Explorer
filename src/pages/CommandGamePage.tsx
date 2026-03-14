import { useState, useCallback, useEffect, useRef } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Zap, Check, X, Timer, Trophy } from 'lucide-react';
import PageTransition from '@/components/PageTransition';

interface Challenge {
  descUk: string;
  descEn: string;
  answer: string;
  hints: string[];
  difficulty: 'easy' | 'medium' | 'hard';
}

const allChallenges: Challenge[] = [
  { descUk: 'Показати список файлів у поточній директорії', descEn: 'List files in the current directory', answer: 'ls', hints: ['Два символи', 'l...'], difficulty: 'easy' },
  { descUk: 'Показати поточний шлях', descEn: 'Print working directory', answer: 'pwd', hints: ['Три символи', 'p...'], difficulty: 'easy' },
  { descUk: 'Показати ім\'я поточного користувача', descEn: 'Display current user name', answer: 'whoami', hints: ['Хто я?', 'who...'], difficulty: 'easy' },
  { descUk: 'Очистити термінал', descEn: 'Clear the terminal screen', answer: 'clear', hints: ['5 символів', 'cl...'], difficulty: 'easy' },
  { descUk: 'Вивести текст на екран', descEn: 'Print text to screen', answer: 'echo', hints: ['Як відлуння', 'e...'], difficulty: 'easy' },
  { descUk: 'Перейти до домашньої директорії', descEn: 'Go to home directory', answer: 'cd ~', hints: ['cd + спецсимвол', '~'], difficulty: 'medium' },
  { descUk: 'Вивести вміст файлу на екран', descEn: 'Display file contents', answer: 'cat', hints: ['Назва тварини', 'c...'], difficulty: 'medium' },
  { descUk: 'Показати поточну дату та час', descEn: 'Show current date and time', answer: 'date', hints: ['Англійське слово "дата"', 'd...'], difficulty: 'medium' },
  { descUk: 'Показати інформацію про систему', descEn: 'Display system information', answer: 'uname', hints: ['u + name', 'u...'], difficulty: 'medium' },
  { descUk: 'Створити нову директорію', descEn: 'Create a new directory', answer: 'mkdir', hints: ['make + dir', 'mk...'], difficulty: 'medium' },
  { descUk: 'Пошук тексту у файлах', descEn: 'Search text in files', answer: 'grep', hints: ['4 символи', 'gr...'], difficulty: 'hard' },
  { descUk: 'Змінити права доступу файлу', descEn: 'Change file permissions', answer: 'chmod', hints: ['change + mode', 'ch...'], difficulty: 'hard' },
  { descUk: 'Показати використання диску', descEn: 'Show disk usage', answer: 'df', hints: ['Два символи', 'd...'], difficulty: 'hard' },
  { descUk: 'Архівувати файли', descEn: 'Archive files', answer: 'tar', hints: ['Tape ARchive', 't...'], difficulty: 'hard' },
  { descUk: 'Завершити процес за PID', descEn: 'Kill process by PID', answer: 'kill', hints: ['Агресивна назва', 'k...'], difficulty: 'hard' },
];

type Difficulty = 'easy' | 'medium' | 'hard';
const difficultyConfig: Record<Difficulty, { timer: number; labelUk: string; labelEn: string; emoji: string; color: string }> = {
  easy: { timer: 30, labelUk: 'Легко', labelEn: 'Easy', emoji: '🟢', color: 'text-green-400' },
  medium: { timer: 20, labelUk: 'Середньо', labelEn: 'Medium', emoji: '🟡', color: 'text-yellow-400' },
  hard: { timer: 12, labelUk: 'Складно', labelEn: 'Hard', emoji: '🔴', color: 'text-red-400' },
};

const LEADERBOARD_KEY = 'linux-explorer-leaderboard';

interface LeaderboardEntry {
  score: number;
  maxScore: number;
  difficulty: Difficulty;
  date: string;
}

const getLeaderboard = (): LeaderboardEntry[] => {
  try {
    return JSON.parse(localStorage.getItem(LEADERBOARD_KEY) || '[]');
  } catch { return []; }
};

const saveToLeaderboard = (entry: LeaderboardEntry) => {
  const lb = getLeaderboard();
  lb.push(entry);
  lb.sort((a, b) => b.score - a.score);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(lb.slice(0, 10)));
};

const CommandGamePage = () => {
  const { t, lang } = useLanguage();
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startGame = (diff: Difficulty) => {
    const filtered = allChallenges.filter(c => c.difficulty === diff);
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    setChallenges(shuffled);
    setDifficulty(diff);
    setCurrentIdx(0);
    setInput('');
    setScore(0);
    setShowHint(0);
    setFeedback(null);
    setGameOver(false);
    setStreak(0);
    setTimeLeft(difficultyConfig[diff].timer);
  };

  useEffect(() => {
    if (!difficulty || gameOver || feedback !== null) return;
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setFeedback('wrong');
          setStreak(0);
          setTimeout(() => {
            setFeedback(null);
            if (currentIdx + 1 >= challenges.length) {
              setGameOver(true);
            } else {
              setCurrentIdx(i => i + 1);
              setInput('');
              setShowHint(0);
              setTimeLeft(difficultyConfig[difficulty].timer);
            }
          }, 1200);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => { 
      if (timerRef.current) clearInterval(timerRef.current); 
    };
  }, [difficulty, currentIdx, gameOver]);

  useEffect(() => {
    if (gameOver && difficulty) {
      saveToLeaderboard({
        score,
        maxScore: challenges.length * 3,
        difficulty,
        date: new Date().toLocaleDateString(),
      });
    }
  }, [gameOver, score, difficulty, challenges.length]);

  const challenge = challenges[currentIdx];

  const checkAnswer = useCallback(() => {
    if (feedback !== null) return;
    
    if (!challenge) return;
    if (timerRef.current) clearInterval(timerRef.current);
    
    if (input.trim().toLowerCase() === challenge.answer.toLowerCase()) {
      setFeedback('correct');
      setScore(s => s + (showHint === 0 ? 3 : showHint === 1 ? 2 : 1));
      setStreak(s => s + 1);
    } else {
      setFeedback('wrong');
      setStreak(0);
    }
    
    setTimeout(() => {
      setFeedback(null);
      if (currentIdx + 1 >= challenges.length) {
        setGameOver(true);
      } else {
        setCurrentIdx(i => i + 1);
        setInput('');
        setShowHint(0);
        if (difficulty) setTimeLeft(difficultyConfig[difficulty].timer);
      }
    }, 1200);
  }, [input, challenge, currentIdx, showHint, challenges.length, difficulty, feedback]);

  const maxScore = challenges.length * 3;
  const leaderboard = getLeaderboard();

  if (!difficulty) {
    return (
      <PageTransition>
        <div className="min-h-screen py-24 px-4">
          <div className="container mx-auto max-w-2xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">{t('commandGame.title')}</h1>
              <p className="text-lg text-muted-foreground">{t('commandGame.subtitle')}</p>
            </motion.div>

            <div className="grid gap-4 mb-8">
              {(Object.keys(difficultyConfig) as Difficulty[]).map(diff => {
                const cfg = difficultyConfig[diff];
                return (
                  <motion.button
                    key={diff}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => startGame(diff)}
                    className="glass-card p-6 text-left hover:border-primary/40 transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl">{cfg.emoji}</span>
                          <h3 className="font-bold text-lg">{lang === 'uk' ? cfg.labelUk : cfg.labelEn}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground font-mono">
                          {allChallenges.filter(c => c.difficulty === diff).length} {lang === 'uk' ? 'завдань' : 'challenges'} • {cfg.timer}{lang === 'uk' ? 'с на відповідь' : 's per answer'}
                        </p>
                      </div>
                      <Timer className={`w-5 h-5 ${cfg.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {leaderboard.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
                <button
                  onClick={() => setShowLeaderboard(!showLeaderboard)}
                  className="flex items-center gap-2 w-full text-left"
                >
                  <Trophy className="w-5 h-5 text-primary" />
                  <h3 className="font-bold">{lang === 'uk' ? 'Таблиця лідерів' : 'Leaderboard'}</h3>
                </button>
                <AnimatePresence initial={false}>
                  {showLeaderboard && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="mt-4 space-y-2 overflow-hidden"
                    >
                      {leaderboard.map((entry, i) => (
                        <div key={i} className="flex items-center justify-between text-sm font-mono py-1 border-b border-border/20 last:border-0">
                          <span className="text-muted-foreground">#{i + 1}</span>
                          <span className="text-foreground">{entry.score}/{entry.maxScore}</span>
                          <span className={difficultyConfig[entry.difficulty].color}>
                            {difficultyConfig[entry.difficulty].emoji} {lang === 'uk' ? difficultyConfig[entry.difficulty].labelUk : difficultyConfig[entry.difficulty].labelEn}
                          </span>
                          <span className="text-muted-foreground text-xs">{entry.date}</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen py-24 px-4">
        <div className="container mx-auto max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">{t('commandGame.title')}</h1>
            <p className="text-lg text-muted-foreground">{t('commandGame.subtitle')}</p>
          </motion.div>

          <div className="flex items-center justify-between mb-8 glass-card p-4">
            <div className="font-mono text-sm">
              <span className="text-muted-foreground">{t('commandGame.score')}: </span>
              <span className="text-primary font-bold">{score}/{maxScore}</span>
            </div>
            <div className="flex items-center gap-2">
              <Timer className={`w-4 h-4 ${timeLeft <= 5 ? 'text-destructive animate-pulse' : 'text-muted-foreground'}`} />
              <span className={`font-mono text-sm font-bold ${timeLeft <= 5 ? 'text-destructive' : 'text-foreground'}`}>{timeLeft}s</span>
            </div>
            <div className="font-mono text-sm">
              <span className="text-muted-foreground">{t('commandGame.question')} </span>
              <span className="text-foreground font-bold">{Math.min(currentIdx + 1, challenges.length)}/{challenges.length}</span>
            </div>
            {streak >= 3 && (
              <div className="flex items-center gap-1 text-primary font-mono text-sm">
                <Zap className="w-4 h-4" /> x{streak}
              </div>
            )}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {!gameOver && challenge ? (
              <motion.div
                key={currentIdx}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.3 }}
                className={`glass-card p-8 transition-all ${
                  feedback === 'correct' ? 'border-primary/50 shadow-[0_0_30px_hsl(var(--neon-green)/0.2)]' :
                  feedback === 'wrong' ? 'border-destructive/50' : ''
                }`}
              >
                <div className="w-full h-1 rounded-full bg-secondary/30 mb-6 overflow-hidden">
                  <motion.div
                    className="h-full bg-primary rounded-full"
                    initial={{ width: '100%' }}
                    animate={{ width: `${(timeLeft / (difficulty ? difficultyConfig[difficulty].timer : 30)) * 100}%` }}
                    transition={{ duration: 0.1, ease: 'linear' }}
                  />
                </div>

                <p className="text-lg font-medium mb-6">
                  {lang === 'uk' ? challenge.descUk : challenge.descEn}
                </p>

                {showHint > 0 && (
                  <div className="mb-4 space-y-1">
                    {challenge.hints.slice(0, showHint).map((h, i) => (
                      <p key={i} className="text-xs font-mono text-primary/70">💡 {h}</p>
                    ))}
                  </div>
                )}

                <form onSubmit={e => { e.preventDefault(); checkAnswer(); }} className="flex gap-3">
                  <div className="flex-1 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-primary text-sm">$</span>
                    <input
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      className="w-full pl-7 pr-4 py-3 rounded-xl bg-card border border-border/50 font-mono text-sm text-foreground outline-none focus:border-primary/50 transition-colors"
                      placeholder={t('commandGame.placeholder') as string}
                      autoFocus
                      disabled={feedback !== null}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!input.trim() || feedback !== null}
                    className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm disabled:opacity-50 transition-all hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)]"
                  >
                    {t('commandGame.check')}
                  </button>
                </form>

                <div className="flex items-center justify-between mt-4">
                  <button
                    onClick={() => setShowHint(h => Math.min(h + 1, challenge.hints.length))}
                    disabled={showHint >= challenge.hints.length || feedback !== null}
                    className="text-xs font-mono text-muted-foreground hover:text-primary transition-colors disabled:opacity-30"
                  >
                    {t('commandGame.hint')} ({challenge.hints.length - showHint})
                  </button>

                  {feedback && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={`flex items-center gap-1 font-mono text-sm ${feedback === 'correct' ? 'text-primary' : 'text-destructive'}`}
                    >
                      {feedback === 'correct' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      {feedback === 'correct' ? t('commandGame.correct') : `${t('commandGame.wrong')}: ${challenge.answer}`}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ) : gameOver ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card neon-border p-8 text-center"
              >
                <div className="text-6xl mb-4">
                  {score >= maxScore * 0.8 ? '🏆' : score >= maxScore * 0.5 ? '🎉' : '📚'}
                </div>
                <h2 className="text-3xl font-bold gradient-text mb-2">{t('commandGame.gameOver')}</h2>
                <p className="font-mono text-lg mb-2">
                  {score}/{maxScore} {t('commandGame.points')}
                </p>
                <p className="text-muted-foreground text-sm mb-8">
                  {score >= maxScore * 0.8 ? t('commandGame.ratingExpert') : score >= maxScore * 0.5 ? t('commandGame.ratingGood') : t('commandGame.ratingBeginner')}
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setDifficulty(null)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-sm font-medium"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {t('commandGame.restart')}
                  </button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </PageTransition>
  );
};

export default CommandGamePage;
