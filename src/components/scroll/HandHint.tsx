import { motion } from 'framer-motion';

/** Animated pointing hand that "pulls" downward to show how to use the tassel. */
export function HandHint() {
  return (
    <motion.div
      className="hand-hint"
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0], y: [0, 0, 34, 34] }}
      transition={{ duration: 2, times: [0, 0.2, 0.75, 1], repeat: Infinity, repeatDelay: 0.4, ease: 'easeInOut' }}
    >
      <svg width="34" height="40" viewBox="0 0 34 40">
        {/* Pointing hand: index finger up, other fingers folded */}
        <path
          d="M12 4.5C12 2.6 13.4 1.5 15 1.5S18 2.6 18 4.5V17.5C18.5 15.6 20 15 21.4 15.4C22.8 15.8 23.4 17 23.4 18.4V19.6C23.9 18 25.3 17.4 26.7 17.8C28 18.2 28.6 19.4 28.6 20.8V22C29.1 20.7 30.3 20.2 31.4 20.6C32.6 21 33 22.1 33 23.4V29C33 34.5 29 38.5 23.5 38.5H18.5C15.4 38.5 13 37.2 11.2 34.8L3.4 24.6C2.5 23.4 2.8 21.8 4 21C5.2 20.2 6.7 20.5 7.6 21.6L12 26.6Z"
          fill="#fffaf2"
          stroke="#6e1f2f"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M18 18V25M23.4 19.6V25.5M28.6 22V26.5" stroke="#6e1f2f" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}
