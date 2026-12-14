"use client";
// app/services/microsoft-power-platform/ai-with-power-platform/(components)/AiPowerPlatformHeroScene.jsx
// Client half of the AI with Power Platform hero: the canvas, the empty
// .stage it measures, the question tabs and the pause button. The tabs follow
// the WAI-ARIA tabs pattern (arrow keys, Home and End) and control the panels
// the server half renders. three.js loads as a lazy chunk once the page is
// idle; the progress bars are written straight to the DOM so React only
// re-renders when the question changes.

import { useCallback, useEffect, useRef, useState } from "react";

// Tab labels and glyphs (plain module, no three.js)
import { PROMPTS } from "../(heroScene)/aiPowerPlatformTimeline";
// Same module as the server half, so class names match
import styles from "@/styles/aiPowerPlatformHero.module.scss";

// Waits for an idle moment (Safari has no requestIdleCallback)
const whenIdle = (fn) => {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(fn, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, 300);
  return () => window.clearTimeout(id);
};

// Small stroke glyphs for the tabs
const GLYPHS = {
  doc: "M6 2.5h8.5L19 7v14.5H6z M14.5 2.5V7H19 M9 12h7 M9 15.5h7",
  flow: "M5 6.5a2.5 2.5 0 1 0 0.01 0z M19 17.5a2.5 2.5 0 1 0 0.01 0z M7.5 6.5H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7.5",
  chart: "M4 20.5h16 M7 17V11 M12 17V6 M17 17v-4",
};
const TabGlyph = ({ name }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      d={GLYPHS[name]}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PauseIcon = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <rect x="3" y="2" width="3.5" height="12" rx="1" fill="currentColor" />
    <rect x="9.5" y="2" width="3.5" height="12" rx="1" fill="currentColor" />
  </svg>
);
const PlayIcon = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path d="M4 2.2v11.6a.8.8 0 0 0 1.2.7l9.3-5.8a.8.8 0 0 0 0-1.4L5.2 1.5A.8.8 0 0 0 4 2.2z" fill="currentColor" />
  </svg>
);

const AiPowerPlatformHeroScene = () => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const tabsRef = useRef(null);
  const sceneRef = useRef(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  // Shows a question's panel (CSS reads data-prompt on the section)
  const showPrompt = useCallback((i) => {
    canvasRef.current.closest("section").dataset.prompt = String(i);
    setActive(i);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const root = canvas.closest("section");
    const fills = [...tabsRef.current.querySelectorAll("[data-fill]")];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;

    const start = async () => {
      try {
        // Lazy chunk: three.js and the scene never delay the H1
        const { createAiPowerPlatformScene } = await import(
          "../(heroScene)/createAiPowerPlatformScene"
        );
        if (cancelled) return;
        const scene = await createAiPowerPlatformScene({
          canvas,
          stage,
          root,
          reducedMotion,
          onPrompt: showPrompt,
          onProgress: (i, fraction) =>
            fills.forEach((fill, k) => {
              fill.style.transform = `scaleX(${k === i ? fraction : 0})`;
            }),
        });
        if (cancelled) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        setPlaying(scene.isPlaying());
        root.dataset.ready = "true";
      } catch {
        // No WebGL: the CSS fallback stage stays and the tabs still switch panels
      }
    };

    const cancelIdle = whenIdle(start);
    return () => {
      cancelled = true;
      cancelIdle();
      sceneRef.current?.dispose();
      sceneRef.current = null;
      delete root.dataset.ready;
    };
  }, [showPrompt]);

  // Picking a question starts it from the beginning
  const choose = useCallback(
    (i) => {
      if (sceneRef.current) sceneRef.current.jumpTo(i);
      else showPrompt(i);
    },
    [showPrompt],
  );

  // Arrow keys, Home and End move between tabs and select them
  const onKeyDown = (e) => {
    const last = PROMPTS.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    choose(next);
    tabsRef.current.querySelectorAll("[role=tab]")[next].focus();
  };

  const toggle = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (scene.isPlaying()) scene.pause();
    else scene.play();
    setPlaying(scene.isPlaying());
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <div ref={stageRef} className={styles.stage} />

      <div className={styles.controls}>
        <p id="aipp-ask-label" className={styles.askLabel}>
          Ask the agent
        </p>
        <div
          ref={tabsRef}
          role="tablist"
          aria-labelledby="aipp-ask-label"
          className={styles.tabs}
          onKeyDown={onKeyDown}
        >
          {PROMPTS.map(({ tab, glyph }, i) => (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`aipp-tab-${i}`}
              aria-controls={`aipp-panel-${i}`}
              aria-selected={active === i}
              tabIndex={active === i ? 0 : -1}
              className={styles.tab}
              onClick={() => choose(i)}
            >
              <span className={styles.tabText}>
                <TabGlyph name={glyph} />
                {tab}
              </span>
              <span className={styles.track} aria-hidden="true">
                <span className={styles.fill} data-fill />
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.pause}
          aria-label={playing ? "Pause animation" : "Play animation"}
          onClick={toggle}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
    </>
  );
};

export default AiPowerPlatformHeroScene;
