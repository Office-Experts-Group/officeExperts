"use client";
// app/services/microsoft-word/corporate-global-template-solution/(components)/GlobalTemplateHeroScene.jsx
// Client half of the Corporate Global Template hero: the canvas, the empty
// stage the canvas frames, the step buttons and the pause button. Rendered as
// a fragment so each is its own grid item in the hero's layout.
// three.js loads lazily after the page is idle, so it never delays the H1.
// beat and progress updates write straight to the DOM, so React never
// re-renders while the animation plays.

import { useEffect, useRef, useState } from "react";
// Same module as the server half, so class names match
import styles from "@/styles/globalTemplateHero.module.scss";
// Step labels only: a plain module with no three.js in it
import { BEATS } from "../(heroScene)/globalTemplateTimeline";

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

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reducedMotion);
    if (reducedMotion) setPlaying(false);

    let cancelled = false;
    let idleId = 0;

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

    const start = async () => {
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

    // Wait for idle (Safari has no requestIdleCallback)
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(start, { timeout: 2000 });
    } else {
      idleId = window.setTimeout(start, 300);
    }

    return () => {
      cancelled = true;
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
      window.clearTimeout(idleId);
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
