/**
 * Google Fonts resolver.
 *
 * The font picker offers no Google fonts. But a text using one - from an
 * `.studyboard` file, a shared link, or a paste from another app such as
 * The StudyBoard app renders in that font, and the picker lists it for as long as
 * the scene uses it.
 */
import {
  createGoogleFontProvider,
  GOOGLE_FONT_PROVIDER_KEY,
  registerFontResolvers,
} from "@studyboard/studyboard/fonts/google";

import type { FontProviders } from "@studyboard/studyboard";

const provider = createGoogleFontProvider({ offerInPicker: false });

export const resolveGoogleFont = provider.resolve;

// for the image exports made outside of the editor, which doesn't share its
// `fontProviders` with them
registerFontResolvers({ [GOOGLE_FONT_PROVIDER_KEY]: resolveGoogleFont });

/** `fontProviders` for `<StudyBoard>` */
export const fontProviders: FontProviders = {
  [GOOGLE_FONT_PROVIDER_KEY]: provider,
};
