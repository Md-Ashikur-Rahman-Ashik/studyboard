// Cache of rasterized element canvases. Its own module so the shape cache can
// invalidate it without importing the renderer.

import type { StudyBoardElement } from "./types";
import type { RenderEnvironment } from "./renderEnvironment";
import type { StudyBoardTextElement, StudyBoardImageElement } from "./types";
import type { ElementsState } from "./types";

export const elementWithCanvasCache = new WeakMap<
  StudyBoardElement,
  StudyBoardElementWithCanvas
>();

export interface StudyBoardElementWithCanvas {
  element: StudyBoardElement | StudyBoardTextElement;
  canvas: HTMLCanvasElement;
  theme: ElementsState["theme"];
  scale: number;
  /** backing-store scale the bitmap was rasterized at, see StaticCanvasRenderConfig["scale"] */
  deviceScale: number;
  environment: RenderEnvironment;
  zoomValue: ElementsState["zoom"]["value"];
  canvasOffsetX: number;
  canvasOffsetY: number;
  imageCrop: StudyBoardImageElement["crop"] | null;
  containingFrameOpacity: number;
  /** the image drawn, `null` for a placeholder or an element that isn't an image */
  image: HTMLImageElement | null;
}
