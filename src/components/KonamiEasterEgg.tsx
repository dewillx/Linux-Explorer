import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];

const KonamiEasterEgg = () => {
  const [seq, setSeq] = useState<string[]>([]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      setSeq(prev => {
        const next = [...prev, e.key].slice(-KONAMI.length);
        if (next.join(',') === KONAMI.join(',')) {
          setShow(true);
          setTimeout(() => setShow(false), 4000);
          return [];
        }
        return next;
      });
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-md"
        >
          <div className="text-center">
            <div className="text-8xl mb-6">🐧</div>
            <p className="font-mono text-2xl gradient-text font-bold mb-2">Achievement Unlocked!</p>
            <p className="text-muted-foreground font-mono text-sm">You found the Konami Code Easter Egg</p>
            <p className="font-mono text-xs text-primary mt-4">sudo rm -rf /boredom</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default KonamiEasterEgg;
