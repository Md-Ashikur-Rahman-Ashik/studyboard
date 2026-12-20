import React from "react";
import { vi } from "vitest";

import { resolvablePromise } from "@studyboard/common";

import { StudyBoard, CaptureUpdateAction } from "../../index";
import { API } from "../helpers/api";
import { Pointer } from "../helpers/ui";
import { render, unmountComponent } from "../test-utils";

import type { StudyBoardImperativeAPI } from "../../types";

describe("event callbacks", () => {
  const h = window.h;

  let studyboardAPI: StudyBoardImperativeAPI;

  const mouse = new Pointer("mouse");

  beforeEach(async () => {
    const studyboardAPIPromise = resolvablePromise<StudyBoardImperativeAPI>();
    await render(
      <StudyBoard
        onStudyBoardAPI={(api) => studyboardAPIPromise.resolve(api as any)}
      />,
    );
    studyboardAPI = await studyboardAPIPromise;
  });

  it("should resolve editor:mount/editor:initialize when subscribed before mount", async () => {
    unmountComponent();

    const lifecyclePromise = resolvablePromise<{
      api: StudyBoardImperativeAPI;
      mount: Promise<{
        studyboardAPI: StudyBoardImperativeAPI;
        container: HTMLDivElement | null;
      }>;
      initialize: Promise<StudyBoardImperativeAPI>;
    }>();

    await render(
      <StudyBoard
        onStudyBoardAPI={(api) => {
          if (api) {
            lifecyclePromise.resolve({
              api,
              mount: api.onEvent("editor:mount"),
              initialize: api.onEvent("editor:initialize"),
            });
          }
        }}
      />,
    );

    const { api, mount, initialize } = await lifecyclePromise;
    await expect(mount).resolves.toEqual({
      studyboardAPI: api,
      container: expect.any(HTMLDivElement),
    });
    await expect(initialize).resolves.toBe(api);
  });

  it("should replay editor:mount/editor:initialize to late subscribers", async () => {
    const onMount = vi.fn();
    const onInitialize = vi.fn();

    studyboardAPI.onEvent("editor:mount", onMount);
    studyboardAPI.onEvent("editor:initialize", onInitialize);

    await Promise.resolve();

    expect(onMount).toHaveBeenCalledTimes(1);
    expect(onMount).toHaveBeenCalledWith({
      studyboardAPI,
      container: expect.any(HTMLDivElement),
    });
    expect(onInitialize).toHaveBeenCalledTimes(1);
    expect(onInitialize).toHaveBeenCalledWith(studyboardAPI);

    await expect(studyboardAPI.onEvent("editor:mount")).resolves.toEqual({
      studyboardAPI,
      container: expect.any(HTMLDivElement),
    });
    await expect(studyboardAPI.onEvent("editor:initialize")).resolves.toBe(
      studyboardAPI,
    );
  });

  it("should call onMount before onInitialize props", async () => {
    unmountComponent();

    const calls: string[] = [];

    await render(
      <StudyBoard
        onMount={({ studyboardAPI, container }) => {
          expect(studyboardAPI).toBeDefined();
          expect(container).toBeInstanceOf(HTMLDivElement);
          calls.push("mount");
        }}
        onInitialize={() => {
          calls.push("initialize");
        }}
      />,
    );

    expect(calls).toEqual(["mount", "initialize"]);
  });

  it("should trigger onChange on render", async () => {
    const onChange = vi.fn();

    const origBackgroundColor = h.state.viewBackgroundColor;
    studyboardAPI.onChange(onChange);
    API.updateScene({
      appState: { viewBackgroundColor: "red" },
      captureUpdate: CaptureUpdateAction.IMMEDIATELY,
    });
    expect(onChange).toHaveBeenCalledWith(
      // elements
      [],
      // appState
      expect.objectContaining({
        viewBackgroundColor: "red",
      }),
      // files
      {},
    );
    expect(onChange.mock?.lastCall?.[1].viewBackgroundColor).not.toBe(
      origBackgroundColor,
    );
  });

  it("should trigger onPointerDown/onPointerUp on canvas pointerDown/pointerUp", async () => {
    const onPointerDown = vi.fn();
    const onPointerUp = vi.fn();

    studyboardAPI.onPointerDown(onPointerDown);
    studyboardAPI.onPointerUp(onPointerUp);

    mouse.downAt(100);
    expect(onPointerDown).toHaveBeenCalledTimes(1);
    expect(onPointerUp).not.toHaveBeenCalled();
    mouse.up();
    expect(onPointerDown).toHaveBeenCalledTimes(1);
    expect(onPointerUp).toHaveBeenCalledTimes(1);
  });
});
