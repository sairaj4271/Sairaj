import { createContext, useContext } from 'react';

export type BookPhase = 'closed' | 'opening' | 'revealing' | 'reading';

export interface StoryBookState {
  phase: BookPhase;
  /** True while the page is on show (including while it is being turned to or from). */
  isShown: (page: number) => boolean;
}

export const StoryBookContext = createContext<StoryBookState>({ phase: 'closed', isShown: () => false });

export const useStoryBook = () => useContext(StoryBookContext);
