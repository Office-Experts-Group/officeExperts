"use client";
// app/services/microsoft-word/corporate-global-template-solution/(components)/GlobalTemplateHeroScene.jsx
// Client half of the Corporate Global Template hero (tablet and desktop): the
// canvas, the empty stage the canvas frames, the step buttons and the pause
// button. Rendered as a fragment so each is its own grid item in the hero's layout.
// three.js loads lazily after the page is idle, so it never delays the H1, and
// never at all on phones, which get the CSS-only GlobalTemplateHeroMobile.
// beat and progress updates write straight to the DOM, so React never
// re-renders while the animation plays.

import { useEffect, useRef, useState } from "react";
// Same module as the server half, so class names match
import styles from "@/styles/globalTemplateHero.module.scss";
// Step labels only: a plain module with no three.js in it
import { BEATS } from "../(heroScene)/globalTemplateTimeline";

// Matches the tabletUp mixin: below this the phone animation runs instead
const WIDE_QUERY = "(min-width: 767px)";

const GlobalTemplateHeroScene = ({ children }) => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const stepsRef = useRef(null);
  const sceneRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const root = canvas?.closest("section");
    if (!canvas || !stage || !root) return undefined;

    const wide = window.matchMedia(WIDE_QUERY);
    const idle = "requestIdleCallback" in window;
    let cancelled = false;
    let started = false;
    let idleId = null;

    // Marks the current step and shows its caption
    const onBeat = (beat) => {
      root.dataset.beat = String(beat);
      stepsRef.current?.querySelectorAll("button").forEach((btn, i) => {
        if (i === beat) btn.setAttribute("aria-current", "step");
        else btn.removeAttribute("aria-current");
      });
    };
    // Fills the current step's track, empties the others
    const onProgress = (beat, fraction) => {
      stepsRef.current?.querySelectorAll("[data-fill]").forEach((fill, i) => {
        const v = i < beat ? 1 : i === beat ? fraction : 0;
        fill.style.transform = `scaleX(${v})`;
      });
    };

    // Builds the scene (three.js arrives as its own lazy chunk here)
    const build = async (reducedMotion) => {
      try {
        const { createGlobalTemplateScene } = await import(
          "../(heroScene)/createGlobalTemplateScene"
        );
        if (cancelled) return;
        const scene = await createGlobalTemplateScene({
          canvas,
          stage,
          root,
          reducedMotion,
          onBeat,
          onProgress,
        });
        if (cancelled) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        root.dataset.ready = "true";
      } catch {
        // No WebGL: the CSS fallback stage stays and the steps still switch captions
      }
    };

    // Starts once, and only on tablet and desktop widths
    const begin = () => {
      if (started || !wide.matches) return;
      started = true;
      wide.removeEventListener("change", begin);
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setReduced(reducedMotion);
      if (reducedMotion) setPlaying(false);
      // Wait for idle (Safari has no requestIdleCallback)
      idleId = idle
        ? window.requestIdleCallback(() => build(reducedMotion), { timeout: 2000 })
        : window.setTimeout(() => build(reducedMotion), 300);
    };

    // Phones never fetch three.js; if the window is widened later, start then
    begin();
    if (!started) wide.addEventListener("change", begin);

    return () => {
      cancelled = true;
      wide.removeEventListener("change", begin);
      if (idleId !== null) {
        if (idle) window.cancelIdleCallback(idleId);
        else window.clearTimeout(idleId);
      }
      sceneRef.current?.dispose();
      sceneRef.current = null;
      delete root.dataset.ready;
    };
  }, []);

  // Step button: seek the scene, or just switch the caption without WebGL
  const jumpTo = (i) => {
    if (sceneRef.current) sceneRef.current.jumpTo(i);
    else canvasRef.current?.closest("section")?.setAttribute("data-beat", String(i));
  };

  const togglePlay = () => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (scene.isPlaying()) scene.pause();
    else scene.play();
    setPlaying(scene.isPlaying());
  };

  return (
    <>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <div ref={stageRef} className={styles.stage} />

      {children ? <div className={styles.demoRow}>{children}</div> : null}

      <ol ref={stepsRef} className={styles.steps}>
        {BEATS.map((beat, i) => (
          <li key={beat.label}>
            <button
              type="button"
              className={styles.step}
              onClick={() => jumpTo(i)}
              aria-current={i === 0 ? "step" : undefined}
            >
              <span className={styles.stepLabel}>{beat.label}</span>
              <span className={styles.track}>
                <span className={styles.fill} data-fill="" />
              </span>
            </button>
          </li>
        ))}
      </ol>

      {/* Nothing autoplays with reduced motion, so no pause button then */}
      {!reduced && (
        <button
          type="button"
          className={styles.pause}
          onClick={togglePlay}
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          {playing ? (
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
            </svg>
          )}
        </button>
      )}
    </>
  );
};

export default GlobalTemplateHeroScene;
