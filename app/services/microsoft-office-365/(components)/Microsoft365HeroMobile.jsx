// app/services/microsoft-office-365/(components)/Microsoft365HeroMobile.jsx
// Phone version of the Microsoft 365 hero: a flat, cut-paper iceberg that slides
// up past the screen, so the visitor sinks from the everyday apps down to the
// rest of Microsoft 365 and floats back up past everything now switched on.
// Server component: no JavaScript is shipped and there are no images to load.
// Timing lives in styles/microsoft365HeroMobile.module.scss.

// Stage, layers and keyframes
import styles from "@/styles/microsoft365HeroMobile.module.scss";
// The iceberg and the cracks of light
import { Microsoft365BergSvg } from "../(svgs)/Microsoft365BergSvg";

// Simple symbols in a 48 x 48 box, not Microsoft logos. "ink" is the accent
// colour and "soft" the light blue; everything else is white.
const apps = [
  {
    name: "Word",
    icon: (
      <>
        <rect x="11" y="5" width="26" height="38" rx="4" />
        <path className={styles.ink} d="M17 15h14v3H17zM17 23h14v3H17zM17 31h8v3h-8z" />
      </>
    ),
  },
  {
    name: "Excel",
    icon: (
      <>
        <path className={styles.ink} d="M5 6h11v10H5zM18.5 6h11v10h-11zM32 6h11v10H32z" />
        <path d="M5 19h11v10H5zM18.5 19h11v10h-11zM32 19h11v10H32zM5 32h11v10H5zM18.5 32h11v10h-11zM32 32h11v10H32z" />
      </>
    ),
  },
  {
    name: "Outlook",
    icon: (
      <>
        <rect x="4" y="10" width="40" height="29" rx="4" />
        <path className={styles.inkLine} d="M7 14l17 13 17-13" />
      </>
    ),
  },
];

const tools = [
  {
    name: "Power Automate",
    sub: "Approvals that run themselves",
    icon: (
      <>
        <path className={styles.whiteLine} d="M14 24h10M34 11H24v26h10" />
        <rect x="3" y="17" width="14" height="14" rx="4" />
        <path className={styles.soft} d="M31 4h14v14H31zM31 30h14v14H31z" />
      </>
    ),
  },
  {
    name: "Power Apps",
    sub: "Paper forms, now on a phone",
    icon: (
      <>
        <rect x="12" y="2" width="24" height="44" rx="5" />
        <rect className={styles.ink} x="15" y="7" width="18" height="32" rx="2" />
        <path className={styles.soft} d="M18 17h5v5h-5zM25 17h5v5h-5z" />
        <path d="M18 11h12v3H18zM18 31h12v4H18z" />
      </>
    ),
  },
  {
    name: "SharePoint",
    sub: "One home for every file",
    icon: (
      <>
        <path className={styles.ink} d="M3 10h15l4 5h23v28H3z" />
        <rect x="9" y="5" width="28" height="24" rx="2" />
        <path className={styles.soft} d="M3 22h42v21H3z" />
      </>
    ),
  },
  {
    name: "Power BI",
    sub: "Reports you can trust",
    icon: (
      <>
        <path className={styles.soft} d="M5 29h8v13H5zM15 20h8v22h-8zM25 24h8v18h-8z" />
        <path d="M35 7h8v35h-8z" />
      </>
    ),
  },
  {
    name: "Copilot",
    sub: "AI inside your apps",
    icon: (
      <>
        <path d="M20 5q3 16 17 19-14 3-17 19-3-16-17-19 14-3 17-19z" />
        <path className={styles.soft} d="M39 3q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7zM39 33q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6z" />
      </>
    ),
  },
  {
    name: "Azure",
    sub: "Databases and custom apps",
    icon: (
      <>
        <path d="M13 27a9 9 0 0 1-1-18 13 13 0 0 1 24 2 8 8 0 0 1 0 16z" />
        <path className={styles.soft} d="M9 31h30v6H9zM9 39h30v6H9z" />
      </>
    ),
  },
];

const Icon = ({ children }) => (
  <svg className={styles.icon} viewBox="0 0 48 48">
    {children}
  </svg>
);

const Microsoft365HeroMobile = () => (
  <div className={styles.phone}>
    {/* Decorative: the captions underneath carry the meaning */}
    <div className={styles.scene} aria-hidden="true">
      <div className={styles.world}>
        <Microsoft365BergSvg />
        <span className={styles.water} />
        {apps.map((app) => (
          <div key={app.name} className={styles.app}>
            <Icon>{app.icon}</Icon>
            <span className={styles.name}>{app.name}</span>
          </div>
        ))}
        {tools.map((tool) => (
          <div key={tool.name} className={styles.tool}>
            {/* Dim shape frozen in the ice, with the lit version over it */}
            <span className={styles.frozen}>
              <Icon>{tool.icon}</Icon>
            </span>
            <div className={styles.lit}>
              <Icon>{tool.icon}</Icon>
              <span className={styles.name}>{tool.name}</span>
              <span className={styles.sub}>{tool.sub}</span>
            </div>
          </div>
        ))}
        <span className={styles.lamp} />
      </div>
      {/* Bubbles in front move faster */}
      <div className={styles.near} />
    </div>

    {/* Pause without JavaScript (WCAG 2.2.2): CSS reads the checked state */}
    <label className={styles.toggle}>
      <input type="checkbox" className={styles.pause} />
      <span className={styles.hidden}>Pause animation</span>
    </label>
  </div>
);

export default Microsoft365HeroMobile;
