import { Fragment } from 'react';
import { motion } from 'framer-motion';
import { GoldCorner } from '@/components/common/GoldCorner';
import { OrnamentDivider } from '@/components/common/OrnamentDivider';
import type { FamilyLine, FamilySide } from '@/types/wedding';

function Line({ line, prominent }: { line: FamilyLine; prominent?: boolean }) {
  return (
    <div className={`fam-line ${prominent ? 'fam-line--prominent' : ''}`}>
      <p className="fam-line__label">{line.label}</p>
      {line.names.map((n) => (
        <p key={n} className="fam-line__names">
          {/* keep each person's title + name together; lines break only between people */}
          {n.split(' & ').map((person, i, all) => (
            <Fragment key={person}>
              <span className="fam-line__person">
                {person}
                {i < all.length - 1 ? ' &' : ''}
              </span>
              {i < all.length - 1 ? ' ' : ''}
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}

/** "K. Reddy Prasanna (Chathura)" -> name, with the bracketed pet name on a smaller line. */
const NICKNAME = /^(.*?)\s*\(([^)]+)\)\s*$/;

/** True if a member name carries a bracketed pet name. */
export const hasNickname = (text: string) => NICKNAME.test(text);

function MemberName({ text, reserveNickname }: { text: string; reserveNickname?: boolean }) {
  const m = NICKNAME.exec(text);
  return (
    <>
      <p className="fam-card__member">{m ? m[1] : text}</p>
      {m && <p className="fam-card__nickname">({m[2]})</p>}
      {!m && reserveNickname && (
        <p className="fam-card__nickname fam-card__nickname--reserve" aria-hidden="true">
          &nbsp;
        </p>
      )}
    </>
  );
}

/** One family's card: who they are, their parents and family blessings (grandparents not shown by design). */
export function FamilyCard({
  family,
  delay = 0,
  reserveNickname = false,
}: {
  family: FamilySide;
  delay?: number;
  /** Reserve the pet-name line so headings align with the other family's card. */
  reserveNickname?: boolean;
}) {
  return (
    <motion.article
      className="fam-card"
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <GoldCorner position="tl" size={34} />
      <GoldCorner position="tr" size={34} />
      <GoldCorner position="bl" size={34} />
      <GoldCorner position="br" size={34} />

      <header className="fam-card__head">
        <p className="fam-card__side">{family.side}</p>
        <h3 className="fam-card__family">The {family.familyName} Family</h3>
        <MemberName text={family.member} reserveNickname={reserveNickname} />
      </header>

      {/* Both cards share one structure: parents, then family blessings (grandparents not shown). */}
      <Line line={family.parents} prominent />
      {family.togetherWith && <Line line={family.togetherWith} />}

      <div className="fam-card__foot">
        {family.native && (
          <>
            <OrnamentDivider className="fam-card__divider" />
            <p className="fam-card__native">{family.native}</p>
          </>
        )}
      </div>
    </motion.article>
  );
}
