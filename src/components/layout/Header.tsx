import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useTheme } from '@/hooks/useTheme';
import { Moon, Sun, Menu, X, Globe, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navKeys = ['home', 'history', 'quiz', 'terminal', 'commandGame', 'cheatsheet', 'ecosystem', 'comparison', 'openSource', 'about'] as const;
const navPaths = ['/', '/history', '/quiz', '/terminal', '/command-game', '/cheatsheet', '/ecosystem', '/comparison', '/open-source', '/about'];

const Header = () => {
  const { lang, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/30">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <Terminal className="w-6 h-6 text-primary transition-all group-hover:drop-shadow-[0_0_8px_hsl(var(--neon-green)/0.6)]" />
          <span className="font-mono font-bold text-lg tracking-tight">
            <span className="text-primary">Linux</span>
            <span className="text-muted-foreground">Explorer</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" role="navigation" aria-label="Main navigation">
          {navKeys.map((key, i) => {
            const active = location.pathname === navPaths[i];
            return (
              <Link
                key={key}
                to={navPaths[i]}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all relative ${
                  active
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                }`}
              >
                {t(`nav.${key}`)}
                {active && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-primary rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === 'uk' ? 'en' : 'uk')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all"
            aria-label="Switch language"
          >
            <Globe className="w-4 h-4" />
            <span className="font-mono text-xs">{lang === 'uk' ? 'UA' : 'EN'}</span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all"
            aria-label={t(`theme.${theme === 'dark' ? 'light' : 'dark'}`)}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden glass-card border-t border-border/30"
            role="navigation"
            aria-label="Mobile navigation"
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-1">
              {navKeys.map((key, i) => (
                <Link
                  key={key}
                  to={navPaths[i]}
                  onClick={() => setMobileOpen(false)}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    location.pathname === navPaths[i]
                      ? 'text-primary bg-primary/10'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                  }`}
                >
                  {t(`nav.${key}`)}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
