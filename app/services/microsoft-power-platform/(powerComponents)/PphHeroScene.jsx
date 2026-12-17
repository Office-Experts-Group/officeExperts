"use client";
// /app/services/microsoft-power-platform/(components)/PphHeroScene.jsx
// Client half of the Power Platform hub hero. Renders the full-bleed <canvas>, an
// empty `.stage` box the 3D is fitted to, the frame tabs (with progress bars) and the
// pause button, and switches the three server-rendered frames in step with the story.
// Each frame arrives as { content, links }: the tabs sit between the two.
//
// Tablet and desktop (767 px and up): three.js is loaded after the page is idle
// (requestIdleCallback + dynamic import), so it never delays the H1. The scene owns
// the clock; onTick writes the progress bars straight to the DOM, and React only
// re-renders when the act changes.
//
// Phones: three.js is never downloaded. The `mobile` slot (PphHeroMobile, CSS only)
// plays instead, keyed off data-act and data-playing on the root. CSS fills the
// current tab's progress bar over its act, and when that fill ends the next act
// starts. If the window is widened past the breakpoint, the 3D loads then.
//
// Hovering or focusing a frame holds that act so its links never switch away.

import { useCallback, useEffect, useRef, useState } from "react";

import styles from "@/styles/pphHero.module.scss";
// Phone hooks: act lengths, the CSS tab progress and hiding the canvas on phones
import mobileStyles from "@/styles/pphHeroMobile.module.scss";
// Act timing, shared with the scene so the tabs and the story stay in step
import { ACTS, actAt } from "@/utils/pphScene/pphTimeline";

// Same width as the tabletUp mixin: below it, phones get the CSS animation
const TABLET_UP = "(min-width: 767px)";

// Colours handed to the canvas textures, set as custom properties in the stylesheet
const PALETTE_VARS = {
  bg: "--ph-bg",
  surface: "--ph-surface",
  mid: "--ph-mid",
  accent: "--ph-accent",
  bright: "--ph-accent-on-dark",
  accentDark: "--ph-accent-dark",
  success: "--ph-success",
  error: "--ph-error",
  white: "--ph-white",
  paper: "--ph-paper",
  ink: "--ph-ink",
  line: "--ph-line",
  lineStrong: "--ph-line-strong",
  gray: "--ph-gray",
  grayDark: "--ph-gray-dark",
  beforeBg: "--ph-before-bg",
};

const readPalette = (el) => {
  const css = getComputedStyle(el);
  return Object.fromEntries(
    Object.entries(PALETTE_VARS).map(([key, v]) => [
      key,
      css.getPropertyValue(v).trim(),
    ]),
  );
};

