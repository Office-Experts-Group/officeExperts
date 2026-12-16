"use client";
// app/services/microsoft-word/(components)/WordHeroScene.jsx
// Client half of the Word hero. Renders the full-bleed <canvas>, the empty
// .stage box the camera fits to, the step buttons and the pause button.
// The three.js scene is lazy-loaded after the page is idle (requestIdleCallback
// plus a dynamic import), so three.js never delays the H1. While it plays, the
// scene writes data-beat and the progress bars straight to the DOM, so React
// does not re-render every frame. Phones (under 767 px) never load three.js:
// they get the CSS-only WordHeroMobile, and the scene only starts if the
// window is later widened past the breakpoint.

import { useEffect, useRef, useState } from "react";

// Same SCSS module as the server component (WordHero.jsx)
import styles from "@/styles/wordHero.module.scss";

// Step labels and count come from the story timeline (no three.js in this import)
import { BEATS } from "@/utils/wordScene/wordTimeline";

const WordHeroScene = ({ children }) => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const stepRefs = useRef([]);
  const fillRefs = useRef([]);
  const sceneRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  // Marks the current step button and fills the progress bars:
  // earlier steps full, the current one by `fraction`, later ones empty
  const showProgress = (beat, fraction) => {
    fillRefs.current.forEach((fill, i) => {
      if (fill) fill.style.transform = `scaleX(${i < beat ? 1 : i === beat ? fraction : 0})`;
    });
  };
  const showBeat = (root, beat) => {
    root.dataset.beat = beat;
    stepRefs.current.forEach((step, i) => {
      if (!step) return;
      if (i === beat) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const root = canvas.closest("section");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reducedMotion);

    // Matches the tabletUp mixin; below it the phone animation shows instead
    const wide = window.matchMedia("(min-width: 767px)");

    let cancelled = false;
    let idle = null;
    const start = async () => {
      try {
        const { createWordScene } = await import("@/utils/wordScene/createWordScene");
        if (cancelled) return;
        const scene = await createWordScene({
          canvas,
          stage,
          root,
          reducedMotion,
          onBeat: (beat) => showBeat(root, beat),
          onProgress: showProgress,
        });
        if (cancelled) return scene.dispose();
        sceneRef.current = scene;
        root.dataset.ready = "true";
      } catch {
        // No WebGL: the CSS fallback stage stays and the step buttons still
        // switch captions
      }
    };

    // Wait until the browser is idle (Safari has no requestIdleCallback)
    const begin = () => {
      showBeat(root, 0);
      idle = window.requestIdleCallback
        ? window.requestIdleCallback(start, { timeout: 2000 })
        : window.setTimeout(start, 300);
    };

    // Phone widths stop here, so the three.js chunk is never requested.
    // If the window is widened past the breakpoint, start the scene then.
    const onWiden = (event) => {
      if (!event.matches) return;
      wide.removeEventListener("change", onWiden);
      begin();
    };
    if (wide.matches) begin();
    else wide.addEventListener("change", onWiden);

    return () => {
      cancelled = true;
      wide.removeEventListener("change", onWiden);
      if (idle !== null) {
        if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
        else window.clearTimeout(idle);
      }
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const jumpTo = (beat) => {
    if (sceneRef.current) sceneRef.current.jumpToBeat(beat);
    else showBeat(canvasRef.current.closest("section"), beat);
  };

  const togglePause = () => {
    if (paused) sceneRef.current?.play();
    else sceneRef.current?.pause();
    setPaused(!paused);
  };

  return (
    <>
      {/* Decorative: the captions carry the meaning */}
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

      <div ref={stageRef} className={styles.stage} />

      {/* "Watch a demo" sits under the stage so it never covers the art */}
      {children && <div className={styles.demo}>{children}</div>}

      <div className={styles.controls}>
        <ol className={styles.steps}>
          {BEATS.map((beat, i) => (
            <li key={beat.label}>
              <button
                type="button"
                ref={(el) => (stepRefs.current[i] = el)}
                className={styles.step}
                onClick={() => jumpTo(i)}
              >
                <span className={styles.stepLabel}>{beat.label}</span>
                <span className={styles.bar}>
                  <span ref={(el) => (fillRefs.current[i] = el)} className={styles.fill} />
                </span>
              </button>
            </li>
          ))}
        </ol>

        {/* Pause covers WCAG 2.2.2; hidden when reduced motion means no autoplay */}
        {!reduced && (
          <button
            type="button"
            className={styles.pause}
            onClick={togglePause}
            aria-label={paused ? "Play animation" : "Pause animation"}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              {paused ? (
                <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
              ) : (
                <path d="M7.5 5h3v14h-3zM13.5 5h3v14h-3z" fill="currentColor" />
              )}
            </svg>
          </button>
        )}
      </div>
    </>
  );
};

export default WordHeroScene;
