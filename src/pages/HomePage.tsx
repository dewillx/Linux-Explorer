import { useState, useEffect } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ArrowRight, Gamepad2 } from 'lucide-react';
import ParticleBackground from '@/components/ParticleBackground';
import PageTransition from '@/components/PageTransition';

const bootSteps = [
  { key: 'bios', duration: 1500 },
  { key: 'kernel', duration: 2000 },
  { key: 'desktop', duration: 1000 },
];

const HomePage = () => {
  const { t } = useLanguage();
  const [bootPhase, setBootPhase] = useState(0);
  const [bootComplete, setBootComplete] = useState(false);
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    const shown = sessionStorage.getItem('boot-shown');
    if (shown) {
      setBootComplete(true);
      setBootPhase(3);
      return;
    }

    let timeout: NodeJS.Timeout;
    const runBoot = (phase: number) => {
      if (phase >= bootSteps.length) {
        setBootComplete(true);
        sessionStorage.setItem('boot-shown', '1');
        return;
      }
      setBootPhase(phase);
      timeout = setTimeout(() => runBoot(phase + 1), bootSteps[phase].duration);
    };
    runBoot(0);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (bootComplete || bootPhase >= bootSteps.length) return;
    const text = t(`hero.${bootSteps[bootPhase].key}`) as string;
    let i = 0;
    setDisplayedText('');
    const interval = setInterval(() => {
      i++;
      setDisplayedText(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, 30);
    return () => clearInterval(interval);
  }, [bootPhase, bootComplete, t]);

  return (
    <PageTransition>
    <div className="min-h-screen relative overflow-hidden">
      {/* Particle background */}
      <ParticleBackground />

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-[100px] animate-float" style={{ animationDelay: '1.5s' }} />
      </div>

      {/* Boot sequence */}
      <AnimatePresence mode="wait">
        {!bootComplete ? (
          <motion.div
            key="boot"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-20 flex items-center justify-center"
            style={{ background: 'hsl(var(--terminal-bg))' }}
          >
            <div className="font-mono text-sm sm:text-base max-w-xl px-8">
              {bootSteps.slice(0, bootPhase).map((step, i) => (
                <div key={i} className="terminal-text opacity-50 mb-1">
                  <span className="text-primary mr-2">[OK]</span>
                  {t(`hero.${step.key}`)}
                </div>
              ))}
              {bootPhase < bootSteps.length && (
                <div className="terminal-text">
                  <span className="text-primary mr-2">[..]</span>
                  {displayedText}
                  <span className="cursor-blink ml-0.5">▊</span>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-center max-w-3xl"
            >
              <div className="mb-6">
                <span className="font-mono text-xs text-primary px-3 py-1 rounded-full border border-primary/30 bg-primary/5">
                  v1.0 — Interactive Guide
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight">
                <span className="gradient-text">{t('hero.desktop')}</span>
              </h1>

              <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
                {t('hero.tagline')}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/history"
                  className="group inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-primary text-primary-foreground font-semibold text-base transition-all hover:shadow-[0_0_30px_hsl(var(--neon-green)/0.3)] hover:scale-105 active:scale-95"
                >
                  {t('hero.cta')}
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/command-game"
                  className="group inline-flex items-center gap-2 px-8 py-4 rounded-xl border border-primary/30 bg-primary/5 text-primary font-semibold text-base transition-all hover:bg-primary/10 hover:scale-105 active:scale-95"
                >
                  <Gamepad2 className="w-5 h-5" />
                  {t('hero.game')}
                </Link>
              </div>
            </motion.div>

            {/* Scroll indicator */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              className="absolute bottom-10 flex flex-col items-center gap-2 text-muted-foreground"
            >
              <span className="text-xs font-mono">{t('hero.scroll')}</span>
              <ChevronDown className="w-5 h-5 animate-bounce" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </PageTransition>
  );
};

export default HomePage;
