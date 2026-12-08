import { motion } from 'framer-motion';
import { GaneshEmblem } from '@/components/common/GaneshEmblem';
import { GoldCorner } from '@/components/common/GoldCorner';
import { weddingData } from '@/data/weddingData';

interface BookPageProps {
  /** Reveal the content once the cover has swung open. */
  revealed: boolean;
}

/** First inner (right-hand) page. All text comes from weddingData. */
export function BookPage({ revealed }: BookPageProps) {
  const { bride, groom } = weddingData.couple;

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="book-face book-page">
      <div className="book-paper__frame">
        <GoldCorner position="tl" size={32} />
        <GoldCorner position="tr" size={32} />
        <GoldCorner position="bl" size={32} />
        <GoldCorner position="br" size={32} />

        <motion.div
          className="book-page__content"
          initial="hidden"
          animate={revealed ? 'show' : 'hidden'}
          transition={{ staggerChildren: 0.18, delayChildren: revealed ? 0.9 : 0 }}
        >
          <motion.div variants={item}>
            <GaneshEmblem size={64} />
          </motion.div>
          {bride.name && (
            <motion.p variants={item} className="book-page__name">
              {bride.name}
            </motion.p>
          )}
          <motion.p variants={item} className="book-page__amp">&amp;</motion.p>
          {groom.name && (
            <motion.p variants={item} className="book-page__name book-page__name--groom">
              {groom.name}
            </motion.p>
          )}
          <motion.div variants={item} className="book-page__rule" aria-hidden="true" />
          {/* Date appears only once it has been supplied in weddingData. */}
          {weddingData.weddingDate && (
            <motion.p variants={item} className="book-page__date">
              {weddingData.weddingDate}
            </motion.p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
