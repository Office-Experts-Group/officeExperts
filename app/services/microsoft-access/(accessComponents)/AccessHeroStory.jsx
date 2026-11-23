"use client";
// /app/services/microsoft-access/(components)/AccessHeroStory.jsx
// Animated hero illustration for the Microsoft Access hub. One shared Access
// file buckles under more users (act 1), Office Experts splits it and moves the
// tables to SQL Server (act 2), and everyone works on the same live data with
// reports and backups running (act 3).
//
// Same engine as the home hero (docs/hero-animation.md):
//  - Every position, opacity and text value comes from sceneAt(t) in
//    ../(svgs)/accessHeroStoryScene.js.
//  - The server renders the opening frame from sceneAt(INITIAL_T), so the drawing
//    is in the first HTML response.
//  - useStoryPlayer runs the requestAnimationFrame loop, reads HeroContext from
//    HeroRotator, and writes only changed attributes straight onto the nodes.
// Decorative: aria-hidden. The frame copy beside it carries the meaning.
// Colours and type live in accessHeroStory.module.scss.

// Colours and type only
import styles from "@/styles/accessHeroStory.module.scss";
// Shared story player (rAF loop, pause, act jumps, reduced motion)
import { openingProps, useStoryPlayer } from "@/components/useStoryPlayer";
import {
  ACTS,
  BAR_BASE,
  BAR_GAP,
  BAR_W,
  BAR_X,
  BARS,
  CAPTIONS,
  CLOUD,
  COPIES,
  CYL,
  DASH,
  FIELD_W,
  FIELD_X,
  FIELDS,
  GAUGE,
  GRID,
  GRID_BARS,
  GRID_COLS,
  INITIAL_T,
  LINKED,
  LINKS,
  NAV_ACTIVE,
  NAV_ITEMS,
  NAV_Y,
  REDUCED_MOTION_T,
  SPEED,
  TOASTS,
  TREND_POINTS,
  USERS,
  VIEW,
  WIN,
  WIRES,
  pathD,
  sceneAt,
} from "../(svgs)/accessHeroStoryScene";

// Opening frame, shared by the server render and hydration so they match
const FIRST = sceneAt(INITIAL_T);
const at = (key) => openingProps(FIRST, key);

// Small glyphs for the navigation pane rows (12 x 12, drawn at the row's left)
const NavGlyph = ({ index }) => {
  if (index === 0)
    return (
      <>
        <rect x="0" y="0" width="12" height="12" rx="2" />
        <path d="M0 4h12M0 8h12M4 0v12" />
      </>
    );
  if (index === 1)
    return (
      <>
        <circle cx="5" cy="5" r="4" />
        <path d="M8 8l4 4" />
      </>
    );
  if (index === 2)
    return (
      <>
        <rect x="0" y="0" width="12" height="12" rx="2" />
        <path d="M3 4h6M3 8h4" />
      </>
    );
  return <path d="M1 0h7l3 3v9H1z M3 6h6M3 9h4" />;
};

// A .accdb file icon centred on 0,0 (36 x 46)
const FileIcon = () => (
  <>
    <path d="M-18 -23h24l12 12v34h-36z" className={styles.file} />
    <path d="M6 -23v12h12" className={styles.fileFold} />
    <rect
      x="-11"
      y="-6"
      width="22"
      height="16"
      rx="3"
      className={styles.fileBadge}
    />
    <text y="7" textAnchor="middle" className={styles.fileBadgeText}>
      A
    </text>
  </>
);

// Person glyph centred on 0,0
const Avatar = () => (
  <>
    <circle r="20" className={styles.avatar} />
    <circle cy="-5" r="6" className={styles.avatarGlyph} />
    <path
      d="M-10 12c1.5-6 5.5-9 10-9s8.5 3 10 9"
      className={styles.avatarGlyph}
    />
  </>
);

