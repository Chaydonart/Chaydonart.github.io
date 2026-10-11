import coralFontUrl from "../assets/fonts/CoralPixels-Mono.ttf";

let coralFontPromise: Promise<void> | null = null;

export function ensureCoralFont() {
  if (!coralFontPromise) {
    coralFontPromise = (async () => {
      if (!document.fonts.check('16px "Coral Pixels Local"')) {
        const coralFont = new FontFace(
          "Coral Pixels Local",
          `url("${coralFontUrl}")`,
        );

        const loadedFont = await coralFont.load();

        document.fonts.add(loadedFont);
      }

      await document.fonts.ready;
    })().catch((error) => {
      coralFontPromise = null;
      throw error;
    });
  }

  return coralFontPromise;
}
