import { AnimatePresence, motion } from 'framer-motion';

interface TapHintProps {
  visible: boolean;
  label?: string;
}

/** Pulsing "tap to open" prompt shown under the closed book. */
export function TapHint({ visible, label = 'Tap to open' }: TapHintProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="tap-hint"
          aria-hidden="true"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8, transition: { duration: 0.3 } }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <motion.span
            className="tap-hint__dot"
            animate={{ scale: [1, 1.6, 1], opacity: [0.9, 0.2, 0.9] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <span>{label}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
