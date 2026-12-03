// app/microsoft-support-and-training-wollongong/(svgs)/WollongongRosterWeek.jsx
import React from "react";

// A week of shifts (day, afternoon, night) with short training sessions placed at the
// handovers. It is the intro's own picture: it shows how support and training are
// timed around a roster instead of asking everyone to stop work.
//
// Everything is drawn from currentColor, so the intro stylesheet sets the colour.
// There is no text inside the drawing (it would shrink to nothing on a phone); the
// legend sits underneath in plain HTML.

const DAY_WIDTH = 120;
const DAY_GAP = 20;
const LANE_HEIGHT = 40;
const LANE_GAP = 18;
const TOP = 16;
const PILL_WIDTH = 76;
const PILL_HEIGHT = 26;

// Each lane lists one [start, end] pair per day as a fraction of the day column.
// null means nobody is rostered, so the weekend thins out the way a real roster does.
const lanes = [
  // Day shift
  [[0, 1], [0, 1], [0, 1], [0, 1], [0, 1], [0, 0.55], null],
  // Afternoon shift
  [[0, 1], [0, 1], [0, 1], [0, 1], [0, 1], [0.3, 1], null],
  // Night shift
  [[0.2, 1], [0, 1], [0, 1], [0, 1], [0, 0.7], null, [0.4, 1]],
];

// Where the sessions land: which day (0 = Monday) and which handover
// (0 = day to afternoon, 1 = afternoon to night)
const sessions = [
  { day: 1, handover: 0 },
  { day: 3, handover: 0 },
  { day: 2, handover: 1 },
  { day: 4, handover: 1 },
];

const dayX = (day) => day * (DAY_WIDTH + DAY_GAP);
const laneY = (lane) => TOP + lane * (LANE_HEIGHT + LANE_GAP);

// Centre of the gap between a lane and the one below it
const handoverY = (handover) =>
  laneY(handover) + LANE_HEIGHT + LANE_GAP / 2;

const WIDTH = 7 * DAY_WIDTH + 6 * DAY_GAP;
const HEIGHT = laneY(2) + LANE_HEIGHT + TOP;

const WollongongRosterWeek = () => (
  <svg
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    role="img"
    focusable="false"
    aria-labelledby="wollongong-roster-title wollongong-roster-desc"
  >
    <title id="wollongong-roster-title">A week of shifts with short sessions</title>
    <desc id="wollongong-roster-desc">
      Three rows of shifts run across seven days. Small solid markers sit at the
      handovers between shifts, where a short training session can be repeated
      for each crew.
    </desc>

    {/* Shift bars */}
    {lanes.map((lane, laneIndex) =>
      lane.map((shift, day) =>
        shift ? (
          <rect
            key={`${laneIndex}-${day}`}
            x={dayX(day) + shift[0] * DAY_WIDTH}
            y={laneY(laneIndex)}
            width={(shift[1] - shift[0]) * DAY_WIDTH}
            height={LANE_HEIGHT}
            rx="10"
            fill="currentColor"
            fillOpacity="0.14"
          />
        ) : null,
      ),
    )}

    {/* Sessions: a solid pill with a small light dot, sitting across the handover */}
    {sessions.map(({ day, handover }) => {
      const x = dayX(day) + (DAY_WIDTH - PILL_WIDTH) / 2;
      const y = handoverY(handover) - PILL_HEIGHT / 2;

      return (
        <g key={`${day}-${handover}`}>
          <rect
            x={x}
            y={y}
            width={PILL_WIDTH}
            height={PILL_HEIGHT}
            rx={PILL_HEIGHT / 2}
            fill="currentColor"
          />
          {/* #ffffff is $white in globals.scss: a class cannot reach inside this file */}
          <circle cx={x + 17} cy={y + PILL_HEIGHT / 2} r="5" fill="#ffffff" />
          <rect
            x={x + 30}
            y={y + PILL_HEIGHT / 2 - 2}
            width="34"
            height="4"
            rx="2"
            fill="#ffffff"
            fillOpacity="0.85"
          />
        </g>
      );
    })}
  </svg>
);

export default WollongongRosterWeek;
