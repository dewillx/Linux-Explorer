import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion } from 'framer-motion';
import { Eye, Unlock, Shield, Minus, Plus } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import PageTransition from '@/components/PageTransition';

const stats = [
  { key: 'servers', value: 96.3, suffix: '%' },
  { key: 'developers', value: 87, suffix: '%' },
  { key: 'projects', value: 420, suffix: 'M+' },
  { key: 'savings', value: 70, suffix: '%' },
];

const pillarIcons = {
  transparency: Eye,
  freedom: Unlock,
  independence: Shield,
};

const proprietaryCosts = { os: 200, office: 300, server: 800, antivirus: 50 };
const openSourceCosts = { os: 0, office: 0, server: 0, antivirus: 0 };

const CountUp = ({ target, suffix }: { target: number; suffix: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 2000;
          const steps = 60;
          const increment = target / steps;
          let current = 0;
          const interval = setInterval(() => {
            current += increment;
            if (current >= target) {
              setCount(target);
              clearInterval(interval);
            } else {
              setCount(Math.floor(current));
            }
          }, duration / steps);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div ref={ref} className="font-mono text-3xl md:text-4xl font-bold gradient-text">
      {count}{suffix}
    </div>
  );
};

const OpenSourcePage = () => {
  const { t } = useLanguage();
  const [employees, setEmployees] = useState(10);

  const totalProprietary = Object.values(proprietaryCosts).reduce((a, b) => a + b, 0) * employees;
  const totalOpen = Object.values(openSourceCosts).reduce((a, b) => a + b, 0) * employees;
  const savings = totalProprietary - totalOpen;

  return (
    <PageTransition>
    <div className="min-h-screen py-24 px-4">
      <div className="container mx-auto max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">{t('openSource.title')}</h1>
          <p className="text-lg text-muted-foreground">{t('openSource.subtitle')}</p>
        </motion.div>

        {/* Pillars */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {(['transparency', 'freedom', 'independence'] as const).map((key, i) => {
            const Icon = pillarIcons[key];
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="glass-card p-8 text-center hover:neon-border transition-all"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-3">{t(`openSource.pillars.${key}.title`)}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{t(`openSource.pillars.${key}.desc`)}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.key}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 text-center"
            >
              <CountUp target={stat.value} suffix={stat.suffix} />
              <p className="text-xs text-muted-foreground mt-2 font-mono">{t(`openSource.stats.${stat.key}`)}</p>
            </motion.div>
          ))}
        </div>

        {/* Calculator */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card neon-border p-8"
        >
          <h2 className="text-2xl font-bold mb-8 text-center">{t('openSource.calculator.title')}</h2>

          <div className="mb-8">
            <label className="text-sm font-mono text-muted-foreground mb-3 block text-center">
              {t('openSource.calculator.employees')}: <span className="text-primary font-bold">{employees}</span>
            </label>
            <div className="flex items-center gap-4 max-w-md mx-auto">
              <button onClick={() => setEmployees(Math.max(1, employees - 1))} className="p-1 rounded border border-border hover:border-primary/50 transition-colors">
                <Minus className="w-4 h-4" />
              </button>
              <Slider
                value={[employees]}
                onValueChange={([v]) => setEmployees(v)}
                min={1}
                max={100}
                step={1}
                className="flex-1"
              />
              <button onClick={() => setEmployees(Math.min(100, employees + 1))} className="p-1 rounded border border-border hover:border-primary/50 transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div className="p-6 rounded-xl bg-destructive/10 border border-destructive/20">
              <p className="text-xs font-mono text-muted-foreground mb-2">{t('openSource.calculator.proprietary')}</p>
              <p className="text-2xl font-bold font-mono text-destructive">${totalProprietary.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('openSource.calculator.perYear')}</p>
            </div>
            <div className="p-6 rounded-xl bg-primary/10 border border-primary/20">
              <p className="text-xs font-mono text-muted-foreground mb-2">{t('openSource.calculator.openSourceAlt')}</p>
              <p className="text-2xl font-bold font-mono text-primary">${totalOpen.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('openSource.calculator.perYear')}</p>
            </div>
            <div className="p-6 rounded-xl bg-accent/10 border border-accent/20">
              <p className="text-xs font-mono text-muted-foreground mb-2">{t('openSource.calculator.savings')}</p>
              <p className="text-2xl font-bold font-mono text-accent">${savings.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('openSource.calculator.perYear')}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
    </PageTransition>
  );
};

export default OpenSourcePage;
