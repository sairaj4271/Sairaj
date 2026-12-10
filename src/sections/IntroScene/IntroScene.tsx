import { StoryBook, type StoryPage } from '@/components/storybook/StoryBook';
import { DivinePage } from '@/components/storybook/DivinePage';
import { NamesPage } from '@/components/storybook/NamesPage';
import { DeliveryBird } from '@/components/birds/DeliveryBird';
import './IntroScene.css';

/**
 * The book holds only the opening: Radha and Krishna's blessing and the couple's names.
 * Every other chapter is a normal full-screen website section, shown after the book has gone.
 */
const PAGES: StoryPage[] = [
  { id: 'blessing', title: 'Divine Blessings', content: <DivinePage page={0} /> },
  { id: 'names', title: 'The Invitation', content: <NamesPage page={1} /> },
];

interface IntroSceneProps {
  /** True once the loading screen has finished. */
  ready?: boolean;
  /** The opening has been shown (or skipped): the book gives way to the website. */
  onFinish?: () => void;
}

/**
 * The opening scene in a lamp-lit temple setting: a closed, gold-embossed book that opens to
 * Radha and Krishna's blessing and the couple's names, then hands over to the website.
 * The storyteller parakeet delivers the invitation to the closed book.
 */
export function IntroScene({ ready = true, onFinish }: IntroSceneProps) {
  return (
    <section id="intro" className="intro-scene" aria-label="Wedding invitation">
      {/* the temple setting: warm sanctum light, a marigold toran, mandala and flickering diyas */}
      <div className="intro-scene__backdrop" aria-hidden="true" />
      <div className="intro-scene__mandala" aria-hidden="true" />
      <div className="intro-scene__toran" aria-hidden="true" />
      <div className="intro-scene__diyas" aria-hidden="true">
        <span />
        <span />
      </div>
      <StoryBook ready={ready} pages={PAGES} mounted={PAGES.length} onFinish={onFinish} />
      <DeliveryBird play={ready} getTarget={() => document.querySelector('.sb-book')?.getBoundingClientRect() ?? null} />
    </section>
  );
}
