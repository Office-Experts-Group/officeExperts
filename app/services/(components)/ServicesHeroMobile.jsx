// app/services/(components)/ServicesHeroMobile.jsx
// Phone version of the services hub hero (under 767 px). The same six-beat
// story as the 3D scene, told a different way: a slim index of the four layers
// on the left, and a reading panel on the right that slides out from the layer
// being worked on, like a drawer from a cabinet.
// Server component: no JavaScript is shipped and there are no images to load.
// Timing lives in styles/servicesHeroMobile.module.scss (one 34.5 second loop,
// six beats, the same order as the captions).
//
// Story: the four layers sit askew, each with a problem -> one by one each
// layer snaps straight, fills and its deliverables drop into the panel -> a
// spine threads down through every layer and the team counter runs to 25+.

// Stage, panel and animation styles
import styles from "@/styles/servicesHeroMobile.module.scss";
// Layer names, deliverables, problems and payoff copy, shared with the 3D
// scene (a plain module with no three.js, so nothing extra reaches the browser)
import { LAYERS, COUNTER } from "../(heroScene)/servicesTimeline";

const ServicesHeroMobile = () => (
  <div className={styles.phone}>
    {/* Decorative: the captions beside it carry the meaning */}
    <div className={styles.scene} aria-hidden="true">
      {/* Layer index: one slab per layer, threaded by the spine at the end */}
      <div className={styles.stack}>
        {LAYERS.map((layer, index) => (
          <span key={layer.label} className={styles.slab}>
            <span className={styles.dot} />
            <span className={styles.fill} />
            <span className={styles.num}>0{index + 1}</span>
          </span>
        ))}
        <span className={styles.spine} />
      </div>

      {/* Reading panels, one per beat, stacked in one grid cell */}
      <div className={styles.panels}>
        {/* Beat 0: one problem per layer, added one by one */}
        <div className={styles.panel}>
          <span className={styles.head}>Four layers, all tangled</span>
          <span className={styles.chips}>
            {LAYERS.map((layer, index) => (
              <span key={layer.label} className={styles.chip}>
                <span className={styles.chipNum}>0{index + 1}</span>
                {layer.chips[0]}
              </span>
            ))}
          </span>
        </div>

        {/* Beats 1 to 4: each layer's deliverables drop into the panel */}
        {LAYERS.map((layer, index) => (
          <div key={layer.label} className={styles.panel}>
            <span className={styles.head}>
              <span className={styles.headNum}>0{index + 1}</span>
              <span className={styles.layer}>{layer.label}</span>
            </span>
            <span className={styles.tiles}>
              {layer.tiles.map((tile) => (
                <span key={tile.name} className={styles.tile}>
                  {tile.name}
                </span>
              ))}
            </span>
            {/* Only "AI and code" has languages, shown as smaller tokens */}
            {layer.tokens && (
              <span className={styles.tokens}>
                {layer.tokens.map((name) => (
                  <span key={name} className={styles.token}>
                    {name}
                  </span>
                ))}
              </span>
            )}
          </div>
        ))}

        {/* Beat 5: one team. The number counts up in CSS (see .count) */}
        <div className={styles.panel}>
          <span className={styles.head}>Every layer, one team</span>
          <span className={styles.count} />
          <span className={styles.line1}>{COUNTER.line1}</span>
          <span className={styles.line2}>{COUNTER.line2}</span>
        </div>
      </div>
    </div>

    {/* Pause without JavaScript (WCAG 2.2.2): CSS reads the checked state */}
    <label className={styles.toggle}>
      <input type="checkbox" className={styles.pause} />
      <span className={styles.hidden}>Pause animation</span>
    </label>
  </div>
);

export default ServicesHeroMobile;
