"use client";
// app/(components)/HeroScene.jsx
// Client half of the home hero. Renders the full-bleed canvas, the empty
// "stage" box the 3D illustration is fitted into, the step buttons and the
// pause button. three.js is loaded only after the page is idle, so it never
// delays the H1 (the largest paint) or the first HTML.
//
// The scene reports which beat it is on; that is written straight onto the
// section as data-beat (CSS shows the matching caption) and onto the step
// progress bars, so React does not re-render while the story plays.

import { useEffect, useRef, useState } from "react";

// Same module as HomeHero: canvas, stage and control styles live together
import styles from "@/styles/homeHero.module.scss";
import { PauseIcon, PlayIcon } from "../(svgs)/HeroIcons";

// Runs work once the browser is idle (Safari has no requestIdleCallback)
const whenIdle = (callback) => {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback, { timeout: 1200 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(callback, 300);
  return () => window.clearTimeout(id);
};

const HeroScene = ({ steps }) => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const fillRefs = useRef([]);
  const sceneRef = useRef(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    // TEMPORARY speed test: remove after diagnosing
    const params = new URLSearchParams(window.location.search);
    if (params.has("noscene")) return; // never loads three.js

    // Then, where the scene is created, force a single still frame with ?still
    // reducedMotion: reducedMotion || params.has("still")
    const canvas = canvasRef.current;
    const section = canvas?.closest("section");
    if (!canvas || !section) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let cancelled = false;
    let beat = 0;

    // Caption and step state, written to the DOM directly
    const onBeat = (index) => {
      beat = index;
      section.dataset.beat = String(index);
      fillRefs.current.forEach((fill, i) => {
        if (fill) fill.style.transform = `scaleX(${i < index ? 1 : 0})`;
      });
    };
    const onProgress = (index, progress) => {
      const fill = fillRefs.current[index];
      if (fill && index === beat) fill.style.transform = `scaleX(${progress})`;
    };

    const cancelIdle = whenIdle(async () => {
      const { createHeroScene } =
        await import("@/utils/heroScene/createHeroScene");
      if (cancelled) return;
      const scene = await createHeroScene({
        canvas,
        stage: stageRef.current,
        root: section,
        reducedMotion,
        onBeat,
        onProgress,
      });
      if (cancelled) {
        scene?.dispose();
        return;
      }
      if (!scene) return; // No WebGL: the CSS stage backdrop stays
      sceneRef.current = scene;
      section.dataset.ready = "true";
    });

    return () => {
      cancelled = true;
      cancelIdle();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // WCAG 2.2.2: anything moving for more than five seconds can be paused
  const togglePlay = () => {
    const next = !playing;
    setPlaying(next);
    sceneRef.current?.setPlaying(next);
  };

  return (
    <>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <div ref={stageRef} className={styles.stage} aria-hidden="true" />

      <div className={styles.controls}>
        <div className={styles.steps}>
          {steps.map((step, index) => (
            <button
              key={step}
              type="button"
              className={styles.step}
              onClick={() => sceneRef.current?.seek(index)}
            >
              <span className={styles.track}>
                <span
                  ref={(node) => {
                    fillRefs.current[index] = node;
                  }}
                  className={styles.fill}
                />
              </span>
              <span className={styles.stepLabel}>{step}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.toggle}
          onClick={togglePlay}
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
    </>
  );
};

export default HeroScene;
