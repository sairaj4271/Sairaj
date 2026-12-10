import { motion } from 'framer-motion';
import { GaneshEmblem } from '@/components/common/GaneshEmblem';
import { GoldCorner } from '@/components/common/GoldCorner';
import { weddingData } from '@/data/weddingData';
import { useStoryBook } from './context';

/** The title page: Ganesha, the couple's names and (once supplied) the date. Text from weddingData. */
export function NamesPage({ page }: { page: number }) {
  const { bride, groom } = weddingData.couple;
  const { isShown, phase } = useStoryBook();
  const revealed = isShown(page) && phase !== 'closed' && phase !== 'opening';

  const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

  return (
    <div className="sb-names">
      <GoldCorner position="tl" size={30} />
      <GoldCorner position="tr" size={30} />
      <GoldCorner position="bl" size={30} />
      <GoldCorner position="br" size={30} />
      <motion.div
        className="sb-names__content"
        initial="hidden"
        animate={revealed ? 'show' : 'hidden'}
        transition={{ staggerChildren: 0.18, delayChildren: revealed ? 0.5 : 0 }}
      >
        <motion.div variants={item} className="sb-names__emblem">
          <GaneshEmblem size="100%" />
        </motion.div>
        {bride.name && (
          <motion.p variants={item} className="sb-names__name">
            {bride.name}
          </motion.p>
        )}
        <motion.p variants={item} className="sb-names__amp">
          &amp;
        </motion.p>
        {groom.name && (
          <motion.p variants={item} className="sb-names__name sb-names__name--groom">
            {groom.name}
          </motion.p>
        )}
        <motion.div variants={item} className="sb-names__rule" aria-hidden="true" />
        {weddingData.weddingDate && (
          <motion.p variants={item} className="sb-names__date">
            {weddingData.weddingDate}
          </motion.p>
        )}
      </motion.div>
    </div>
  );
}
