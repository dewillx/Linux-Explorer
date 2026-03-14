import { useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import PageTransition from '@/components/PageTransition';

// Scoring: each answer maps to [ubuntu, fedora, arch, windows]
const scoring = [
  [[3,1,0,2],[0,2,3,1],[2,3,1,0],[1,0,0,3]],
  [[3,0,0,2],[2,1,0,1],[0,2,3,0],[1,0,0,3]],
  [[3,0,0,2],[2,2,0,1],[0,1,3,0],[1,0,0,3]],
  [[2,1,0,1],[1,2,1,0],[0,1,3,0],[1,0,0,3]],
  [[3,1,0,1],[2,3,1,0],[0,1,3,0],[1,0,0,3]],
];

const resultKeys = ['ubuntu', 'fedora', 'arch', 'windows'] as const;

const QuizPage = () => {
  const { t } = useLanguage();
  const [step, setStep] = useState(-1); // -1 = start
  const [scores, setScores] = useState([0, 0, 0, 0]);
  const [result, setResult] = useState<string | null>(null);
  const questions = t('quiz.questions') as Array<{ question: string; answers: string[] }>;

  const handleAnswer = (answerIdx: number) => {
    const newScores = scores.map((s, i) => s + scoring[step][answerIdx][i]);
    setScores(newScores);

    if (step + 1 >= questions.length) {
      const maxIdx = newScores.indexOf(Math.max(...newScores));
      setResult(resultKeys[maxIdx]);
    } else {
      setStep(step + 1);
    }
  };

  const restart = () => {
    setStep(-1);
    setScores([0, 0, 0, 0]);
    setResult(null);
  };

  const progress = result ? 100 : step >= 0 ? ((step + 1) / questions.length) * 100 : 0;

  return (
    <PageTransition>
    <div className="min-h-screen py-24 px-4">
      <div className="container mx-auto max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">{t('quiz.title')}</h1>
          <p className="text-lg text-muted-foreground">{t('quiz.subtitle')}</p>
        </motion.div>

        {step >= 0 && (
          <div className="mb-8">
            <Progress value={progress} className="h-2 bg-secondary" />
            <p className="text-xs font-mono text-muted-foreground mt-2 text-center">
              {result ? t('quiz.result') : t('quiz.progress', { current: step + 1, total: questions.length })}
            </p>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === -1 && !result && (
            <motion.div key="start" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
              <button
                onClick={() => setStep(0)}
                className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-semibold transition-all hover:shadow-[0_0_30px_hsl(var(--neon-green)/0.3)] hover:scale-105 active:scale-95"
              >
                {t('quiz.start')}
              </button>
            </motion.div>
          )}

          {step >= 0 && !result && (
            <motion.div
              key={`q-${step}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="glass-card p-8"
            >
              <h2 className="text-xl font-bold mb-6">{questions[step].question}</h2>
              <div className="flex flex-col gap-3">
                {questions[step].answers.map((answer, i) => (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i)}
                    className="text-left px-5 py-4 rounded-xl border border-border/50 bg-secondary/30 hover:border-primary/50 hover:bg-primary/5 transition-all text-sm font-medium"
                  >
                    {answer}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card neon-border p-8 text-center"
            >
              <div className="text-6xl mb-4">{t(`quiz.results.${result}.icon`)}</div>
              <h2 className="text-3xl font-bold mb-2 gradient-text">{t(`quiz.results.${result}.name`)}</h2>
              <p className="text-sm text-muted-foreground mb-4 font-mono">{t(`quiz.results.${result}.traits`)}</p>
              <p className="text-muted-foreground leading-relaxed mb-8">{t(`quiz.results.${result}.desc`)}</p>
              <button
                onClick={restart}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-sm font-medium"
              >
                <RotateCcw className="w-4 h-4" />
                {t('quiz.restart')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
    </PageTransition>
  );
};

export default QuizPage;
