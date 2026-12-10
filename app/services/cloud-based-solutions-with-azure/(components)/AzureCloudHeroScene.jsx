"use client";
// app/services/cloud-based-solutions-with-azure/(components)/AzureCloudHeroScene.jsx
// Client half of the Azure cloud hero: the canvas, the stage the 3D is framed
// in, the step buttons and the pause button. three.js loads only after the page
// is idle, so it never delays the H1. If WebGL is unavailable the CSS fallback
// stage stays and the step buttons still switch captions.

import { useEffect, useRef, useState } from "react";
// Same module as the server half, so class names match
import styles from "@/styles/azureCloudHero.module.scss";
// Beat labels and timings only (a plain module with no three.js)
import { BEATS } from "../(heroScene)/azureCloudTimeline";

const AzureCloudHeroScene = ({ children }) => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const stepsRef = useRef(null);
  const sceneRef = useRef(null);
  const [playing, setPlaying] = useState(true);

  // Marks the current beat on the section (captions) and the step buttons.
  // Writes straight to the DOM so React never re-renders while it plays.
  const showBeat = (beat) => {
    const root = canvasRef.current?.parentElement;
    if (!root) return;
    root.dataset.beat = String(beat);
    stepsRef.current?.querySelectorAll("button").forEach((b, i) => {
      if (i === beat) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas.parentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let idleId = 0;
    let timeoutId = 0;

    // Progress fills under each step button
    const onProgress = (beat, fraction) => {
      stepsRef.current?.querySelectorAll(`.${styles.fill}`).forEach((fill, i) => {
        fill.style.transform = `scaleX(${i < beat ? 1 : i === beat ? fraction : 0})`;
      });
    };

    const start = async () => {
      try {
        // Lazy chunk: three.js and the scene files
        const { createAzureCloudScene } = await import("../(heroScene)/createAzureCloudScene");
        if (cancelled) return;
        const scene = await createAzureCloudScene({
          canvas,
          stage: stageRef.current,
          root,
          reducedMotion,
          onBeat: showBeat,
          onProgress,
        });
        if (cancelled) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        root.dataset.ready = "true";
      } catch {
        // WebGL unavailable: the CSS fallback stage stays
      }
    };

    // Wait for idle (Safari has no requestIdleCallback)
    if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(start, { timeout: 2000 });
    else timeoutId = window.setTimeout(start, 300);

    return () => {
      cancelled = true;
      if (idleId) window.cancelIdleCallback(idleId);
      window.clearTimeout(timeoutId);
      sceneRef.current?.dispose();
      sceneRef.current = null;
      delete root.dataset.ready;
    };
  }, []);

  const jump = (i) => {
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
      <div ref={stageRef} className={styles.stage}>
        {children}
      </div>

      <ol ref={stepsRef} className={styles.steps}>
        {BEATS.map((beat, i) => (
          <li key={beat.label}>
            <button
              type="button"
              className={styles.step}
              onClick={() => jump(i)}
              aria-current={i === 0 ? "step" : undefined}
            >
              <span className={styles.track}>
                <span className={styles.fill} />
              </span>
              {beat.label}
            </button>
          </li>
        ))}
      </ol>

      <button
        type="button"
        className={styles.pause}
        onClick={togglePlay}
        aria-label={playing ? "Pause animation" : "Play animation"}
      >
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <rect x="3" y="2" width="3" height="10" rx="1" fill="currentColor" />
            <rect x="8" y="2" width="3" height="10" rx="1" fill="currentColor" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M4 2.5v9l7.5-4.5z" fill="currentColor" />
          </svg>
        )}
      </button>
    </>
  );
};

export default AzureCloudHeroScene;
