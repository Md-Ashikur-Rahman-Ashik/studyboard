// define `STUDYBOARD_ASSET_PATH` as a SSOT

/**
 * Custom vite plugin for auto-prefixing `STUDYBOARD_ASSET_PATH` woff2 fonts in `studyboard-app`.
 *
 * @param {{ assetPath?: string }} [options]
 * @returns {import("vite").PluginOption}
 */
module.exports.woff2BrowserPlugin = (options = {}) => {
  const assetPath = options.assetPath || "/";
  let isDev;

  return {
    name: "woff2BrowserPlugin",
    enforce: "pre",
    config(_, { command }) {
      isDev = command === "serve";
    },
    transform(code, id) {
      // using copy / replace as fonts defined in the `.css` don't have to be manually copied over (vite/rollup does this automatically),
      // but at the same time can't be easily prefixed with the `STUDYBOARD_ASSET_PATH` only for the `studyboard-app`
      if (!isDev && id.endsWith("/studyboard/fonts/fonts.css")) {
        return `/* WARN: The following content is generated during studyboard-app build */

      @font-face {
        font-family: "Assistant";
        src: url(./Assistant/Assistant-Regular.woff2) format("woff2");
        font-weight: 400;
        style: normal;
        display: swap;
      }

      @font-face {
        font-family: "Assistant";
        src: url(./Assistant/Assistant-Medium.woff2) format("woff2");
        font-weight: 500;
        style: normal;
        display: swap;
      }

      @font-face {
        font-family: "Assistant";
        src: url(./Assistant/Assistant-SemiBold.woff2) format("woff2");
        font-weight: 600;
        style: normal;
        display: swap;
      }

      @font-face {
        font-family: "Assistant";
        src: url(./Assistant/Assistant-Bold.woff2) format("woff2");
        font-weight: 700;
        style: normal;
        display: swap;
      }`;
      }

      if (!isDev && id.endsWith("studyboard-app/index.html")) {
        return code.replace(
          "<!-- PLACEHOLDER:STUDYBOARD_APP_FONTS -->",
          `<script>
        window.STUDYBOARD_ASSET_PATH = ${JSON.stringify(assetPath)};
      </script>

      <!-- Preload all default fonts to avoid swap on init -->
      <link
        rel="preload"
        href="${assetPath}fonts/Excalifont/Excalifont-Regular-a88b72a24fb54c9f94e3b5fdaa7481c9.woff2"
        as="font"
        type="font/woff2"
        crossorigin="anonymous"
      />
      <!-- For Nunito only preload the latin range, which should be good enough for now -->
      <link
        rel="preload"
        href="${assetPath}fonts/Nunito/Nunito-Regular-XRXI3I6Li01BKofiOc5wtlZ2di8HDIkhdTQ3j6zbXWjgeg.woff2"
        as="font"
        type="font/woff2"
        crossorigin="anonymous"
      />
      <link
        rel="preload"
        href="${assetPath}fonts/Assistant/Assistant-SemiBold.woff2"
        as="font"
        type="font/woff2"
        crossorigin="anonymous"
      />
      <link
        rel="preload"
        href="${assetPath}fonts/ComicShanns/ComicShanns-Regular-279a7b317d12eb88de06167bd672b4b4.woff2"
        as="font"
        type="font/woff2"
        crossorigin="anonymous"
      />
    `,
        );
      }
    },
  };
};
