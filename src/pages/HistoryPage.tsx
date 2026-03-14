import { useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Plus, Equal } from 'lucide-react';
import DistroGallery from '@/components/DistroGallery';
import ScrollReveal from '@/components/ScrollReveal';
import PageTransition from '@/components/PageTransition';

const timelineOrder = ['1983', '1991', '1993', '2002', '2003', '2004'] as const;

const HistoryPage = () => {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <PageTransition>
    <div className="min-h-screen py-24 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <ScrollReveal>
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">{t('history.title')}</h1>
            <p className="text-lg text-muted-foreground">{t('history.subtitle')}</p>
          </div>
        </ScrollReveal>

        {/* Formula Card */}
        <ScrollReveal delay={0.2}>
          <div className="glass-card neon-border p-8 mb-16 text-center">
            <div className="flex items-center justify-center gap-4 flex-wrap mb-4">
              <span className="font-mono text-2xl md:text-3xl font-bold text-foreground">GNU</span>
              <Plus className="w-6 h-6 text-primary" />
              <span className="font-mono text-2xl md:text-3xl font-bold text-foreground">Linux</span>
              <Equal className="w-6 h-6 text-primary" />
              <span className="font-mono text-2xl md:text-3xl font-bold gradient-text">GNU/Linux</span>
            </div>
            <p className="text-muted-foreground text-sm">{t('history.formulaDesc')}</p>
          </div>
        </ScrollReveal>

        {/* Timeline */}
        <div className="relative">
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-border md:-translate-x-px" />

          {timelineOrder.map((year, i) => {
            const isLeft = i % 2 === 0;
            const isExpanded = expanded === year;

            return (
              <motion.div
                key={year}
                initial={{ opacity: 0, x: isLeft ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`relative flex items-start mb-12 ${
                  isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                } flex-row`}
              >
                <div className="absolute left-4 md:left-1/2 w-3 h-3 rounded-full bg-primary border-2 border-background -translate-x-1.5 mt-6 z-10 shadow-[0_0_10px_hsl(var(--neon-green)/0.4)]" />

                <div className={`hidden md:flex w-1/2 ${isLeft ? 'justify-end pr-8' : 'justify-start pl-8'}`}>
                  <span className="font-mono text-3xl font-bold text-primary/40 mt-4">{year}</span>
                </div>

                <div className={`ml-12 md:ml-0 md:w-1/2 ${isLeft ? 'md:pl-8' : 'md:pr-8'}`}>
                  <motion.div
                    className="glass-card p-6 cursor-pointer transition-all hover:border-primary/30 hover:shadow-[0_0_20px_hsl(var(--neon-green)/0.1)]"
                    onClick={() => setExpanded(isExpanded ? null : year)}
                    role="button"
                    aria-expanded={isExpanded}
                    whileHover={{ y: -2 }}
                  >
                    <span className="md:hidden font-mono text-sm text-primary mb-2 block">{year}</span>
                    <h3 className="text-lg font-bold mb-2">{t(`history.timeline.${year}.title`)}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {t(`history.timeline.${year}.desc`)}
                    </p>

                    <div className="flex items-center gap-1 mt-3 text-primary text-xs font-mono">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>

                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-4 pt-4 border-t border-border/50"
                      >
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {t(`history.timeline.${year}.detail`)}
                        </p>
                      </motion.div>
                    )}
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Distro Gallery */}
        <DistroGallery />
      </div>
    </div>
    </PageTransition>
  );
};

export default HistoryPage;
