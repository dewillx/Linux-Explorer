import { useState, useCallback } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion } from 'framer-motion';
import PageTransition from '@/components/PageTransition';

interface DistroNode {
  id: string;
  name: string;
  x: number;
  y: number;
  color: string;
  year: number;
  descUk: string;
  descEn: string;
}

interface Connection {
  from: string;
  to: string;
}

const nodes: DistroNode[] = [
  { id: 'linux', name: 'Linux Kernel', x: 50, y: 5, color: 'hsl(var(--primary))', year: 1991, descUk: 'Ядро Linux — основа всіх дистрибутивів', descEn: 'Linux Kernel — the foundation of all distributions' },
  { id: 'debian', name: 'Debian', x: 25, y: 22, color: '#A80030', year: 1993, descUk: 'Стабільний дистрибутив, основа для багатьох інших', descEn: 'Stable distro, the base for many others' },
  { id: 'redhat', name: 'Red Hat', x: 75, y: 22, color: '#EE0000', year: 1994, descUk: 'Комерційний дистрибутив для підприємств', descEn: 'Commercial enterprise distribution' },
  { id: 'slackware', name: 'Slackware', x: 50, y: 22, color: '#6D5BBA', year: 1993, descUk: 'Один з найстаріших дистрибутивів Linux', descEn: 'One of the oldest Linux distributions' },
  { id: 'ubuntu', name: 'Ubuntu', x: 15, y: 42, color: '#E95420', year: 2004, descUk: 'Linux для людей — найпопулярніший десктопний дистрибутив', descEn: 'Linux for Human Beings — most popular desktop distro' },
  { id: 'mint', name: 'Linux Mint', x: 8, y: 62, color: '#87CF3E', year: 2006, descUk: 'Елегантний і простий — ідеальний для новачків', descEn: 'Elegant and easy — perfect for beginners' },
  { id: 'pop', name: 'Pop!_OS', x: 22, y: 62, color: '#48B9C7', year: 2017, descUk: 'Від System76, оптимізований для продуктивності', descEn: 'By System76, optimized for productivity' },
  { id: 'fedora', name: 'Fedora', x: 65, y: 42, color: '#51A2DA', year: 2003, descUk: 'Спільнотний дистрибутив з найновішими технологіями', descEn: 'Community distro with cutting-edge technologies' },
  { id: 'centos', name: 'CentOS', x: 80, y: 42, color: '#932279', year: 2004, descUk: 'Серверний дистрибутив на базі RHEL', descEn: 'Server distro based on RHEL' },
  { id: 'arch', name: 'Arch Linux', x: 45, y: 42, color: '#1793D1', year: 2002, descUk: 'Мінімалістичний rolling-release дистрибутив', descEn: 'Minimalist rolling-release distribution' },
  { id: 'manjaro', name: 'Manjaro', x: 38, y: 62, color: '#35BF5C', year: 2011, descUk: 'Дружній Arch-based дистрибутив', descEn: 'User-friendly Arch-based distro' },
  { id: 'cachyos', name: 'CachyOS', x: 52, y: 62, color: '#6C63FF', year: 2021, descUk: 'Оптимізований Arch-based з BORE scheduler', descEn: 'Optimized Arch-based with BORE scheduler' },
  { id: 'suse', name: 'openSUSE', x: 50, y: 82, color: '#73BA25', year: 1994, descUk: 'Стабільний дистрибутив з потужним YaST', descEn: 'Stable distro with powerful YaST' },
  { id: 'gentoo', name: 'Gentoo', x: 85, y: 62, color: '#54487A', year: 2000, descUk: 'Source-based дистрибутив для максимального контролю', descEn: 'Source-based distro for maximum control' },
];

