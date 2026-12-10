import { builtinScenarios } from './index';
import { SCENARIO_EN } from './en-dict.generated';

interface ShareText {
  title?: string;
  genre?: string;
  intro?: string;
  openings?: readonly ({ name?: string; prompt?: string } | null)[];
}

/** Project the existing registries into what the public share route renders. */
export const shareScenarios = builtinScenarios.map(({ id, title, genre, intro, openings }) => {
  const en: ShareText | undefined = SCENARIO_EN[id];
  return {
    id, title, genre, intro,
    openings: openings?.map(({ name, prompt }) => ({ name, prompt })),
    en: en && {
      title: en.title, genre: en.genre, intro: en.intro,
      openings: en.openings?.map(opening => opening && { name: opening.name, prompt: opening.prompt }),
    },
  };
});
