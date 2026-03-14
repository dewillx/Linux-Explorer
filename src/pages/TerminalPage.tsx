import { useState, useRef, useEffect, useCallback } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion } from 'framer-motion';
import { Trash2, Volume2, VolumeX, Maximize, Minimize, Palette } from 'lucide-react';
import PageTransition from '@/components/PageTransition';

interface Line {
  type: 'input' | 'output';
  text: string;
  glitch?: boolean;
  colored?: boolean;
}

const fileSystem: Record<string, string[]> = {
  '/': ['home', 'etc', 'usr', 'var', 'tmp'],
  '/home': ['user'],
  '/home/user': ['documents', 'downloads', 'projects', '.bashrc'],
  '/home/user/documents': ['readme.txt', 'notes.md'],
  '/home/user/projects': ['linux-explorer', 'dotfiles'],
  '/etc': ['fstab', 'hosts', 'passwd'],
  '/usr': ['bin', 'lib', 'share'],
  '/var': ['log', 'cache'],
  '/tmp': [],
};

const fileContents: Record<string, string> = {
  '/home/user/documents/readme.txt': '# Linux Explorer\nAn interactive guide to operating systems.\nLearn about GNU/Linux, open-source, and digital freedom.',
  '/home/user/documents/notes.md': '## Notes\n- Learn terminal commands\n- Explore distributions\n- Contribute to open-source',
  '/home/user/.bashrc': '# ~/.bashrc\nexport PS1="\\u@\\h:\\w$ "\nalias ll="ls -la"\nalias ..="cd .."',
  '/etc/hosts': '127.0.0.1  localhost\n::1        localhost\n127.0.1.1  linux-explorer',
};

const manPages: Record<string, string> = {
  ls: 'ls — list directory contents\nUsage: ls [directory]\nLists files and directories in the specified or current directory.',
  cd: 'cd — change directory\nUsage: cd <directory>\nChanges the current working directory.\nSpecial: cd ~ (home), cd .. (parent)',
  pwd: 'pwd — print working directory\nUsage: pwd\nDisplays the full path of the current directory.',
  cat: 'cat — concatenate and display files\nUsage: cat <filename>\nDisplays the content of a file.',
  echo: 'echo — display a line of text\nUsage: echo <text>\nPrints the given text to the terminal.',
  whoami: 'whoami — display effective user id\nUsage: whoami\nPrints the name of the current user.',
  date: 'date — display current date and time\nUsage: date\nShows the current system date and time.',
  uname: 'uname — print system information\nUsage: uname [-a]\nDisplays system information about the OS kernel.',
  neofetch: 'neofetch — system information tool\nUsage: neofetch\nDisplays system info in a visually appealing way.',
};

interface TerminalTheme {
  id: string;
  name: string;
  bg: string;
  text: string;
  prompt: string;
  accent: string;
}

const terminalThemes: TerminalTheme[] = [
  { id: 'default', name: 'Default', bg: 'bg-[#0a0a0f]', text: 'text-[#e0e0e0]', prompt: 'text-[hsl(142,70%,45%)]', accent: 'text-[hsl(142,70%,45%)]' },
  { id: 'dracula', name: 'Dracula', bg: 'bg-[#282a36]', text: 'text-[#f8f8f2]', prompt: 'text-[#50fa7b]', accent: 'text-[#bd93f9]' },
  { id: 'gruvbox', name: 'Gruvbox', bg: 'bg-[#282828]', text: 'text-[#ebdbb2]', prompt: 'text-[#b8bb26]', accent: 'text-[#fabd2f]' },
  { id: 'nord', name: 'Nord', bg: 'bg-[#2e3440]', text: 'text-[#eceff4]', prompt: 'text-[#a3be8c]', accent: 'text-[#88c0d0]' },
  { id: 'monokai', name: 'Monokai', bg: 'bg-[#272822]', text: 'text-[#f8f8f2]', prompt: 'text-[#a6e22e]', accent: 'text-[#f92672]' },
];

