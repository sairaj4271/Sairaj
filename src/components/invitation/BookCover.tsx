import { GaneshEmblem } from '@/components/common/GaneshEmblem';
import { GoldCorner } from '@/components/common/GoldCorner';

interface BookCoverProps {
  /** Monogram / initials. Only shown when supplied. */
  monogram: string | null;
}

/** Front face of the wine-velvet cover. */
export function BookCover({ monogram }: BookCoverProps) {
  return (
    <div className="book-face book-cover">
      <div className="book-cover__sheen" aria-hidden="true" />
      <div className="book-cover__frame">
        <GoldCorner position="tl" />
        <GoldCorner position="tr" />
        <GoldCorner position="bl" />
        <GoldCorner position="br" />

        <div className="book-cover__content">
          <GaneshEmblem className="book-cover__emblem" size="42%" />
          <div className="book-cover__rule" aria-hidden="true" />
          {monogram && <p className="book-cover__monogram gold-text">{monogram}</p>}
          <p className="book-cover__title gold-text">Wedding Invitation</p>
        </div>
      </div>
    </div>
  );
}

/** Inside of the front cover (left page once the book is open). */
export function BookCoverInside() {
  return (
    <div className="book-face book-cover-inside">
      <div className="book-paper__frame">
        <GaneshEmblem className="book-cover-inside__watermark" size="70%" animated={false} />
      </div>
    </div>
  );
}
