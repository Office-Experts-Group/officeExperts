"use client";
// app/services/business-process-automation/(components)/BPAHeroScene.jsx
// Client half of the BPA hero: the canvas, the stage the camera frames, the
// step buttons and the pause button. three.js loads as a lazy chunk once the
// page is idle, and beat changes write straight to the DOM so React never
// re-renders while the animation plays.

import React, { useEffect, useRef, useState } from "react";
// Same module as the server half, so class names match
import styles from "@/styles/bpaHero.module.scss";
// Beat labels and timing only (a plain module, no three.js)
import { BEATS } from "../(heroScene)/bpaTimeline";

// Pause and play icons for the 44 px control
const PauseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <rect x="3.5" y="2.5" width="3" height="11" rx="1" fill="currentColor" />
    <rect x="9.5" y="2.5" width="3" height="11" rx="1" fill="currentColor" />
  </svg>
);
const PlayIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M4.5 2.8v10.4L13 8z" fill="currentColor" />
  </svg>
);

const BPAHeroScene = ({ children }) => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const stepsRef = useRef(null);
  const sceneRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Section element that holds data-beat and data-ready
  const getRoot = () => canvasRef.current?.closest("section");

  // Show a beat's caption and mark its step button as current
  const showBeat = (beat) => {
    const root = getRoot();
    if (root) root.dataset.beat = String(beat);
    stepsRef.current?.querySelectorAll("button").forEach((btn, i) => {
      if (i === beat) btn.setAttribute("aria-current", "step");
      else btn.removeAttribute("aria-current");
    });
  };

  // Fill the progress tracks: done beats full, the current one partly
  const showProgress = (beat, fraction) => {
    stepsRef.current?.querySelectorAll("[data-fill]").forEach((el, i) => {
      const f = i < beat ? 1 : i === beat ? fraction : 0;
      el.style.transform = `scaleX(${f})`;
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const root = getRoot();
    if (!canvas || !stage || !root) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(reduced);
    if (reduced) setPlaying(false);
    showBeat(0);

    let cancelled = false;
    let idleId;
    let timeoutId;

    // Load three.js and build the scene; any failure leaves the CSS stage
    const start = async () => {
      try {
        const { createBPAScene } = await import("../(heroScene)/createBPAScene");
        if (cancelled) return;
        const scene = await createBPAScene({
          canvas,
          stage,
          root,
          reducedMotion: reduced,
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
        // WebGL unavailable: the fallback stage and step buttons still work
      }
    };

    // Wait for idle so the scene never competes with the first paint
    if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(start, { timeout: 2000 });
    else timeoutId = window.setTimeout(start, 300); // Safari

    return () => {
      cancelled = true;
      if (idleId) window.cancelIdleCallback(idleId);
      window.clearTimeout(timeoutId);
      sceneRef.current?.dispose();
      sceneRef.current = null;
      delete root.dataset.ready;
    };
  }, []);

  // Step buttons seek the scene, or just switch captions without WebGL
  const goTo = (i) => {
    if (sceneRef.current) sceneRef.current.jumpTo(i);
    else {
      showBeat(i);
      showProgress(i, 1);
    }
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
      <div ref={stageRef} className={styles.stage} aria-hidden="true" />
      {children && <div className={styles.demo}>{children}</div>}

      <ol ref={stepsRef} className={styles.steps} aria-label="Animation steps">
        {BEATS.map((beat, i) => (
          <li key={beat.label}>
            <button type="button" className={styles.step} onClick={() => goTo(i)}>
              {beat.label}
              <span className={styles.track}>
                <span className={styles.fill} data-fill="" />
              </span>
            </button>
          </li>
        ))}
      </ol>

      <button
        type="button"
        className={styles.pause}
        onClick={togglePlay}
        aria-label={playing ? "Pause animation" : "Play animation"}
        hidden={reducedMotion}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
    </>
  );
};

export default BPAHeroScene;
