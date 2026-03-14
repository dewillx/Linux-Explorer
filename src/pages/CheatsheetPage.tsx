import { useState, useMemo } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Copy, Check } from 'lucide-react';
import PageTransition from '@/components/PageTransition';

interface Command {
  cmd: string;
  descUk: string;
  descEn: string;
  category: string;
  example: string;
}

const commands: Command[] = [
  // Navigation
  { cmd: 'ls', descUk: 'Показати файли в директорії', descEn: 'List directory contents', category: 'navigation', example: 'ls -la /home' },
  { cmd: 'cd', descUk: 'Перейти до директорії', descEn: 'Change directory', category: 'navigation', example: 'cd ~/projects' },
  { cmd: 'pwd', descUk: 'Поточний шлях', descEn: 'Print working directory', category: 'navigation', example: 'pwd' },
  { cmd: 'find', descUk: 'Знайти файли', descEn: 'Find files', category: 'navigation', example: 'find / -name "*.log"' },
  { cmd: 'tree', descUk: 'Показати дерево директорій', descEn: 'Show directory tree', category: 'navigation', example: 'tree -L 2' },
  // Files
  { cmd: 'cp', descUk: 'Копіювати файл', descEn: 'Copy file', category: 'files', example: 'cp file.txt backup.txt' },
  { cmd: 'mv', descUk: 'Перемістити/перейменувати', descEn: 'Move/rename', category: 'files', example: 'mv old.txt new.txt' },
  { cmd: 'rm', descUk: 'Видалити файл', descEn: 'Remove file', category: 'files', example: 'rm -rf /tmp/cache' },
  { cmd: 'mkdir', descUk: 'Створити директорію', descEn: 'Create directory', category: 'files', example: 'mkdir -p src/components' },
  { cmd: 'touch', descUk: 'Створити порожній файл', descEn: 'Create empty file', category: 'files', example: 'touch index.html' },
  { cmd: 'cat', descUk: 'Вивести вміст файлу', descEn: 'Display file contents', category: 'files', example: 'cat /etc/hosts' },
  { cmd: 'chmod', descUk: 'Змінити права доступу', descEn: 'Change permissions', category: 'files', example: 'chmod 755 script.sh' },
  { cmd: 'chown', descUk: 'Змінити власника', descEn: 'Change owner', category: 'files', example: 'chown user:group file' },
  // System
  { cmd: 'top', descUk: 'Монітор процесів', descEn: 'Process monitor', category: 'system', example: 'top' },
  { cmd: 'htop', descUk: 'Інтерактивний монітор', descEn: 'Interactive monitor', category: 'system', example: 'htop' },
  { cmd: 'ps', descUk: 'Список процесів', descEn: 'List processes', category: 'system', example: 'ps aux | grep node' },
  { cmd: 'kill', descUk: 'Завершити процес', descEn: 'Kill process', category: 'system', example: 'kill -9 1234' },
  { cmd: 'df', descUk: 'Дисковий простір', descEn: 'Disk space', category: 'system', example: 'df -h' },
  { cmd: 'free', descUk: 'Використання пам\'яті', descEn: 'Memory usage', category: 'system', example: 'free -h' },
  { cmd: 'uname', descUk: 'Інформація про систему', descEn: 'System info', category: 'system', example: 'uname -a' },
  // Network
  { cmd: 'ping', descUk: 'Перевірити з\'єднання', descEn: 'Check connection', category: 'network', example: 'ping google.com' },
  { cmd: 'curl', descUk: 'HTTP запити', descEn: 'HTTP requests', category: 'network', example: 'curl -I https://example.com' },
  { cmd: 'wget', descUk: 'Завантажити файл', descEn: 'Download file', category: 'network', example: 'wget https://example.com/file.zip' },
  { cmd: 'ssh', descUk: 'Віддалений доступ', descEn: 'Remote access', category: 'network', example: 'ssh user@server.com' },
  { cmd: 'ip', descUk: 'Мережеві інтерфейси', descEn: 'Network interfaces', category: 'network', example: 'ip addr show' },
  // Text
  { cmd: 'grep', descUk: 'Пошук тексту', descEn: 'Search text', category: 'text', example: 'grep -r "TODO" src/' },
  { cmd: 'sed', descUk: 'Потоковий редактор', descEn: 'Stream editor', category: 'text', example: 'sed -i "s/old/new/g" file' },
  { cmd: 'awk', descUk: 'Обробка тексту', descEn: 'Text processing', category: 'text', example: 'awk \'{print $1}\' file' },
  { cmd: 'head', descUk: 'Початок файлу', descEn: 'File head', category: 'text', example: 'head -n 20 log.txt' },
  { cmd: 'tail', descUk: 'Кінець файлу', descEn: 'File tail', category: 'text', example: 'tail -f /var/log/syslog' },
  { cmd: 'wc', descUk: 'Підрахувати рядки/слова', descEn: 'Count lines/words', category: 'text', example: 'wc -l file.txt' },
  // Package managers
  { cmd: 'apt', descUk: 'Пакетний менеджер (Debian)', descEn: 'Package manager (Debian)', category: 'packages', example: 'sudo apt install neovim' },
  { cmd: 'pacman', descUk: 'Пакетний менеджер (Arch)', descEn: 'Package manager (Arch)', category: 'packages', example: 'sudo pacman -S firefox' },
  { cmd: 'dnf', descUk: 'Пакетний менеджер (Fedora)', descEn: 'Package manager (Fedora)', category: 'packages', example: 'sudo dnf install gcc' },
];

