"use client";
// app/services/ai-agent-development/(components)/AiAgentDevelopmentHeroScene.jsx
// Client half of the AI agent development hero: the canvas, the stage the
// camera frames, the step buttons and the pause button. Rendered as a
// fragment so each piece is its own grid item in the hero's layout.
//
// three.js loads lazily after idle (a separate chunk), so it never delays the
// H1. Beat changes and progress are written straight to the DOM, so React
// never re-renders while the animation plays.

import { useEffect, useRef, useState } from "react";
// Same module as the server half, so class names match
import styles from "@/styles/aiAgentDevelopmentHero.module.scss";
// Step labels only: the timeline is a plain module with no three.js
import { BEATS } from "../(heroScene)/aiAgentDevelopmentTimeline";

// Writes the current beat to the section (captions) and the step buttons
const showBeat = (root, steps, beat) => {
  if (!root) return;
  root.dataset.beat = String(beat);
  steps?.querySelectorAll("button").forEach((b, i) => {
    if (i === beat) b.setAttribute("aria-current", "step");
    else b.removeAttribute("aria-current");
  });
};

const AiAgentDevelopmentHeroScene = ({ children }) => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const stepsRef = useRef(null);
  const sceneRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const root = canvas.closest("section");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setReduced(true);
      setPlaying(false);
    }

    let cancelled = false;
    let idleId = 0;
    let timeoutId = 0;

    const onBeat = (beat) => showBeat(root, stepsRef.current, beat);
    // Only the current step's track fills
    const onProgress = (beat, fraction) => {
      stepsRef.current?.querySelectorAll(`.${styles.fill}`).forEach((el, i) => {
        el.style.transform = `scaleX(${i === beat ? fraction : 0})`;
      });
    };

    const start = async () => {
      try {
        const { createAiAgentDevelopmentScene } = await import("../(heroScene)/createAiAgentDevelopmentScene");
        if (cancelled) return;
        const scene = await createAiAgentDevelopmentScene({ canvas, stage, root, reducedMotion, onBeat, onProgress });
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

  // Step buttons seek the scene, or just switch captions without WebGL
  const goTo = (i) => {
    if (sceneRef.current) sceneRef.current.jumpTo(i);
    else showBeat(canvasRef.current?.closest("section"), stepsRef.current, i);
  };

  const togglePlay = () => {
    const scene = sceneRef.current;
    if (playing) scene?.pause();
    else scene?.play();
    setPlaying(!playing);
  };

  return (
    <>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <div ref={stageRef} className={styles.stage} />

      {children && <div className={styles.demo}>{children}</div>}

      <ol ref={stepsRef} className={styles.steps} aria-label="Animation steps">
        {BEATS.map((beat, i) => (
          <li key={beat.label}>
            <button
              type="button"
              className={styles.step}
              aria-current={i === 0 ? "step" : undefined}
              onClick={() => goTo(i)}
            >
              <span className={styles.stepLabel}>{beat.label}</span>
              <span className={styles.track} aria-hidden="true">
                <span className={styles.fill} />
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
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            {playing ? (
              <path d="M5 3v10M11 3v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M5 3l8 5-8 5z" fill="currentColor" />
            )}
          </svg>
        </button>
      )}
    </>
  );
};

export default AiAgentDevelopmentHeroScene;
