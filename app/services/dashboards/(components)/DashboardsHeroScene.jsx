"use client";
// app/services/dashboards/(components)/DashboardsHeroScene.jsx
// Client half of the dashboards hero (tablet and desktop): the canvas, the
// stage, the step buttons and the pause button. three.js loads only after the
// page is idle, and never on phones (under 767 px they get the CSS-only
// DashboardsHeroMobile instead). The server-rendered copy in
// DashboardsHero.jsx carries all the meaning.

import { useEffect, useRef, useState } from "react";
// Same module as the server half, so class names match
import styles from "@/styles/dashboardsHero.module.scss";
// Beat labels and times only (plain module, no three.js)
import { BEATS, COLUMNS, SOURCES } from "../(heroScene)/dashboardsTimeline";

// Matches the tabletUp mixin: below this the 3D scene is never downloaded
const WIDE_QUERY = "(min-width: 767px)";

// Wait for an idle moment (Safari has no requestIdleCallback)
const whenIdle = (fn) => {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(fn, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 300);
  return () => clearTimeout(id);
};

// Headline figures, before and after the data refreshes
const KPIS = [
  { name: "Revenue", built: "$1.24M", fresh: "$1.31M" },
  { name: "Gross margin", built: "38.6%", fresh: "37.1%" },
  { name: "Open orders", built: "412", fresh: "436" },
];

// The words on the stage. Decorative (the captions carry the meaning), and
// positioned and faded by createDashboardsScene.js
const StageLabels = () => (
  <>
    <div className={styles.kpis}>
      {KPIS.map((kpi) => (
        <div key={kpi.name} className={styles.kpi} data-kpi="">
          <span className={styles.kpiName}>{kpi.name}</span>
          <span className={styles.kpiBuilt}>{kpi.built}</span>
          <span className={styles.kpiFresh}>{kpi.fresh}</span>
        </div>
      ))}
    </div>

    {/* The box the camera frames */}
    <div className={styles.view} data-view="" />

    <div className={styles.messages}>
      <p data-label="intro">Four systems, four versions of the truth</p>
      <p data-label="question" className={styles.question}>
        Why did margin drop in Queensland?
      </p>
      <p data-label="answer" className={styles.answer}>
        Freight costs rose 14% on northern orders
      </p>
      <ul data-label="platforms" className={styles.platforms}>
        <li>Power BI</li>
        <li>Excel</li>
        <li>Custom web app</li>
      </ul>
    </div>

    {SOURCES.map((source, i) => (
      <span key={source.name} className={styles.pin} data-label={`source-${i}`}>
        {source.name}
      </span>
    ))}
    {COLUMNS.map((column, i) => (
      <span key={column.name} className={styles.pin} data-label={`column-${i}`}>
        {column.name}
      </span>
    ))}
    <span className={styles.pin} data-label="ring">Sales mix</span>
    <span className={styles.pin} data-label="trend">Revenue trend</span>
    <span className={`${styles.pin} ${styles.alert}`} data-label="alert">
      QLD margin down 6.2 pts. Alert sent in Teams
    </span>
  </>
);

const DashboardsHeroScene = () => {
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
    const wide = window.matchMedia(WIDE_QUERY);
    let cancelled = false;
    let started = false;
    let cancelIdle = () => {};

    // Writes straight to the DOM, so React never re-renders mid-animation
    const onBeat = (beat) => {
      root.dataset.beat = String(beat);
      stepsRef.current?.querySelectorAll("button").forEach((b, i) => {
        if (i === beat) b.setAttribute("aria-current", "step");
        else b.removeAttribute("aria-current");
      });
    };
    const onProgress = (beat, fraction) => {
      stepsRef.current?.querySelectorAll("[data-fill]").forEach((fill, i) => {
        fill.style.transform = `scaleX(${i < beat ? 1 : i === beat ? fraction : 0})`;
      });
    };

    // Lazy chunk: three.js and the scene code, fetched once the page is idle
    const loadScene = async (reducedMotion) => {
      try {
        const { createDashboardsScene } = await import("../(heroScene)/createDashboardsScene");
        if (cancelled) return;
        const scene = await createDashboardsScene({ canvas, stage, root, reducedMotion, onBeat, onProgress });
        if (cancelled) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        root.dataset.ready = "true";
        // Exposed for visual checks (seek to a beat's still frame)
        if (process.env.NODE_ENV !== "production") window.__dashboardsHero = scene;
      } catch {
        // No WebGL: the CSS fallback stage stays and the steps still work
      }
    };

    // Starts the 3D scene once the viewport is tablet width or wider. On
    // phones it waits, so a window widened past 767 px still gets the scene.
    const start = () => {
      if (started || !wide.matches) return;
      started = true;
      wide.removeEventListener("change", start);
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setReduced(reducedMotion);
      cancelIdle = whenIdle(() => loadScene(reducedMotion));
    };

    start();
    if (!started) wide.addEventListener("change", start);

    return () => {
      cancelled = true;
      wide.removeEventListener("change", start);
      cancelIdle();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Step button: jump the scene, or just switch captions without WebGL
  const goTo = (i) => {
    const root = canvasRef.current.closest("section");
    if (sceneRef.current) sceneRef.current.jumpTo(i);
    else root.dataset.beat = String(i);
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
      <div ref={stageRef} className={styles.stage} aria-hidden="true">
        <StageLabels />
      </div>

      <ol ref={stepsRef} className={styles.steps}>
        {BEATS.map((beat, i) => (
          <li key={beat.label}>
            <button
              type="button"
              className={styles.step}
              onClick={() => goTo(i)}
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
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M8 5l11 7-11 7z" fill="currentColor" />
            </svg>
          )}
        </button>
      )}
    </>
  );
};

export default DashboardsHeroScene;
