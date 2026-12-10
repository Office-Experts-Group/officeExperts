"use client";
// app/services/microsoft-word/document-rebranding-services/(components)/DocumentRebrandingHeroScene.jsx
// Client half of the Document Rebranding hero: the canvas, the empty stage the
// scene measures, the step buttons and the pause button. Rendered as a fragment
// so each piece is its own grid item in the hero's layout.
// three.js is imported only after the page is idle, so it never delays the H1.
// Beat changes and progress are written straight to the DOM, so React never
// re-renders while the animation plays.

import { useEffect, useRef, useState } from "react";
// Same module as the server half, so class names match
import styles from "@/styles/documentRebrandingHero.module.scss";
// Step labels and timing (plain module, no three.js)
import { BEATS } from "../(heroScene)/documentRebrandingTimeline";
// Play and pause icons
import { PauseIcon, PlayIcon } from "../(svgs)/DocumentRebrandingHeroSvgs";

const DocumentRebrandingHeroScene = ({ children }) => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const stepsRef = useRef(null);
  const rootRef = useRef(null);
  const sceneRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);

  // Marks the current step and shows its caption (via data-beat on the section)
  const showBeat = (beat) => {
    const root = rootRef.current;
    if (root) root.dataset.beat = String(beat);
    stepsRef.current?.querySelectorAll("button").forEach((button, i) => {
      if (i === beat) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
  };

  // Fills each step's progress track: done, current fraction, or empty
  const showProgress = (beat, fraction) => {
    stepsRef.current?.querySelectorAll("[data-fill]").forEach((fill, i) => {
      const f = i < beat ? 1 : i === beat ? fraction : 0;
      fill.style.transform = `scaleX(${f})`;
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas.closest("section");
    rootRef.current = root;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reducedMotion);
    if (reducedMotion) setPlaying(false);
    showBeat(0);

    let cancelled = false;
    const start = async () => {
      try {
        const { createDocumentRebrandingScene } = await import(
          "../(heroScene)/createDocumentRebrandingScene"
        );
        if (cancelled) return;
        const scene = await createDocumentRebrandingScene({
          canvas,
          stage: stageRef.current,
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
        // No WebGL: the CSS fallback stage stays and the steps still switch captions
      }
    };

    // Wait for idle (Safari has no requestIdleCallback)
    const idle = "requestIdleCallback" in window;
    const handle = idle
      ? window.requestIdleCallback(start, { timeout: 2000 })
      : window.setTimeout(start, 300);

    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      sceneRef.current?.dispose();
      sceneRef.current = null;
      delete root.dataset.ready;
    };
  }, []);

  const jumpTo = (beat) => {
    if (sceneRef.current) sceneRef.current.jumpTo(beat);
    else showBeat(beat);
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
        {BEATS.map(({ label }, i) => (
          <li key={label}>
            <button type="button" className={styles.step} onClick={() => jumpTo(i)}>
              <span>{label}</span>
              <span className={styles.track}>
                <span className={styles.fill} data-fill />
              </span>
            </button>
          </li>
        ))}
      </ol>

      {/* Nothing autoplays with reduced motion, so there is nothing to pause */}
      {!reduced && (
        <button
          type="button"
          className={styles.pause}
          onClick={togglePlay}
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      )}
    </>
  );
};

export default DocumentRebrandingHeroScene;
