// app/microsoft-support-and-training-gold-coast/(svgs)/GoldCoastFixArt.jsx
// Ten small original illustrations for the Fixes bento tiles, one per tile, each
// showing the problem state (the red dashed marks are the thing that is wrong).
// No Microsoft product icons: generic shapes only. Keyed by tile id, used as
//   const Art = fixArt[id]; <Art />
// Classes come from the Fixes stylesheet; colour comes from the tile via currentColor.
import React from "react";

import styles from "@/styles/goldCoastSupportFixes.module.scss";

// Shared wrapper so every illustration has the same size and is hidden from screen readers
const Frame = ({ children }) => (
  <svg viewBox="0 0 160 100" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

export const fixArt = {
  // Roster grid with a clashing cell and a link that has snapped
  excel: () => (
    <Frame>
      <rect className={styles.artLine} x="20" y="14" width="120" height="72" rx="6" />
      <rect className={styles.artSoft} x="21" y="15" width="118" height="12" />
      <path className={styles.artLine} d="M50 14V86M80 14V86M110 14V86M20 28H140M20 44H140M20 58H140M20 72H140" />
      <rect className={styles.artWarn} x="80" y="44" width="30" height="14" />
      <path className={styles.artWarn} strokeDasharray="3 4" d="M110 51C130 51 130 30 148 30" />
      <circle className={styles.artFill} cx="148" cy="30" r="3" />
    </Frame>
  ),

  // Page with a logo that has drifted from its place
  word: () => (
    <Frame>
      <rect className={styles.artLine} x="48" y="10" width="64" height="80" rx="5" />
      <rect className={styles.artSoft} x="54" y="16" width="52" height="10" rx="2" />
      <path className={styles.artLine} d="M56 38H96M56 48H90M56 58H96" />
      <rect className={styles.artLine} x="88" y="66" width="14" height="14" rx="2" />
      <rect className={styles.artWarn} strokeDasharray="3 3" x="93" y="70" width="14" height="14" rx="2" />
    </Frame>
  ),

  // Database with many users converging on it at once
  access: () => (
    <Frame>
      <ellipse className={styles.artLine} cx="80" cy="30" rx="26" ry="8" />
      <path className={styles.artLine} d="M54 30V64M106 30V64M54 64A26 8 0 0 0 106 64M54 47A26 8 0 0 0 106 47" />
      <path className={styles.artLine} d="M27 28L52 36M27 52L52 52M27 76L52 62M133 28L108 36M133 52L108 52M133 76L108 62" />
      <circle className={styles.artSoft} cx="22" cy="28" r="6" />
      <circle className={styles.artSoft} cx="22" cy="52" r="6" />
      <circle className={styles.artSoft} cx="22" cy="76" r="6" />
      <circle className={styles.artSoft} cx="138" cy="28" r="6" />
      <circle className={styles.artSoft} cx="138" cy="52" r="6" />
      <circle className={styles.artSoft} cx="138" cy="76" r="6" />
      <ellipse className={styles.artWarn} strokeDasharray="3 4" cx="80" cy="50" rx="36" ry="32" />
    </Frame>
  ),

  // Slide whose figure is stale, next to a mailbox envelope
  powerpoint: () => (
    <Frame>
      <rect className={styles.artLine} x="14" y="14" width="88" height="60" rx="5" />
      <path className={styles.artLine} d="M24 26H64" />
      <rect className={styles.artSoft} x="26" y="48" width="10" height="18" />
      <rect className={styles.artSoft} x="42" y="40" width="10" height="26" />
      <rect className={styles.artSoft} x="58" y="52" width="10" height="14" />
      <rect className={styles.artWarn} strokeDasharray="3 3" x="39" y="37" width="16" height="32" />
      <rect className={styles.artLine} x="84" y="56" width="60" height="34" rx="4" />
      <path className={styles.artLine} d="M84 58L114 78L144 58" />
    </Frame>
  ),

  // Approval chain with an absent approver and a stalled step
  automate: () => (
    <Frame>
      <circle className={styles.artLine} cx="80" cy="14" r="6" />
      <path className={styles.artLine} d="M68 30C70 22 90 22 92 30" />
      <rect className={styles.artLine} x="12" y="42" width="34" height="28" rx="6" />
      <rect className={styles.artWarn} x="63" y="42" width="34" height="28" rx="6" />
      <rect className={styles.artLine} strokeDasharray="3 3" x="114" y="42" width="34" height="28" rx="6" />
      <path className={styles.artLine} d="M46 56H61M97 56H112" />
      <path className={styles.artWarn} d="M76 50V62M84 50V62" />
    </Frame>
  ),

  // Hand-built weekly report: bars plus a refresh loop that is out of date
  powerbi: () => (
    <Frame>
      <path className={styles.artLine} d="M14 84H104" />
      <rect className={styles.artSoft} x="20" y="52" width="14" height="32" />
      <rect className={styles.artSoft} x="40" y="38" width="14" height="46" />
      <rect className={styles.artSoft} x="60" y="46" width="14" height="38" />
      <rect className={styles.artSoft} x="80" y="26" width="14" height="58" />
      <path className={styles.artWarn} strokeDasharray="3 4" d="M142 50A18 18 0 1 1 124 32" />
      <path className={styles.artWarn} d="M118 26L126 32L118 38" />
    </Frame>
  ),

  // New intake: folders and files scattered, one stray
  microsoft365: () => (
    <Frame>
      <path className={styles.artLine} d="M52 34H70L76 40H108V76H52Z" />
      <rect className={styles.artSoft} x="14" y="12" width="16" height="20" rx="2" />
      <rect className={styles.artSoft} x="130" y="14" width="16" height="20" rx="2" />
      <rect className={styles.artSoft} x="16" y="66" width="16" height="20" rx="2" />
      <path className={styles.artLine} strokeDasharray="3 4" d="M30 24L52 42M130 28L108 44" />
      <rect className={styles.artWarn} strokeDasharray="3 3" x="126" y="62" width="20" height="24" rx="2" />
    </Frame>
  ),

  // Inbox routed by an agent, with one enquiry sent the wrong way
  copilot: () => (
    <Frame>
      <rect className={styles.artLine} x="10" y="36" width="34" height="24" rx="3" />
      <path className={styles.artLine} d="M10 38L27 52L44 38M46 48H62" />
      <path className={styles.artSoft} d="M62 48L80 30L98 48L80 66Z" />
      <path className={styles.artLine} d="M62 48L80 30L98 48L80 66ZM98 48L120 22M98 48H120" />
      <rect className={styles.artLine} x="122" y="14" width="28" height="16" rx="3" />
      <rect className={styles.artLine} x="122" y="40" width="28" height="16" rx="3" />
      <rect className={styles.artWarn} x="122" y="66" width="28" height="16" rx="3" />
      <path className={styles.artWarn} strokeDasharray="3 3" d="M98 48L120 74" />
    </Frame>
  ),

  // Website form feeding a spreadsheet, with the connection broken
  web: () => (
    <Frame>
      <rect className={styles.artLine} x="10" y="18" width="56" height="48" rx="5" />
      <path className={styles.artLine} d="M10 30H66M20 42H56M20 50H56" />
      <circle className={styles.artFill} cx="18" cy="24" r="2" />
      <circle className={styles.artFill} cx="26" cy="24" r="2" />
      <circle className={styles.artFill} cx="34" cy="24" r="2" />
      <rect className={styles.artSoft} x="20" y="56" width="18" height="6" rx="2" />
      <path className={styles.artLine} d="M72 42H82M94 42H100" />
      <path className={styles.artWarn} d="M85 36L91 48M91 36L85 48" />
      <rect className={styles.artLine} x="104" y="18" width="48" height="48" rx="4" />
      <path className={styles.artLine} d="M104 34H152M104 50H152M128 18V66" />
    </Frame>
  ),

  // Ageing tool (gear) with a staged move to a newer one
  legacy: () => (
    <Frame>
      <circle className={styles.artLine} cx="40" cy="50" r="14" />
      <circle className={styles.artLine} cx="40" cy="50" r="5" />
      <path
        className={styles.artLine}
        d="M55 50H61M50.6 60.6L54.8 64.8M40 65V71M29.4 60.6L25.2 64.8M25 50H19M29.4 39.4L25.2 35.2M40 35V29M50.6 39.4L54.8 35.2"
      />
      <path className={styles.artLine} strokeDasharray="3 4" d="M70 50H92" />
      <path className={styles.artLine} d="M88 44L94 50L88 56" />
      <rect className={styles.artLine} x="102" y="28" width="46" height="44" rx="5" />
      <path className={styles.artLine} d="M102 40H148M112 52H138M112 60H130" />
    </Frame>
  ),
};
