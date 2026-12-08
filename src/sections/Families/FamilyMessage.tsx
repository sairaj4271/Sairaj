import { motion } from 'framer-motion';
import { OrnamentDivider } from '@/components/common/OrnamentDivider';
import { FloralSpray } from '@/components/decor/FloralSpray';

/** The shared family invitation message, framed in ivory and antique gold. */
export function FamilyMessage({ message }: { message: string }) {
  return (
    <motion.figure
      className="fam-message"
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.45 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
    >
      <FloralSpray position="tl" variant="rose" size={92} className="fam-message__spray" />
      <FloralSpray position="br" variant="jasmine" size={92} className="fam-message__spray" />

      <OrnamentDivider className="fam-message__ornament" />
      <motion.blockquote
        className="fam-message__text"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 1.4, delay: 0.25 }}
      >
        <p>{message}</p>
      </motion.blockquote>
      <OrnamentDivider className="fam-message__ornament" />
    </motion.figure>
  );
}
