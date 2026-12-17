"use client";
// /app/services/microsoft-access/(components)/AccessHeroScene.jsx
// Client half of the Access hero: the full-bleed <canvas>, the empty .stage
// box the camera frames, the step buttons and the pause button.
//
// Tablet and desktop only: on phones (under 767 px) nothing is imported, so
// three.js is never downloaded and AccessHeroMobile plays instead. From
// 767 px, three.js is lazy-loaded after the page is idle (requestIdleCallback
// plus a dynamic import), so it never delays the H1. While it plays, the scene writes
// data-beat and the progress bars straight to the DOM, so React does not
// re-render every frame. Renders as a fragment: every piece is its own grid
// item in the hero's layout.

import { useEffect, useRef, useState } from "react";
// Same module as the server half, so class names match
import styles from "@/styles/accessHero.module.scss";

const AccessHeroScene = ({ steps }) => {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const stepRefs = useRef([]);
  const barRefs = useRef([]);
  const sceneRef = useRef(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas.closest("[data-access-hero]");
    // Matches the tabletUp mixin; below it the CSS phone animation is shown
    const tabletUp = window.matchMedia("(min-width: 767px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) setPlaying(false);

    let cancelled = false;
    let observer = null;
    let handle = null;

    // Active step: caption crossfade (via data-beat) and button state
    const onStep = (step) => {
      root.dataset.beat = String(step);
      stepRefs.current.forEach((button, i) => {
        if (!button) return;
        if (i === step) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
      barRefs.current.forEach((bar, i) => {
        if (bar && i !== step) bar.style.transform = `scaleX(${i < step ? 1 : 0})`;
      });
    };

    const onProgress = (step, progress) => {
      const bar = barRefs.current[step];
      if (bar) bar.style.transform = `scaleX(${progress})`;
    };

    const start = async () => {
      try {
        const { createAccessScene } = await import("@/utils/accessScene/createAccessScene");
        if (cancelled) return;
        const scene = await createAccessScene({
          canvas,
          root,
          stage: stageRef.current,
          onStep,
          onProgress,
          reducedMotion,
        });
        if (cancelled) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        root.dataset.ready = "true";

        // Pause the loop while the hero is off screen
        observer = new IntersectionObserver(([entry]) => scene.setOnScreen(entry.isIntersecting));
        observer.observe(root);
      } catch {
        // No WebGL: the CSS fallback stage stays in place
      }
    };

    const idle = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 200));
    const cancelIdle = window.cancelIdleCallback || window.clearTimeout;
    // Queue the scene once the viewport is tablet width or wider: now, or later
    // if a phone-sized window is widened past the breakpoint
    const queueScene = () => {
      if (handle !== null || !tabletUp.matches) return;
      tabletUp.removeEventListener("change", queueScene);
      handle = idle(start, { timeout: 2000 });
    };
    queueScene();
    if (handle === null) tabletUp.addEventListener("change", queueScene);

    return () => {
      cancelled = true;
      tabletUp.removeEventListener("change", queueScene);
      if (handle !== null) cancelIdle(handle);
      observer?.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const togglePlaying = () => {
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

      <div className={styles.controls}>
        <div className={styles.steps}>
          {steps.map((label, i) => (
            <button
              key={label}
              ref={(el) => {
                stepRefs.current[i] = el;
              }}
              type="button"
              className={styles.step}
              aria-label={`Show step ${i + 1} of ${steps.length}: ${label}`}
              aria-current={i === 0 ? "step" : undefined}
              onClick={() => sceneRef.current?.seek(i)}
            >
              {label}
              <span className={styles.track}>
                <span
                  ref={(el) => {
                    barRefs.current[i] = el;
                  }}
                  className={styles.bar}
                />
              </span>
            </button>
          ))}
        </div>

        {/* WCAG 2.2.2: moving content can be paused */}
        <button
          type="button"
          className={styles.pause}
          aria-pressed={!playing}
          aria-label={playing ? "Pause animation" : "Play animation"}
          onClick={togglePlaying}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            {playing ? (
              <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" />
            ) : (
              <path d="M5 2.8v10.4L13.2 8z" />
            )}
          </svg>
        </button>
      </div>
    </>
  );
};

export default AccessHeroScene;