const AccessHeroStory = () => {
  const { wrapRef, bind } = useStoryPlayer({
    sceneAt,
    acts: ACTS,
    initialT: INITIAL_T,
    reducedMotionT: REDUCED_MOTION_T,
  });

  const winRight = WIN.x + WIN.w;
  const winBottom = WIN.y + WIN.h;
  const mainX = WIN.x + WIN.nav + 12;

  return (
    <div ref={wrapRef} className={styles.story} aria-hidden="true">
      {/* Caption bar: HTML rather than SVG text so it stays readable on phones */}
      <div className={styles.captions}>
        {CAPTIONS.map((caption, i) => (
          <span
            key={caption.tag}
            ref={bind(`caption.${i}`)}
            className={styles.caption}
            data-tone={caption.tone}
            {...at(`caption.${i}`)}
          >
            <span className={styles.tag}>{caption.tag}</span>
            {caption.text}
          </span>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        className={styles.stage}
        focusable="false"
        fontFamily="aptos"
      >
        <defs>
          <pattern
            id="ahs-dots"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="12" cy="12" r="1.1" className={styles.dot} />
          </pattern>
          <radialGradient id="ahs-fade-fill">
            <stop offset="0.3" className={styles.stopWhite} />
            <stop offset="1" className={styles.stopWhite} stopOpacity="0" />
          </radialGradient>
          <mask id="ahs-fade">
            <rect width={VIEW.w} height={VIEW.h} fill="url(#ahs-fade-fill)" />
          </mask>
          <radialGradient id="ahs-alert">
            <stop offset="0" className={styles.stopError} stopOpacity="0.3" />
            <stop offset="1" className={styles.stopError} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ahs-calm">
            <stop offset="0" className={styles.stopAccent} stopOpacity="0.4" />
            <stop offset="1" className={styles.stopAccent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ahs-scan" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" className={styles.stopBright} stopOpacity="0" />
            <stop offset="1" className={styles.stopBright} stopOpacity="0.26" />
          </linearGradient>
          <linearGradient id="ahs-cyl" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" className={styles.stopMid} />
            <stop offset="0.55" className={styles.stopSurface} />
            <stop offset="1" className={styles.stopMid} />
          </linearGradient>
        </defs>

        {/* ── Backdrop ── */}
        <rect
          width={VIEW.w}
          height={VIEW.h}
          fill="url(#ahs-dots)"
          mask="url(#ahs-fade)"
        />
        <ellipse
          ref={bind("fx.alert")}
          cx="300"
          cy="260"
          rx="380"
          ry="300"
          fill="url(#ahs-alert)"
          {...at("fx.alert")}
        />
        <ellipse
          ref={bind("fx.calm")}
          cx="500"
          cy="250"
          rx="340"
          ry="300"
          fill="url(#ahs-calm)"
          {...at("fx.calm")}
        />

        {/* ── Wires from each user to the shared file (behind everything) ── */}
        {WIRES.map((wire, i) => (
          <g key={wire.id}>
            <path
              ref={bind(`wire.${i}`)}
              d={pathD(wire.p)}
              pathLength="1"
              strokeDasharray="1 1"
              className={styles.wire}
              {...at(`wire.${i}`)}
            />
            <path
              ref={bind(`wire.${i}.red`)}
              d={pathD(wire.p)}
              className={styles.wireBroken}
              {...at(`wire.${i}.red`)}
            />
            <circle
              ref={bind(`wire.${i}.pulse`)}
              r="3.2"
              className={styles.pulse}
              {...at(`wire.${i}.pulse`)}
            />
          </g>
        ))}
        <g
          ref={bind("wire.2.tag")}
          transform="translate(294 379)"
          className={styles.minor}
          {...at("wire.2.tag")}
        >
          <rect
            x="-24"
            y="-11"
            width="48"
            height="22"
            rx="11"
            className={styles.wireTag}
          />
          <text y="5" textAnchor="middle" className={styles.wireTagText}>
            VPN
          </text>
        </g>

        {/* Browser user straight to the server (act 3) */}
        <path
          ref={bind("cloud")}
          d={pathD(CLOUD.p)}
          pathLength="1"
          strokeDasharray="1 1"
          className={styles.cloudLink}
          {...at("cloud")}
        />
        {[0, 1].map((k) => (
          <circle
            key={k}
            ref={bind(`cloud.pulse.${k}`)}
            r="3.2"
            className={styles.pulse}
            {...at(`cloud.pulse.${k}`)}
          />
        ))}

        {/* ── Linked table connectors (act 2) ── */}
        {LINKS.map((link, i) => (
          <g key={link.id}>
            <path
              ref={bind(`link.${i}`)}
              d={pathD(link.p)}
              pathLength="1"
              strokeDasharray="1 1"
              className={styles.link}
              {...at(`link.${i}`)}
            />
            {[0, 1].map((k) => (
              <circle
                key={k}
                ref={bind(`link.${i}.pulse.${k}`)}
                r="3"
                className={styles.pulse}
                {...at(`link.${i}.pulse.${k}`)}
              />
            ))}
          </g>
        ))}

        {/* ── The Access window ── */}
        <rect
          x={WIN.x}
          y={WIN.y}
          width={WIN.w}
          height={WIN.h}
          rx="14"
          className={styles.win}
        />
        <path
          d={`M${WIN.x} ${WIN.y + WIN.bar}H${winRight}`}
          className={styles.winRule}
        />
        {[0, 1, 2].map((k) => (
          <circle
            key={k}
            cx={WIN.x + 16 + k * 14}
            cy={WIN.y + 16}
            r="4"
            className={styles.winDot}
          />
        ))}
        <text
          ref={bind("win.title")}
          x={WIN.x + 62}
          y={WIN.y + 21}
          className={styles.winTitle}
        >
          {FIRST["win.title"].text}
        </text>

        {/* Health check chip (act 3) */}
        <g ref={bind("win.check")} {...at("win.check")}>
          <rect
            x={winRight - 136}
            y={WIN.y + 5}
            width="128"
            height="22"
            rx="11"
            className={styles.check}
          />
          <path
            d={`M${winRight - 124} ${WIN.y + 16}l3.5 3.5 6-6.5`}
            className={styles.checkTick}
          />
          <text
            x={winRight - 108}
            y={WIN.y + 21}
            className={`${styles.checkText} ${styles.minor}`}
          >
            Health check OK
          </text>
        </g>

        {/* Navigation pane */}
        <path
          d={`M${WIN.x + WIN.nav} ${WIN.y + WIN.bar}V${winBottom - 34}`}
          className={styles.winRule}
        />
        {NAV_ITEMS.map((item, i) => (
          <g key={item}>
            {i === NAV_ACTIVE && (
              <rect
                x={WIN.x + 8}
                y={NAV_Y[i] - 14}
                width={WIN.nav - 16}
                height="26"
                rx="7"
                className={styles.navActive}
              />
            )}
            <g
              transform={`translate(${WIN.x + 16} ${NAV_Y[i] - 7})`}
              className={styles.navGlyph}
            >
              <NavGlyph index={i} />
            </g>
            <text
              x={WIN.x + 34}
              y={NAV_Y[i] + 5}
              className={i === NAV_ACTIVE ? styles.navTextOn : styles.navText}
            >
              {item}
            </text>
          </g>
        ))}

        {/* Form */}
        <text x={mainX} y={WIN.y + 56} className={styles.formTitle}>
          Job details
        </text>
        <g ref={bind("field.flash")} {...at("field.flash")}>
          <circle
            cx={winRight - 64}
            cy={WIN.y + 51}
            r="7"
            className={styles.saved}
          />
          <path
            d={`M${winRight - 67.5} ${WIN.y + 51}l2.5 2.5 4.5-5`}
            className={styles.savedTick}
          />
          <text
            x={winRight - 52}
            y={WIN.y + 56}
            className={`${styles.savedText} ${styles.minor}`}
          >
            Saved
          </text>
        </g>
        {FIELDS.map((field, i) => (
          <g key={field.label}>
            <text x={mainX + 2} y={field.y + 17} className={styles.fieldLabel}>
              {field.label}
            </text>
            <rect
              x={FIELD_X}
              y={field.y}
              width={FIELD_W}
              height="24"
              rx="6"
              className={styles.field}
            />
            <text
              ref={bind(`field.${i}`)}
              x={FIELD_X + 9}
              y={field.y + 17}
              className={styles.fieldText}
            >
              {FIRST[`field.${i}`].text}
            </text>
          </g>
        ))}

        {/* Datasheet inside the file. Lifts out to the server in act 2. */}
        <g ref={bind("win.grid")} {...at("win.grid")}>
          <rect
            x={GRID.x}
            y={GRID.y}
            width={GRID.w}
            height={GRID.row * 3}
            rx="6"
            className={styles.grid}
          />
          <path
            d={`M${GRID.x} ${GRID.y + GRID.row}H${GRID.x + GRID.w}M${GRID.x} ${GRID.y + GRID.row * 2}H${GRID.x + GRID.w}M${GRID.x + 84} ${GRID.y}V${GRID.y + GRID.row * 3}M${GRID.x + 168} ${GRID.y}V${GRID.y + GRID.row * 3}`}
            className={styles.gridLine}
          />
          {GRID_COLS.map((col, c) => (
            <text
              key={col}
              x={GRID.x + 8 + c * 84}
              y={GRID.y + 16}
              className={styles.gridHead}
            >
              {col}
            </text>
          ))}
          {GRID_BARS.map((row, r) =>
            row.map((width, c) => (
              <rect
                key={`${r}-${c}`}
                x={GRID.x + 8 + c * 84}
                y={GRID.y + GRID.row * (r + 1) + 8}
                width={width}
                height="7"
                rx="3.5"
                className={styles.gridBar}
              />
            )),
          )}
        </g>

        {/* Linked tables that replace it (act 2) */}
        {LINKED.map((name, i) => (
          <g key={name} ref={bind(`linked.${i}`)} {...at(`linked.${i}`)}>
            <g
              transform={`translate(${GRID.x + 8} ${GRID.y + 6 + i * GRID.row})`}
              className={styles.linkedGlyph}
            >
              <path d="M5 9l4-4M3.5 6.5l-1.8 1.8a2.6 2.6 0 0 0 3.7 3.7l1.8-1.8M10.5 7.5l1.8-1.8a2.6 2.6 0 0 0-3.7-3.7L6.8 3.8" />
            </g>
            <text
              x={GRID.x + 30}
              y={GRID.y + 17 + i * GRID.row}
              className={styles.linkedText}
            >
              {name}
            </text>
          </g>
        ))}

        {/* Split line (act 2) */}
        <g ref={bind("fx.cut")} {...at("fx.cut")}>
          <path
            d={`M${GRID.x - 4} ${GRID.y - 6}H${winRight + 6}`}
            className={styles.cut}
          />
          <rect
            x={winRight + 8}
            y={GRID.y - 17}
            width="54"
            height="22"
            rx="11"
            className={styles.cutChip}
          />
          <text
            x={winRight + 35}
            y={GRID.y - 1}
            textAnchor="middle"
            className={styles.cutText}
          >
            Split
          </text>
        </g>

        {/* Status bar with the file size gauge */}
        <path
          d={`M${WIN.x} ${winBottom - 34}H${winRight}`}
          className={styles.winRule}
        />
        <text
          ref={bind("gauge.label")}
          x={WIN.x + 14}
          y={winBottom - 12}
          className={styles.statusText}
        >
          {FIRST["gauge.label"].text}
        </text>
        <rect
          x={GAUGE.x}
          y={GAUGE.y}
          width={GAUGE.w}
          height={GAUGE.h}
          rx="5"
          className={styles.track}
        />
        <rect
          ref={bind("gauge.fill")}
          x={GAUGE.x}
          y={GAUGE.y}
          height={GAUGE.h}
          rx="5"
          className={styles.trackFill}
          {...at("gauge.fill")}
        />
        <rect
          ref={bind("gauge.warn")}
          x={GAUGE.x}
          y={GAUGE.y}
          height={GAUGE.h}
          rx="5"
          className={styles.trackWarn}
          {...at("gauge.warn")}
        />
        <text
          ref={bind("gauge.value")}
          x={winRight - 12}
          y={winBottom - 12}
          textAnchor="end"
          className={styles.statusValue}
        >
          {FIRST["gauge.value"].text}
        </text>

        {/* "Not responding" dim over the window body */}
        <rect
          ref={bind("win.dim")}
          x={WIN.x}
          y={WIN.y + WIN.bar}
          width={WIN.w}
          height={WIN.h - WIN.bar}
          className={styles.dim}
          {...at("win.dim")}
        />

        <text
          ref={bind("label.front")}
          x={WIN.x + 4}
          y={WIN.y - 16}
          className={styles.endLabel}
          {...at("label.front")}
        >
          FRONT END · ACCESS
        </text>

        {/* ── Stray copies of the file (act 1) ── */}
        {COPIES.map((copy, i) => (
          <g key={copy.name} ref={bind(`copy.${i}`)} {...at(`copy.${i}`)}>
            <FileIcon />
            <text
              y="42"
              textAnchor="middle"
              className={`${styles.fileLabel} ${styles.minor}`}
            >
              {copy.name}
            </text>
            {i > 0 && (
              <g
                ref={bind(`copy.${i}.warn`)}
                transform="translate(18 -22)"
                {...at(`copy.${i}.warn`)}
              >
                <circle r="9" className={styles.warnDot} />
                <text y="5" textAnchor="middle" className={styles.warnText}>
                  !
                </text>
              </g>
            )}
          </g>
        ))}

        {/* ── SQL Server / Azure SQL back end ── */}
        <text
          ref={bind("label.back")}
          x={CYL.cx}
          y={CYL.top - 26}
          textAnchor="middle"
          className={styles.endLabel}
          {...at("label.back")}
        >
          BACK END · TABLES
        </text>
        <g ref={bind("cyl")} {...at("cyl")}>
          <path
            d={`M${CYL.cx - CYL.rx} ${CYL.top}V${CYL.bottom}A${CYL.rx} ${CYL.ry} 0 0 0 ${CYL.cx + CYL.rx} ${CYL.bottom}V${CYL.top}`}
            fill="url(#ahs-cyl)"
            className={styles.cylBody}
          />
          <ellipse
            cx={CYL.cx}
            cy={CYL.top}
            rx={CYL.rx}
            ry={CYL.ry}
            className={styles.cylTop}
          />
          <path
            d={`M${CYL.cx - CYL.rx} ${CYL.top + 30}A${CYL.rx} ${CYL.ry} 0 0 0 ${CYL.cx + CYL.rx} ${CYL.top + 30}`}
            className={styles.cylBand}
          />
          <text
            x={CYL.cx}
            y={CYL.top + 68}
            textAnchor="middle"
            className={styles.cylTitle}
          >
            SQL Server
          </text>
          <text
            x={CYL.cx}
            y={CYL.top + 90}
            textAnchor="middle"
            className={`${styles.cylText} ${styles.minor}`}
          >
            Azure SQL
          </text>
          <g ref={bind("cyl.backup")} {...at("cyl.backup")}>
            <circle
              cx={CYL.cx - 52}
              cy={CYL.top + 113}
              r="7"
              className={styles.saved}
            />
            <path
              d={`M${CYL.cx - 55.5} ${CYL.top + 113}l2.5 2.5 4.5-5`}
              className={styles.savedTick}
            />
            <text
              x={CYL.cx - 40}
              y={CYL.top + 118}
              className={`${styles.cylText} ${styles.minor}`}
            >
              Nightly backup
            </text>
          </g>
        </g>
        <circle
          ref={bind("fx.ring")}
          cx={CYL.cx}
          cy={CYL.cy}
          className={styles.ring}
          {...at("fx.ring")}
        />

        {/* Search time readout (act 2) */}
        <g ref={bind("speed")} {...at("speed")}>
          <rect
            x={SPEED.x}
            y={SPEED.y}
            width={SPEED.w}
            height={SPEED.h}
            rx="18"
            className={styles.speedChip}
          />
          <text x={SPEED.x + 16} y={SPEED.y + 23} className={styles.speedLabel}>
            Search time
          </text>
          <text
            ref={bind("speed.value")}
            x={SPEED.x + SPEED.w - 16}
            y={SPEED.y + 23}
            textAnchor="end"
            className={styles.speedValue}
          >
            {FIRST["speed.value"].text}
          </text>
        </g>

        {/* ── Live report (act 3) ── */}
        <g ref={bind("dash")} {...at("dash")}>
          <rect
            x={DASH.x}
            y={DASH.y}
            width={DASH.w}
            height={DASH.h}
            rx="16"
            className={styles.dashCard}
          />
          <text x={DASH.x + 16} y={DASH.y + 26} className={styles.dashTitle}>
            Live report
          </text>
          <circle
            ref={bind("dash.live")}
            cx={DASH.x + DASH.w - 18}
            cy={DASH.y + 21}
            r="4"
            className={styles.live}
            {...at("dash.live")}
          />
          <text
            x={DASH.x + 16}
            y={DASH.y + 54}
            className={`${styles.dashLabel} ${styles.minor}`}
          >
            Jobs this week
          </text>
          <text
            ref={bind("dash.value")}
            x={DASH.x + 16}
            y={DASH.y + 88}
            className={styles.dashValue}
          >
            {FIRST["dash.value"].text}
          </text>
          <text
            x={DASH.x + 16}
            y={DASH.y + 112}
            className={`${styles.dashLabel} ${styles.minor}`}
          >
            Updated live
          </text>
          {BARS.map((_, i) => (
            <rect
              key={i}
              ref={bind(`bar.${i}`)}
              x={BAR_X + i * BAR_GAP}
              width={BAR_W}
              rx="2"
              className={i === BARS.length - 1 ? styles.barLast : styles.bar}
              {...at(`bar.${i}`)}
            />
          ))}
          <path
            d={`M${BAR_X - 6} ${BAR_BASE}H${BAR_X + BAR_GAP * (BARS.length - 1) + BAR_W + 6}`}
            className={styles.axis}
          />
          <polyline
            ref={bind("dash.trend")}
            points={TREND_POINTS}
            pathLength="1"
            strokeDasharray="1 1"
            className={styles.trend}
            {...at("dash.trend")}
          />
        </g>

        {/* ── People ── */}
        {USERS.map((user, i) => (
          <g key={user.id} ref={bind(`user.${i}`)} {...at(`user.${i}`)}>
            <Avatar />
            <text y="44" textAnchor="middle" className={styles.userLabel}>
              {user.label}
            </text>
          </g>
        ))}

        {/* ── Error pop-ups (act 1) ── */}
        {TOASTS.map((toast, i) => (
          <g key={toast.text} ref={bind(`toast.${i}`)} {...at(`toast.${i}`)}>
            <rect
              x={-toast.width / 2}
              y="-14"
              width={toast.width}
              height="28"
              rx="14"
              className={styles.toast}
            />
            <text y="5" textAnchor="middle" className={styles.toastText}>
              {toast.text}
            </text>
          </g>
        ))}

        {/* ── Analysis sweep (act 2) ── */}
        <g ref={bind("fx.scan")} {...at("fx.scan")}>
          <rect x="-150" width="150" height={VIEW.h} fill="url(#ahs-scan)" />
          <path d={`M0 0V${VIEW.h}`} className={styles.scanLine} />
        </g>
      </svg>
    </div>
  );
};

export default AccessHeroStory;