// Run after the browser is idle (Safari has no requestIdleCallback)
const whenIdle = (fn) => {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(fn, { timeout: 2500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, 600);
  return () => window.clearTimeout(id);
};

const PauseIcon = ({ playing }) => (
  <svg
    viewBox="0 0 20 20"
    width="18"
    height="18"
    aria-hidden="true"
    focusable="false"
  >
    {playing ? (
      <path d="M6 4h3v12H6zM11 4h3v12h-3z" fill="currentColor" />
    ) : (
      <path d="M6 4l10 6-10 6z" fill="currentColor" />
    )}
  </svg>
);

const PphHeroScene = ({
  labels,
  label,
  idPrefix,
  intro,
  frames,
  trust,
  mobile,
}) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const fillRefs = useRef([]);
  const sceneRef = useRef(null);
  const actRef = useRef(0);
  const userPaused = useRef(false);
  const reduced = useRef(false);
  // True below the tabletUp breakpoint, where CSS runs the animation
  const phone = useRef(false);

  const [act, setAct] = useState(0);
  const [playing, setPlaying] = useState(true);

  // Progress bars: finished acts full, the current one filling, later ones empty
  const paintProgress = useCallback((t) => {
    ACTS.forEach(({ start, end }, i) => {
      const el = fillRefs.current[i];
      if (!el) return;
      const p = t >= end ? 1 : t <= start ? 0 : (t - start) / (end - start);
      el.style.transform = `scaleX(${i < actRef.current ? 1 : i > actRef.current ? 0 : p})`;
    });
  }, []);

  const onTick = useCallback(
    (t) => {
      const next = actAt(t);
      if (next !== actRef.current && next >= 0) {
        actRef.current = next;
        setAct(next);
      }
      paintProgress(t);
    },
    [paintProgress],
  );

  // Tablet and desktop: load three.js and the scene once the page is idle.
  // Phones: nothing loads unless the window is later widened past the breakpoint.
  useEffect(() => {
    const root = rootRef.current;
    const tabletUp = window.matchMedia(TABLET_UP);
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced.current) {
      userPaused.current = true;
      setPlaying(false);
    }
    let cancelled = false;
    let cancelIdle = null;

    const loadScene = () => {
      cancelIdle = whenIdle(async () => {
        try {
          const { createPphScene } =
            await import("@/utils/pphScene/createPphScene");
          if (cancelled) return;
          const scene = await createPphScene({
            canvas: canvasRef.current,
            stage: stageRef.current,
            root,
            palette: readPalette(root),
            font: getComputedStyle(root).fontFamily,
            compact: window.innerWidth < 767,
            onTick,
          });
          if (cancelled) return scene.dispose();
          sceneRef.current = scene;
          const a = ACTS[actRef.current];
          scene.seek(reduced.current ? a.still : a.start);
          if (!userPaused.current && !phone.current) scene.play();
          root.dataset.ready = "true";
        } catch {
          // No WebGL: the CSS stage stays and the frames still work from the tabs
        }
      });
    };

    // Runs now and whenever the window crosses the phone breakpoint
    const onWidth = () => {
      phone.current = !tabletUp.matches;
      const scene = sceneRef.current;
      if (phone.current) scene?.pause();
      else if (scene) {
        if (!userPaused.current) scene.play();
      } else if (!cancelIdle) loadScene();
    };

    onWidth();
    tabletUp.addEventListener("change", onWidth);
    return () => {
      cancelled = true;
      tabletUp.removeEventListener("change", onWidth);
      cancelIdle?.();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [onTick]);

  // Jump to an act (tabs). Reduced motion shows that act's finished still.
  const goTo = (i) => {
    actRef.current = i;
    setAct(i);
    const a = ACTS[i];
    const t = reduced.current ? a.still : a.start;
    if (sceneRef.current) sceneRef.current.seek(t);
    else paintProgress(t);
  };

  // Phones: the current tab's CSS progress fill has run its act, so move on
  const onFillEnd = (e) => {
    if (!phone.current || e.target !== e.currentTarget) return;
    goTo((actRef.current + 1) % labels.length);
  };

  // Arrow keys, Home and End move between tabs (WAI-ARIA tabs pattern)
  const onTabKey = (e) => {
    const keys = {
      ArrowRight: act + 1,
      ArrowLeft: act - 1,
      Home: 0,
      End: labels.length - 1,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const i = (keys[e.key] + labels.length) % labels.length;
    goTo(i);
    document.getElementById(`${idPrefix}-tab-${i}`)?.focus();
  };

  const togglePlay = () => {
    const next = !playing;
    userPaused.current = !next;
    setPlaying(next);
    // Phones: CSS reads data-playing, so only the 3D scene needs telling
    if (phone.current) return;
    if (next) sceneRef.current?.play();
    else sceneRef.current?.pause();
  };

  // Reading a frame: hold its act until the pointer or focus leaves. On phones
  // data-hold stops the tab's progress fill, so the act finishes and waits.
  const holdAct = () => {
    if (phone.current) rootRef.current.dataset.hold = "true";
    else sceneRef.current?.setHold(actRef.current);
  };
  const releaseAct = () => {
    delete rootRef.current.dataset.hold;
    sceneRef.current?.setHold(null);
  };
  const onFramesBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) releaseAct();
  };
  const holdProps = {
    onPointerEnter: holdAct,
    onPointerLeave: releaseAct,
    onFocus: holdAct,
    onBlur: onFramesBlur,
  };

  // One stack per part (copy, then links), every frame in the HTML. Only the
  // copy carries the tabpanel role; the links follow it with the same visibility.
  const stack = (part, className) => (
    <div className={className} {...holdProps}>
      {frames.map((frame, i) => (
        <div
          key={i}
          {...(part === "content" && {
            id: `${idPrefix}-frame-${i}`,
            role: "tabpanel",
            "aria-labelledby": `${idPrefix}-tab-${i}`,
          })}
          className={styles.frame}
          data-active={i === act}
          inert={i !== act}
        >
          {frame[part]}
        </div>
      ))}
    </div>
  );

  return (
    // data-act and data-playing drive the phone animation (pphHeroMobile.module.scss)
    <div
      ref={rootRef}
      className={`${styles.scene} ${mobileStyles.clock}`}
      data-act={act}
      data-playing={playing}
    >
      <canvas
        ref={canvasRef}
        className={`${styles.canvas} ${mobileStyles.desktopOnly}`}
        aria-hidden="true"
      />

      <div className={styles.inner}>
        <div className={styles.intro}>{intro}</div>

        <div className={styles.visual}>
          <div
            ref={stageRef}
            className={`${styles.stage} ${mobileStyles.desktopOnly}`}
          />
          {mobile}
        </div>

        {stack("content", styles.frames)}

        <div className={styles.controls}>
          <div
            role="tablist"
            aria-label={label}
            className={styles.tabs}
            onKeyDown={onTabKey}
          >
            {labels.map((text, i) => (
              <button
                key={text}
                id={`${idPrefix}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === act}
                aria-controls={`${idPrefix}-frame-${i}`}
                tabIndex={i === act ? 0 : -1}
                className={styles.tab}
                onClick={() => goTo(i)}
              >
                {text}
                <span className={styles.bar} aria-hidden="true">
                  <span
                    ref={(el) => (fillRefs.current[i] = el)}
                    className={`${styles.fill} ${mobileStyles.fill}`}
                    onAnimationEnd={onFillEnd}
                  />
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className={`${styles.pause} ${mobileStyles.pause}`}
            onClick={togglePlay}
            aria-label={playing ? "Pause animation" : "Play animation"}
          >
            <PauseIcon playing={playing} />
          </button>
        </div>

        {stack("links", styles.links)}

        {trust}
      </div>
    </div>
  );
};

export default PphHeroScene;