const TerminalPage = () => {
  const { t } = useLanguage();
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [cwd, setCwd] = useState('/home/user');
  const [soundOn, setSoundOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [glitching, setGlitching] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [themeId, setThemeId] = useState('default');
  const [showThemes, setShowThemes] = useState(false);
  const termRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const theme = terminalThemes.find(t => t.id === themeId) || terminalThemes[0];
  const allCommands = ['ls', 'cd', 'pwd', 'whoami', 'neofetch', 'help', 'clear', 'cat', 'echo', 'date', 'uname', 'man', 'sudo'];

  useEffect(() => {
    setLines([{ type: 'output', text: t('terminal.welcome') as string }]);
  }, [t]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [lines]);

  const playSound = useCallback((type: 'key' | 'glitch') => {
    if (!soundOn) return;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (type === 'key') {
        osc.frequency.value = 800 + Math.random() * 400;
        gain.gain.value = 0.03;
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.value = 100 + Math.random() * 200;
        gain.gain.value = 0.08;
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch {}
  }, [soundOn]);

  const processCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    const parts = trimmed.split(/\s+/);
    const command = parts[0]?.toLowerCase();
    const args = parts.slice(1);

    let output = '';
    let isGlitch = false;
    let colored = false;

    switch (command) {
      case 'ls': {
        const resolvedPath = args[0]
          ? (args[0].startsWith('/') ? args[0] : `${cwd}/${args[0]}`.replace(/\/+/g, '/'))
          : cwd;
        const items = fileSystem[resolvedPath];
        if (items) {
          output = items.join('  ');
          colored = true;
        } else {
          output = `ls: cannot access '${args[0]}': No such file or directory`;
        }
        break;
      }
      case 'cd': {
        const target = args[0];
        if (!target || target === '~') {
          setCwd('/home/user');
        } else if (target === '..') {
          const parent = cwd.split('/').slice(0, -1).join('/') || '/';
          setCwd(parent);
        } else if (target === '/') {
          setCwd('/');
        } else {
          const newPath = cwd === '/' ? `/${target}` : `${cwd}/${target}`;
          if (fileSystem[newPath]) {
            setCwd(newPath);
          } else {
            output = `cd: no such directory: ${target}`;
          }
        }
        break;
      }
      case 'pwd':
        output = cwd;
        break;
      case 'whoami':
        output = 'user@linux-explorer';
        break;
      case 'cat': {
        const file = args[0];
        if (!file) {
          output = 'cat: missing file operand';
        } else {
          const fullPath = file.startsWith('/') ? file : `${cwd}/${file}`;
          if (fileContents[fullPath]) {
            output = fileContents[fullPath];
          } else {
            output = `cat: ${file}: No such file or directory`;
          }
        }
        break;
      }
      case 'echo':
        output = args.join(' ');
        break;
      case 'date':
        output = new Date().toString();
        break;
      case 'uname':
        if (args.includes('-a')) {
          output = 'Linux linux-explorer 6.12-education #1 SMP PREEMPT_DYNAMIC Web Browser x86_64 GNU/Linux';
        } else {
          output = 'Linux';
        }
        break;
      case 'man': {
        const topic = args[0]?.toLowerCase();
        if (!topic) {
          output = 'What manual page do you want?\nUsage: man <command>';
        } else if (manPages[topic]) {
          output = manPages[topic];
        } else {
          output = `No manual entry for ${topic}`;
        }
        break;
      }
      case 'neofetch':
        output = t('terminal.neofetch') as string;
        colored = true;
        break;
      case 'help':
        output = t('terminal.helpText') as string;
        break;
      case 'clear':
        setLines([]);
        return;
      case 'sudo':
        if (trimmed === 'sudo install freedom') {
          output = t('terminal.sudoFreedom') as string;
          isGlitch = true;
          playSound('glitch');
          setGlitching(true);
          setTimeout(() => setGlitching(false), 500);
        } else if (trimmed === 'sudo rm -rf /') {
          output = '🚫 Nice try! This is a safe educational environment.\n\n"With great power comes great responsibility."\n— Uncle Ben (and every sysadmin)';
          isGlitch = true;
          playSound('glitch');
          setGlitching(true);
          setTimeout(() => setGlitching(false), 300);
        } else {
          output = t('terminal.unknownCmd', { cmd: trimmed }) as string;
        }
        break;
      default:
        if (command) {
          output = t('terminal.unknownCmd', { cmd: command }) as string;
        }
    }

    setLines(prev => [
      ...prev,
      { type: 'input', text: `${cwd}$ ${cmd}` },
      ...(output ? [{ type: 'output' as const, text: output, glitch: isGlitch, colored }] : []),
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    playSound('key');
    setHistory(prev => [...prev, input]);
    setHistoryIdx(-1);
    processCommand(input);
    setInput('');
    setSuggestions([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const newIdx = historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(newIdx);
      setInput(history[newIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      const newIdx = historyIdx + 1;
      if (newIdx >= history.length) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        setHistoryIdx(newIdx);
        setInput(history[newIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const val = input.trim().toLowerCase();
      if (!val) return;
      const matches = allCommands.filter(c => c.startsWith(val));
      if (matches.length === 1) {
        setInput(matches[0]);
        setSuggestions([]);
      } else if (matches.length > 1) {
        setSuggestions(matches);
      }
    }
  };

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      termRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
    setIsFullscreen(!isFullscreen);
  };

  return (
    <PageTransition>
      <div className="min-h-screen py-24 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">{t('terminal.title')}</h1>
            <p className="text-lg text-muted-foreground">{t('terminal.subtitle')}</p>
          </motion.div>

          <motion.div
            ref={termRef}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`rounded-xl overflow-hidden border border-border/50 shadow-2xl ${glitching ? 'glitch-effect' : ''}`}
          >
            {/* Title bar */}
            <div className={`flex items-center justify-between px-4 py-2.5 ${theme.bg} border-b border-border/30`}>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-destructive/80" />
                <div className="w-3 h-3 rounded-full bg-primary/80" />
                <div className="w-3 h-3 rounded-full bg-accent/80" />
                <span className={`ml-3 font-mono text-xs text-muted-foreground`}>user@linux-explorer: ~</span>
              </div>
              <div className="flex items-center gap-1">
                {/* Theme picker */}
                <div className="relative">
                  <button
                    onClick={() => setShowThemes(!showThemes)}
                    className="p-1.5 rounded text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Terminal theme"
                  >
                    <Palette className="w-4 h-4" />
                  </button>
                  {showThemes && (
                    <div className="absolute right-0 top-full mt-1 z-20 bg-card border border-border/50 rounded-lg shadow-xl p-2 min-w-[140px]">
                      {terminalThemes.map(th => (
                        <button
                          key={th.id}
                          onClick={() => { setThemeId(th.id); setShowThemes(false); }}
                          className={`w-full text-left px-3 py-1.5 rounded text-xs font-mono transition-colors flex items-center gap-2 ${
                            themeId === th.id ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                          }`}
                        >
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: th.id === 'default' ? 'hsl(142,70%,45%)' : th.id === 'dracula' ? '#bd93f9' : th.id === 'gruvbox' ? '#fabd2f' : th.id === 'nord' ? '#88c0d0' : '#f92672' }} />
                          {th.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setSoundOn(!soundOn)}
                  className="p-1.5 rounded text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={t('terminal.sound') as string}
                >
                  {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setLines([])}
                  className="p-1.5 rounded text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={t('terminal.clear') as string}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={toggleFullscreen}
                  className="p-1.5 rounded text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={t('terminal.fullscreen') as string}
                >
                  {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Terminal body */}
            <div
              ref={scrollRef}
              className={`${theme.bg} p-4 h-[400px] overflow-y-auto scrollbar-hide cursor-text`}
              onClick={() => inputRef.current?.focus()}
            >
              {lines.map((line, i) => (
                <div key={i} className={`font-mono text-sm whitespace-pre-wrap mb-1 ${line.glitch ? 'neon-glow' : ''}`}>
                  {line.type === 'input' ? (
                    <span className={theme.text}>
                      <span className={`${theme.prompt} font-bold`}>{line.text.split('$')[0]}$</span>
                      <span>{line.text.split('$').slice(1).join('$')}</span>
                    </span>
                  ) : (
                    <span className={`${theme.text} ${line.colored ? '' : 'opacity-80'}`}>{line.text}</span>
                  )}
                </div>
              ))}

              {suggestions.length > 0 && (
                <div className={`font-mono text-xs ${theme.accent} opacity-70 mb-1`}>
                  {suggestions.join('  ')}
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex items-center font-mono text-sm">
                <span className={theme.text}>
                  <span className={`${theme.prompt} font-bold`}>{cwd}$</span>
                </span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => { setInput(e.target.value); setSuggestions([]); }}
                  onKeyDown={handleKeyDown}
                  className={`flex-1 ml-2 bg-transparent outline-none ${theme.text} caret-current`}
                  autoFocus
                  spellCheck={false}
                  aria-label="Terminal input"
                />
              </form>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 text-center"
          >
            <p className="text-xs font-mono text-muted-foreground">
              {t('terminal.tips')}
            </p>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
};

export default TerminalPage;
