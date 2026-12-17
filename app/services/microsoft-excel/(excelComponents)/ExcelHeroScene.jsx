"use client";
// app/services/microsoft-excel/(excelComponents)/ExcelHeroScene.jsx
// Client half of the Excel hero on tablet and desktop: the full-bleed canvas,
// the empty .stage box the camera frames, the step buttons and the pause button.
// - Phones (under 767 px) never start the scene, so three.js is never
//   downloaded there; ExcelHeroMobile shows the CSS version instead. If the
//   window is widened past 767 px later, the scene starts then.
// - three.js loads after the page is idle (requestIdleCallback + dynamic
//   import), so it never delays the H1.
// - The scene writes data-beat and the progress bars straight to the DOM, so
//   React doesn't re-render while it plays.
// - Renders a fragment: canvas, stage and controls are grid children of the
//   hero section, which lets CSS reorder them on tablet.

import { useEffect, useRef, useState } from "react";

import styles from "@/styles/excelHero.module.scss";
// Step labels only; this module has no three.js import
import { BEATS } from "@/utils/excelScene/excelTimeline";

// Matches the tabletUp mixin in globals.scss
const TABLET_UP = "(min-width: 767px)";

const PauseIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
  </svg>
);

const ExcelHeroScene = () => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const sceneRef = useRef(null);
  const stepRefs = useRef([]);
  const barRefs = useRef([]);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const tabletUp = window.matchMedia(TABLET_UP);
    let stopScene = null;

    // Loads three.js after idle and builds the scene. Returns its cleanup.
    const startScene = () => {
      const canvas = canvasRef.current;
      const stage = stageRef.current;
      const root = stage.closest("section");
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let cancelled = false;

      // Highlight the current step and caption
      const onBeat = (i) => {
        root.dataset.beat = String(i);
        stepRefs.current.forEach((button, n) => {
          if (!button) return;
          if (n === i) button.setAttribute("aria-current", "step");
          else button.removeAttribute("aria-current");
        });
      };

      // Fill finished steps, grow the current one
      const onProgress = (i, p) => {
        barRefs.current.forEach((bar, n) => {
          if (!bar) return;
          const fill = n < i ? 1 : n === i ? p : 0;
          bar.style.transform = `scaleX(${fill.toFixed(3)})`;
        });
      };

      const load = async () => {
        // Dynamic import keeps three.js out of the first page load
        const { default: createExcelScene } = await import("@/utils/excelScene/createExcelScene");
        if (cancelled) return;
        try {
          sceneRef.current = createExcelScene({
            canvas,
            stage,
            root,
            reducedMotion,
            onBeat,
            onProgress,
            onPlayState: setPlaying,
          });
          root.dataset.ready = "true";
        } catch {
          // No WebGL: the CSS stage and the captions still tell the story
        }
      };

      const idle = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 300));
      const cancelIdle = window.cancelIdleCallback || window.clearTimeout;
      const idleId = idle(load, { timeout: 2000 });

      return () => {
        cancelled = true;
        cancelIdle(idleId);
        sceneRef.current?.dispose();
        sceneRef.current = null;
      };
    };

    // Start once (and only) when the viewport is tablet width or wider
    const startWhenWide = () => {
      if (stopScene || !tabletUp.matches) return;
      stopScene = startScene();
    };

    startWhenWide();
    tabletUp.addEventListener("change", startWhenWide);

    return () => {
      tabletUp.removeEventListener("change", startWhenWide);
      stopScene?.();
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <div ref={stageRef} className={styles.stage} aria-hidden="true" />

      <div className={styles.controls}>
        <div className={styles.steps} role="group" aria-label="Animation steps">
          {BEATS.map((beat, i) => (
            <button
              key={beat.label}
              ref={(el) => {
                stepRefs.current[i] = el;
              }}
              type="button"
              className={styles.step}
              aria-current={i === 0 ? "step" : undefined}
              onClick={() => sceneRef.current?.jumpTo(i)}
            >
              {beat.label}
              <span className={styles.track}>
                <span
                  ref={(el) => {
                    barRefs.current[i] = el;
                  }}
                  className={styles.bar}
                />
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.pause}
          aria-label={playing ? "Pause animation" : "Play animation"}
          onClick={() => sceneRef.current?.toggle()}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
    </>
  );
};

export default ExcelHeroScene;
