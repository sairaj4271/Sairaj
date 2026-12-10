import { GaneshEmblem } from '@/components/common/GaneshEmblem';
import { GoldCorner } from '@/components/common/GoldCorner';
import { weddingData } from '@/data/weddingData';

/** Front of the cover: maroon leather, a raised spine, embossed gold borders and a Ganesha medallion. */
export function BookCoverArt() {
  const { monogram } = weddingData.couple;
  return (
    <div className="sb-cover">
      <div className="sb-cover__grain" aria-hidden="true" />
      <div className="sb-cover__spine" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="sb-cover__emboss" aria-hidden="true" />
      <div className="sb-cover__frame">
        <GoldCorner position="tl" size={40} />
        <GoldCorner position="tr" size={40} />
        <GoldCorner position="bl" size={40} />
        <GoldCorner position="br" size={40} />
        <div className="sb-cover__content">
          <div className="sb-cover__medallion">
            <GaneshEmblem size="100%" animated={false} />
          </div>
          <div className="sb-cover__rule" aria-hidden="true" />
          {monogram && <p className="sb-cover__monogram">{monogram}</p>}
          <p className="sb-cover__title">Wedding Invitation</p>
          <div className="sb-cover__lotus" aria-hidden="true">
            <svg viewBox="0 0 60 20" width="60" height="20">
              <path
                d="M30 2c4 5 4 10 0 16-4-6-4-11 0-16Zm-3 15c-6 0-11-3-14-8 6 0 11 3 14 8Zm6 0c3-5 8-8 14-8-3 5-8 8-14 8ZM4 19h52"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
      <div className="sb-cover__sheen" aria-hidden="true" />
    </div>
  );
}

/** Inside of a cover, the back of a page, or the last endpaper. */
export function BookEndpaper({ kind }: { kind: 'inside' | 'blank' | 'end' }) {
  return (
    <div className={`sb-paper sb-paper--${kind}`}>
      <div className="sb-paper__frame" aria-hidden="true" />
      <div className="sb-paper__mandala" aria-hidden="true" />
    </div>
  );
}