const connections: Connection[] = [
  { from: 'linux', to: 'debian' },
  { from: 'linux', to: 'redhat' },
  { from: 'linux', to: 'slackware' },
  { from: 'linux', to: 'arch' },
  { from: 'debian', to: 'ubuntu' },
  { from: 'ubuntu', to: 'mint' },
  { from: 'ubuntu', to: 'pop' },
  { from: 'redhat', to: 'fedora' },
  { from: 'redhat', to: 'centos' },
  { from: 'arch', to: 'manjaro' },
  { from: 'arch', to: 'cachyos' },
  { from: 'linux', to: 'gentoo' },
  { from: 'linux', to: 'suse' },
];

const EcosystemPage = () => {
  const { t, lang } = useLanguage();
  const [selected, setSelected] = useState<string | null>(null);

  const getNode = (id: string) => nodes.find(n => n.id === id)!;
  const selectedNode = selected ? getNode(selected) : null;

  const isHighlighted = useCallback((id: string) => {
    if (!selected) return true;
    if (id === selected) return true;
    return connections.some(c =>
      (c.from === selected && c.to === id) || (c.to === selected && c.from === id)
    );
  }, [selected]);

  const isConnectionHighlighted = useCallback((c: Connection) => {
    if (!selected) return true;
    return c.from === selected || c.to === selected;
  }, [selected]);

  return (
    <PageTransition>
      <div className="min-h-screen py-24 px-4">
        <div className="container mx-auto max-w-6xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">{t('ecosystem.title')}</h1>
            <p className="text-lg text-muted-foreground">{t('ecosystem.subtitle')}</p>
          </motion.div>

          <div className="glass-card p-6 md:p-8 relative">
            {/* SVG connections */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 90" preserveAspectRatio="none">
              {connections.map((c, i) => {
                const from = getNode(c.from);
                const to = getNode(c.to);
                const highlighted = isConnectionHighlighted(c);
                return (
                  <line
                    key={i}
                    x1={from.x}
                    y1={from.y + 3}
                    x2={to.x}
                    y2={to.y + 3}
                    stroke={highlighted ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'}
                    strokeWidth={highlighted ? 0.3 : 0.15}
                    opacity={highlighted ? 0.5 : 0.15}
                    strokeDasharray={highlighted ? 'none' : '1 1'}
                  />
                );
              })}
            </svg>

            {/* Nodes */}
            <div className="relative" style={{ paddingBottom: '90%' }}>
              {nodes.map((node) => {
                const highlighted = isHighlighted(node.id);
                return (
                  <motion.button
                    key={node.id}
                    onClick={() => setSelected(selected === node.id ? null : node.id)}
                    className={`absolute transform -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-300 ${
                      highlighted ? 'opacity-100 scale-100' : 'opacity-30 scale-90'
                    }`}
                    style={{ left: `${node.x}%`, top: `${node.y + 3}%` }}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div
                      className={`px-3 py-1.5 md:px-4 md:py-2 rounded-lg border text-xs md:text-sm font-mono font-medium whitespace-nowrap transition-all ${
                        selected === node.id
                          ? 'border-primary bg-primary/20 shadow-[0_0_20px_hsl(var(--primary)/0.3)]'
                          : 'border-border/50 bg-card/80 hover:border-primary/40'
                      }`}
                    >
                      <span style={{ color: node.color }}>●</span>{' '}
                      <span className="text-foreground">{node.name}</span>
                      <span className="text-muted-foreground ml-1 text-[10px]">{node.year}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Info panel */}
            {selectedNode && (
              <motion.div
                key={selectedNode.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 rounded-xl border border-primary/30 bg-primary/5"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl" style={{ color: selectedNode.color }}>●</span>
                  <h3 className="font-bold text-lg">{selectedNode.name}</h3>
                  <span className="text-xs font-mono text-muted-foreground">{selectedNode.year}</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {lang === 'uk' ? selectedNode.descUk : selectedNode.descEn}
                </p>
              </motion.div>
            )}

            <p className="text-center text-xs text-muted-foreground mt-4 font-mono">
              {t('ecosystem.hint')}
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default EcosystemPage;
