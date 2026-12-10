"use client";
// app/services/microsoft-excel/excel-formulas-and-custom-formulas/(components)/ExcelFormulasHeroScene.jsx
// Client half of the Excel Formulas hero: the canvas, the stage the 3D is
// framed in, the step buttons and the pause button. three.js is imported
// only after the page is idle, so it never delays the H1. Beat changes are
// written straight to the DOM, so React never re-renders while it plays.

import { useEffect, useRef, useState } from "react";

// Same module as the server half, so class names match
import styles from "@/styles/excelFormulasHero.module.scss";
// Step labels and timings (plain module, no three.js)
import { BEATS } from "../(heroScene)/excelFormulasTimeline";

const PauseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M5 3v10M11 3v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const PlayIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M5 3l8 5-8 5z" fill="currentColor" />
  </svg>
);

const ExcelFormulasHeroScene = ({ children }) => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const stepsRef = useRef(null);
  const sceneRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);

  // Shows the caption for a beat and marks its step button as current
  const showBeat = (beat) => {
    const root = canvasRef.current?.parentElement;
    if (!root) return;
    root.dataset.beat = String(beat);
    stepsRef.current?.querySelectorAll("button").forEach((button, i) => {
      if (i === beat) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
  };

  // Fills the current step's progress track, empties the others
  const showProgress = (beat, fraction) => {
    stepsRef.current?.querySelectorAll(`.${styles.fill}`).forEach((fill, i) => {
      const k = i < beat ? 1 : i === beat ? fraction : 0;
      fill.style.transform = `scaleX(${k})`;
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const root = canvas.parentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reducedMotion);
    if (reducedMotion) setPlaying(false);

    let cancelled = false;
    let idleId = 0;

    const start = async () => {
      try {
        // Lazy chunk: three.js and the scene files load only now
        const { createExcelFormulasScene } = await import(
          "../(heroScene)/createExcelFormulasScene"
        );
        if (cancelled) return;
        const scene = await createExcelFormulasScene({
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
        // No WebGL: the CSS fallback stage stays and the steps still work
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
    };
    // showBeat and showProgress only touch refs, so they never go stale
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const jump = (i) => {
    if (sceneRef.current) sceneRef.current.jumpTo(i);
    else showBeat(i); // fallback: captions still switch
  };

  const toggle = () => {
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
              className={styles.step}
              aria-current={i === 0 ? "step" : undefined}
              onClick={() => jump(i)}
            >
              <span className={styles.stepLabel}>{beat.label}</span>
              <span className={styles.track}>
                <span className={styles.fill} />
              </span>
            </button>
          </li>
        ))}
      </ol>

      <button
        type="button"
        className={styles.pause}
        hidden={reduced}
        aria-label={playing ? "Pause animation" : "Play animation"}
        onClick={toggle}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
    </>
  );
};

export default ExcelFormulasHeroScene;
