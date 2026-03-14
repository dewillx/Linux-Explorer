import { useLanguage } from '@/i18n/LanguageContext';
import { motion } from 'framer-motion';
import { Github, Send, Monitor, Cpu, Terminal, Palette, Layers, Code, Zap } from 'lucide-react';
import PageTransition from '@/components/PageTransition';

const skills = [
  { name: 'Linux / CachyOS', level: 95 },
  { name: 'Hyprland / Wayland', level: 90 },
  { name: 'TypeScript / React', level: 85 },
  { name: 'Bash / Shell', level: 80 },
  { name: 'Git / GitHub', level: 88 },
  { name: 'UI/UX Design', level: 75 },
];

const neofetchLines = [
  { label: 'OS', value: 'CachyOS (Arch-based)' },
  { label: 'Kernel', value: '6.12-cachyos-bore' },
  { label: 'WM', value: 'Hyprland' },
  { label: 'Shell', value: 'zsh + starship' },
  { label: 'Terminal', value: 'kitty' },
  { label: 'Editor', value: 'nvim / VSCode' },
  { label: 'Browser', value: 'Firefox' },
  { label: 'Theme', value: 'Catppuccin Mocha' },
];

const AboutPage = () => {
  const { t } = useLanguage();

  return (
    <PageTransition>
    <div className="min-h-screen py-24 px-4">
      <div className="container mx-auto max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">{t('about.title')}</h1>
          <p className="text-lg text-muted-foreground">{t('about.subtitle')}</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Neofetch card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-card overflow-hidden"
          >
            <div className="px-4 py-2.5 border-b border-border/30 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-destructive/80" />
              <div className="w-3 h-3 rounded-full bg-primary/80" />
              <div className="w-3 h-3 rounded-full bg-accent/80" />
              <span className="ml-2 font-mono text-xs text-muted-foreground">neofetch</span>
            </div>
            <div className="p-6 font-mono text-sm bg-terminal-bg">
              <pre className="terminal-text mb-4">
{`        /\\
       /  \\
      /    \\
     /      \\
    /   ,,   \\
   /   |  |   \\
  /_-''    ''-_\\`}
              </pre>
              <div className="space-y-1">
                {neofetchLines.map((line, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-primary font-bold min-w-[100px]">{line.label}:</span>
                    <span className="terminal-text opacity-80">{line.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Motivation */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-card p-8 flex flex-col"
          >
            <h2 className="text-xl font-bold mb-4">{t('about.motivation.title')}</h2>
            <p className="text-muted-foreground leading-relaxed mb-8">{t('about.motivation.desc')}</p>

            <div className="flex gap-3 mt-auto">
              <a
                href="https://github.com/dewillx"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary/10 border border-primary/30 text-primary font-medium text-sm hover:bg-primary/20 transition-all"
              >
                <Github className="w-4 h-4" />
                {t('about.github')}
              </a>
              <a
                href="https://t.me/WILLX0xNULL"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-accent/10 border border-accent/30 text-accent font-medium text-sm hover:bg-accent/20 transition-all"
              >
                <Send className="w-4 h-4" />
                {t('about.telegram')}
              </a>
            </div>
          </motion.div>
        </div>

        {/* Why CachyOS & Hyprland */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card p-8"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
              <Cpu className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-bold mb-4">{t('about.whyCachyOS.title')}</h3>
            <ul className="space-y-3">
              {(t('about.whyCachyOS.points') as string[]).map((point, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Zap className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="glass-card p-8"
          >
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-5">
              <Layers className="w-6 h-6 text-accent" />
            </div>
            <h3 className="text-lg font-bold mb-4">{t('about.whyHyprland.title')}</h3>
            <ul className="space-y-3">
              {(t('about.whyHyprland.points') as string[]).map((point, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Palette className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Skills */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-8"
        >
          <h2 className="text-xl font-bold mb-6">{t('about.skills')}</h2>
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
            {skills.map((skill, i) => (
              <div key={i}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-sm font-mono font-medium">{skill.name}</span>
                  <span className="text-xs font-mono text-muted-foreground">{skill.level}%</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${skill.level}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: i * 0.1 }}
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
    </PageTransition>
  );
};

export default AboutPage;
