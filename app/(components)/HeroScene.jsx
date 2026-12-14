// app/(components)/HeroScene.jsx
"use client";
// Client half of the home hero. Renders the full-bleed canvas, the empty
// "stage" box the 3D illustration is fitted into, the step buttons and the
// pause button.
//
// When three.js loads:
//  - larger screens: once the browser is idle
//  - phones: only after the visitor first touches, scrolls or presses a key,
//    so building the scene and running its loop don't block the page load
//
// The scene reports which beat it is on; that is written straight onto the
// section as data-beat (CSS shows the matching caption) and onto the step
// progress bars, so React does not re-render while the story plays.

// React hooks: refs for DOM nodes and the scene, state for the pause button
import { useEffect, useRef, useState } from "react";

// Same module as HomeHero: canvas, stage and control styles live together
import styles from "@/styles/homeHero.module.scss";
// Icons for the pause and play button
import { PauseIcon, PlayIcon } from "../(svgs)/HeroIcons";

// Screens that wait for the visitor before loading the 3D scene
const PHONE_QUERY = "(max-width: 767px)";

// The first of these shows someone is using the page
const INTERACTION_EVENTS = [
  "pointerdown",
  "touchstart",
  "scroll",
  "wheel",
  "keydown",
];

// Runs work once the browser is idle (Safari has no requestIdleCallback)
const whenIdle = (callback) => {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback, { timeout: 1200 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(callback, 300);
  return () => window.clearTimeout(id);
};

// Calls back once, on the first interaction. Returns a function that stops listening.
const onFirstInteraction = (callback) => {
  const stop = () => {
    INTERACTION_EVENTS.forEach((name) =>
      window.removeEventListener(name, handle),
    );
  };
  const handle = () => {
    stop();
    callback();
  };
  INTERACTION_EVENTS.forEach((name) =>
    window.addEventListener(name, handle, { passive: true }),
  );
  return stop;
};

const HeroScene = ({ steps }) => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const fillRefs = useRef([]);
  const sceneRef = useRef(null);
  // Mirrors `playing` so a scene that finishes loading late can read it
  const playingRef = useRef(true);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest("section");
    if (!canvas || !section) return;

    // TEMPORARY speed tests: remove after diagnosing
    //  ?noscene  never loads three.js
    //  ?still    loads straight away and draws a still frame (no loop)
    //  ?eager    loads straight away and animates (the old behaviour)
    const params = new URLSearchParams(window.location.search);
    if (params.has("noscene")) return;
    const still = params.has("still");
    const eager = still || params.has("eager");

    const reducedMotion =
      still || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let beat = 0;
    let cancelIdle = () => {};
    let stopListening = () => {};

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

    // Downloads three.js and the scene, then builds it
    const loadScene = async () => {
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
      // The visitor may have pressed pause while it was loading
      if (!playingRef.current) scene.setPlaying(false);
      section.dataset.ready = "true";
    };

    const schedule = () => {
      cancelIdle = whenIdle(loadScene);
    };

    if (!eager && window.matchMedia(PHONE_QUERY).matches) {
      stopListening = onFirstInteraction(schedule);
    } else {
      schedule();
    }

    return () => {
      cancelled = true;
      stopListening();
      cancelIdle();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // WCAG 2.2.2: anything moving for more than five seconds can be paused
  const togglePlay = () => {
    const next = !playing;
    playingRef.current = next;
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
