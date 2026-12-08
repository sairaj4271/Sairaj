import './SectionPlaceholder.css';

interface SectionPlaceholderProps {
  id: string;
  title: string;
  note: string;
}

/** Temporary stand-in for a section that will be built in a later phase. */
export function SectionPlaceholder({ id, title, note }: SectionPlaceholderProps) {
  return (
    <section id={id} className="section">
      <div className="container">
        <div className="section-placeholder">
          <h2>{title}</h2>
          <div className="gold-divider" />
          <p>{note}</p>
        </div>
      </div>
    </section>
  );
}