const categories = [
  { id: 'all', ukLabel: 'Всі', enLabel: 'All', icon: '📋' },
  { id: 'navigation', ukLabel: 'Навігація', enLabel: 'Navigation', icon: '📂' },
  { id: 'files', ukLabel: 'Файли', enLabel: 'Files', icon: '📄' },
  { id: 'system', ukLabel: 'Система', enLabel: 'System', icon: '⚙️' },
  { id: 'network', ukLabel: 'Мережа', enLabel: 'Network', icon: '🌐' },
  { id: 'text', ukLabel: 'Текст', enLabel: 'Text', icon: '📝' },
  { id: 'packages', ukLabel: 'Пакети', enLabel: 'Packages', icon: '📦' },
];

const CheatsheetPage = () => {
  const { t, lang } = useLanguage();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [copied, setCopied] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return commands.filter(c => {
      const matchCat = category === 'all' || c.category === category;
      const q = search.toLowerCase();
      const matchSearch = !q || c.cmd.includes(q) || c.descUk.toLowerCase().includes(q) || c.descEn.toLowerCase().includes(q) || c.example.includes(q);
      return matchCat && matchSearch;
    });
  }, [search, category]);

  const copyCmd = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopied(cmd);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <PageTransition>
      <div className="min-h-screen py-24 px-4">
        <div className="container mx-auto max-w-5xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">{t('cheatsheet.title')}</h1>
            <p className="text-lg text-muted-foreground">{t('cheatsheet.subtitle')}</p>
          </motion.div>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t('cheatsheet.searchPlaceholder') as string}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-card border border-border/50 text-foreground font-mono text-sm outline-none focus:border-primary/50 transition-colors"
            />
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  category === cat.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/40'
                }`}
              >
                {cat.icon} {lang === 'uk' ? cat.ukLabel : cat.enLabel}
              </button>
            ))}
          </div>

          {/* Commands grid */}
          <div className="grid gap-3">
            <AnimatePresence mode="popLayout">
              {filtered.map(cmd => (
                <motion.div
                  key={cmd.cmd}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="glass-card p-4 flex flex-col sm:flex-row sm:items-center gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <code className="text-primary font-mono font-bold text-sm bg-primary/10 px-3 py-1 rounded-lg whitespace-nowrap">
                      {cmd.cmd}
                    </code>
                    <span className="text-sm text-foreground truncate">
                      {lang === 'uk' ? cmd.descUk : cmd.descEn}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 sm:ml-auto">
                    <code className="text-xs text-muted-foreground font-mono bg-secondary/50 px-2 py-1 rounded truncate max-w-[250px]">
                      {cmd.example}
                    </code>
                    <button
                      onClick={() => copyCmd(cmd.example)}
                      className="p-1.5 rounded text-muted-foreground hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
                      aria-label="Copy"
                    >
                      {copied === cmd.example ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground font-mono">
              {t('cheatsheet.noResults')}
            </div>
          )}

          <div className="text-center mt-8 text-xs text-muted-foreground font-mono">
            {filtered.length} {t('cheatsheet.commands')}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default CheatsheetPage;
