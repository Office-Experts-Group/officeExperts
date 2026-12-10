"use client";
// app/services/app-and-custom-development/(components)/CustomDevHeroScene.jsx
// Client half of the custom development hero: the canvas, the empty stage the
// camera frames, the step buttons and the pause button. three.js loads as a
// lazy chunk after the browser is idle, so it never delays the H1.

import { useEffect, useRef, useState } from "react";
// Same module as the server half, so class names match
import styles from "@/styles/customDevHero.module.scss";
// Beat labels and times only (plain module, no three.js)
import { BEATS } from "../(heroScene)/customDevTimeline";

const CustomDevHeroScene = ({ children }) => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const stepsRef = useRef(null);
  const sceneRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);

  // Captions and step buttons follow the beat. Written straight to the DOM so
  // React never re-renders while the animation plays.
  const showBeat = (beat) => {
    const root = canvasRef.current?.closest("section");
    if (!root) return;
    root.dataset.beat = String(beat);
    stepsRef.current?.querySelectorAll("button").forEach((button, i) => {
      if (i === beat) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
  };

  // Only the current beat's track fills
  const showProgress = (beat, fraction) => {
    stepsRef.current?.querySelectorAll("[data-fill]").forEach((fill, i) => {
      fill.style.transform = `scaleX(${i === beat ? fraction : 0})`;
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const root = canvas.closest("section");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reducedMotion);
    setPlaying(!reducedMotion);

    let cancelled = false;
    let idleId = 0;
    let timer = 0;

    const start = async () => {
      try {
        // Lazy chunk: three.js and the scene files
        const { createCustomDevScene } = await import("../(heroScene)/createCustomDevScene");
        if (cancelled) return;
        const scene = await createCustomDevScene({
          canvas,
          stage,
          root,
          reducedMotion,
          onBeat: showBeat,
          onProgress: showProgress,
        });
        if (cancelled) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        root.dataset.ready = "true";
      } catch {
        // WebGL unavailable: the CSS fallback stage stays and the step
        // buttons still switch captions
      }
    };

    // Wait for idle (Safari has no requestIdleCallback)
    if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(start, { timeout: 2000 });
    else timer = window.setTimeout(start, 300);

    return () => {
      cancelled = true;
      if (idleId) window.cancelIdleCallback(idleId);
      clearTimeout(timer);
      sceneRef.current?.dispose();
      sceneRef.current = null;
      delete root.dataset.ready;
    };
  }, []);

  const jumpTo = (i) => {
    if (sceneRef.current) sceneRef.current.jumpTo(i);
    else showBeat(i);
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
      {children && <div className={styles.demo}>{children}</div>}

      <ol ref={stepsRef} className={styles.steps}>
        {BEATS.map((beat, i) => (
          <li key={beat.label}>
            <button
              type="button"
              className={styles.stepButton}
              aria-current={i === 0 ? "step" : undefined}
              onClick={() => jumpTo(i)}
            >
              <span className={styles.track}>
                <span className={styles.fill} data-fill="" />
              </span>
              {beat.label}
            </button>
          </li>
        ))}
      </ol>

      <button
        type="button"
        className={styles.pause}
        aria-label={playing ? "Pause animation" : "Play animation"}
        hidden={reduced}
        onClick={togglePlay}
      >
        {playing ? (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <rect x="3" y="2" width="3.5" height="12" rx="1" fill="currentColor" />
            <rect x="9.5" y="2" width="3.5" height="12" rx="1" fill="currentColor" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 2.5v11l9.5-5.5z" fill="currentColor" />
          </svg>
        )}
      </button>
    </>
  );
};

export default CustomDevHeroScene;
