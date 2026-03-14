import { motion } from 'framer-motion';
import { useLanguage } from '@/i18n/LanguageContext';

const distros = [
  { name: 'Ubuntu', ascii: '     _\n ___ | |\n/ _ \\| |__\n|(_) | \'_ \\\n\\___/|_.__/', color: 'text-orange-400', year: '2004' },
  { name: 'Debian', ascii: '   _____\n  / ___  \\\n |  /  \\  |\n |  \\__/  |\n  \\_____/', color: 'text-red-400', year: '1993' },
  { name: 'Arch', ascii: '      /\\\n     /  \\\n    /    \\\n   /      \\\n  /   ,,   \\\n /   |  |   \\\n/_-\'\'    \'\'-_\\', color: 'text-blue-400', year: '2002' },
  { name: 'Fedora', ascii: '      _____\n     /   __)\\\n     |  /  \\ \\\n     |  \\__/ |\n     \\______/', color: 'text-blue-500', year: '2003' },
  { name: 'CachyOS', ascii: '   ____\n  / ___|___\n | |   / _ \\\n | |__| (_) |\n  \\____\\___/', color: 'text-emerald-400', year: '2021' },
  { name: 'Mint', ascii: '   __  __ _       _\n  |  \\/  (_)_ __ | |_\n  | |\\/| | | \'_ \\| __|\n  | |  | | | | | | |_\n  |_|  |_|_|_| |_|\\__|', color: 'text-green-400', year: '2006' },
];

const DistroGallery = () => {
  const { t } = useLanguage();

  return (
    <section className="py-16">
      <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 gradient-text">
        {t('distroGallery.title')}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {distros.map((d, i) => (
          <motion.div
            key={d.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.03, y: -4 }}
            className="glass-card p-6 cursor-default group"
          >
            <pre className={`font-mono text-xs ${d.color} mb-4 transition-all group-hover:drop-shadow-[0_0_8px_currentColor] leading-tight`}>
              {d.ascii}
            </pre>
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm">{d.name}</span>
              <span className="font-mono text-xs text-muted-foreground">{d.year}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default DistroGallery;
