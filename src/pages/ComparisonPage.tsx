import { useState, useMemo } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion } from 'framer-motion';
import { ArrowUpDown } from 'lucide-react';
import PageTransition from '@/components/PageTransition';

type CriteriaKey = 'security' | 'price' | 'flexibility' | 'requirements' | 'complexity';
type OSKey = 'linux' | 'windows' | 'macos';

const data: Record<CriteriaKey, Record<OSKey, number>> = {
  security: { linux: 95, windows: 60, macos: 80 },
  price: { linux: 100, windows: 30, macos: 20 },
  flexibility: { linux: 98, windows: 50, macos: 40 },
  requirements: { linux: 95, windows: 45, macos: 50 },
  complexity: { linux: 40, windows: 85, macos: 80 },
};

const criteriaKeys: CriteriaKey[] = ['security', 'price', 'flexibility', 'requirements', 'complexity'];
const osKeys: OSKey[] = ['linux', 'windows', 'macos'];
const osColors: Record<OSKey, string> = {
  linux: 'bg-primary',
  windows: 'bg-blue-500',
  macos: 'bg-gray-400',
};

const ComparisonPage = () => {
  const { t } = useLanguage();
  const [sortBy, setSortBy] = useState<OSKey | null>(null);
  const [filterCriteria, setFilterCriteria] = useState<CriteriaKey[]>(criteriaKeys);

  const sortedCriteria = useMemo(() => {
    const filtered = criteriaKeys.filter(c => filterCriteria.includes(c));
    if (!sortBy) return filtered;
    return [...filtered].sort((a, b) => data[b][sortBy] - data[a][sortBy]);
  }, [sortBy, filterCriteria]);

  const toggleCriteria = (c: CriteriaKey) => {
    setFilterCriteria(prev =>
      prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]
    );
  };

  return (
    <PageTransition>
    <div className="min-h-screen py-24 px-4">
      <div className="container mx-auto max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">{t('comparison.title')}</h1>
          <p className="text-lg text-muted-foreground">{t('comparison.subtitle')}</p>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          <span className="text-sm text-muted-foreground font-mono mr-2 self-center">{t('comparison.filter')}:</span>
          {criteriaKeys.map(c => (
            <button
              key={c}
              onClick={() => toggleCriteria(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all border ${
                filterCriteria.includes(c)
                  ? 'border-primary/50 bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:border-primary/30'
              }`}
            >
              {t(`comparison.criteria.${c}`)}
            </button>
          ))}
        </div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left p-4 font-mono text-sm text-muted-foreground">#</th>
                  {osKeys.map(os => (
                    <th key={os} className="p-4 text-center">
                      <button
                        onClick={() => setSortBy(sortBy === os ? null : os)}
                        className={`inline-flex items-center gap-1 font-mono text-sm font-bold transition-colors ${
                          sortBy === os ? 'text-primary' : 'text-foreground hover:text-primary'
                        }`}
                      >
                        {t(`comparison.os.${os}`)}
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedCriteria.map((criteria, i) => (
                  <motion.tr
                    key={criteria}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-border/30 last:border-0"
                  >
                    <td className="p-4 font-mono text-sm font-medium">{t(`comparison.criteria.${criteria}`)}</td>
                    {osKeys.map(os => (
                      <td key={os} className="p-4">
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-full max-w-[120px] h-2 rounded-full bg-secondary overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${data[criteria][os]}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.8, delay: i * 0.1 }}
                              className={`h-full rounded-full ${osColors[os]}`}
                            />
                          </div>
                          <span className="font-mono text-xs text-muted-foreground">{data[criteria][os]}%</span>
                        </div>
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
    </PageTransition>
  );
};

export default ComparisonPage;
