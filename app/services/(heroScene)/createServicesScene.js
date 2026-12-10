// app/services/(heroScene)/createServicesScene.js
// three.js scene for the services hub hero. Loaded lazily by
// ServicesHeroScene.jsx after the page is idle, so it never delays the H1.
// Everything drawn comes from storyAt(t) in servicesTimeline.js; this file
// only builds the objects, applies that state each frame and runs the loop.

// Only the three.js classes this scene uses (keeps the lazy chunk small)
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Group,
  Mesh,
  PlaneGeometry,
  InstancedBufferGeometry,
  InstancedBufferAttribute,
  ShaderMaterial,
  CanvasTexture,
  Vector2,
  Vector4,
  ColorManagement,
  LinearSRGBColorSpace,
  NoColorSpace,
  LinearFilter,
  LinearMipmapLinearFilter,
  DynamicDrawUsage,
} from "three";
// Story, timing, layout and camera (pure functions of time)
import { LOOP, FOV, BEATS, LAYERS, CARD, PLATE, layout, layoutBlend, storyAt } from "./servicesTimeline";
// Canvas 2D drawing of the cards, the sprite atlas and the counter
import { createPainter, makeSurface, CARD_DP, PLATE_DP } from "./servicesTextures";
// GLSL for the backdrop, grid, frames, textured quads and sprites
import * as SH from "./servicesShaders";

const D2R = Math.PI / 180;
const FEATHER = 44; // band edge softness in CSS px

// Hero custom properties the scene reads (set from globals.scss tokens)
const PALETTE_VARS = {
  bg: "--sv-bg",
  surface: "--sv-surface",
  mid: "--sv-mid",
  accent: "--sv-accent",
  accentDark: "--sv-accent-dark",
  bright: "--sv-bright",
  error: "--sv-error",
  white: "--sv-white",
  w12: "--sv-white-12",
  w18: "--sv-white-18",
  w35: "--sv-white-35",
  w55: "--sv-white-55",
  w88: "--sv-white-88",
};

const readPalette = (root) => {
  const cs = getComputedStyle(root);
  const pal = {};
  Object.entries(PALETTE_VARS).forEach(([k, v]) => {
    pal[k] = cs.getPropertyValue(v).trim();
  });
  return pal;
};

// CSS colour string → [r, g, b] in 0..1, using the canvas colour parser
const colourProbe = () => document.createElement("canvas").getContext("2d");
const toRgb = (probe, css) => {
  probe.fillStyle = "#000";
  probe.fillStyle = css;
  const v = probe.fillStyle;
  if (v[0] === "#") return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);
  const m = v.match(/[\d.]+/g) || [0, 0, 0];
  return [m[0] / 255, m[1] / 255, m[2] / 255];
};

// Site font from the hero, with a sans-serif chain so canvas never uses serif.
// Waits for the font, but never longer than 1.5 s.
const loadFonts = async (root) => {
  const family = `${getComputedStyle(root).fontFamily}, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load(`700 20px ${family}`),
        document.fonts.load(`400 16px ${family}`),
      ]),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
  } catch {
    // Font API missing or failed: draw with the fallback chain
  }
  return { family };
};

export async function createServicesScene({ canvas, stage, root, reducedMotion, onBeat, onProgress }) {
  ColorManagement.enabled = false;
  const fonts = await loadFonts(root);
  const pal = readPalette(root);
  const probe = colourProbe();
  const rgb = (key) => toRgb(probe, pal[key]);

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 250);
  const content = new Group(); // everything that folds away
  scene.add(content);

  // Every geometry, material and texture, for dispose()
  const owned = [];
  const own = (x) => {
    owned.push(x);
    return x;
  };

  const plane = own(new PlaneGeometry(1, 1));
  const shared = {
    uBand: { value: new Vector4() },
    uFeather: { value: FEATHER },
    uGrey: { value: 0 },
  };
  // Flat layers: no depth test, order set by renderOrder, premultiplied alpha
  const material = (fragmentShader, vertexShader, uniforms, extra = {}) =>
    own(
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { ...shared, ...uniforms },
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
        ...extra,
      }),
    );

  const makeTexture = (surface, mipmaps = true) => {
    const tex = own(new CanvasTexture(surface));
    tex.colorSpace = NoColorSpace;
    tex.premultiplyAlpha = true;
    tex.generateMipmaps = mipmaps;
    tex.minFilter = mipmaps ? LinearMipmapLinearFilter : LinearFilter;
    tex.magFilter = LinearFilter;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return tex;
  };

  // ── Backdrop and grid (fill the whole width, never masked) ─────────────────
  const backdropMat = own(
    new ShaderMaterial({
      vertexShader: SH.backdropVert,
      fragmentShader: SH.backdropFrag,
      uniforms: {
        uRes: { value: new Vector2(1, 1) },
        uLift: { value: new Vector2() },
        uGlow: { value: new Vector2() },
        uBg: { value: rgb("bg") },
        uMid: { value: rgb("mid") },
        uGlowCol: { value: rgb("bright") },
      },
      depthTest: false,
      depthWrite: false,
    }),
  );
  const backdrop = new Mesh(plane, backdropMat);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  scene.add(backdrop);

  const gridMat = own(
    new ShaderMaterial({
      vertexShader: SH.gridVert,
      fragmentShader: SH.gridFrag,
      uniforms: { uLine: { value: rgb("white") }, uNear: { value: 18 }, uFar: { value: 75 } },
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  const grid = new Mesh(own(new PlaneGeometry(260, 160)), gridMat);
  grid.position.set(3, 0, -24);
  grid.renderOrder = -9;
  scene.add(grid);

  // ── Textures (rebuilt on font load and when crossing the compact width) ────
  let painter = createPainter({ fonts, pal });
  let texScale = 0;
  let atlas = null;
  let atlasTex = null;
  const cardSurfaces = [];
  const cardTextures = [];
  const cardKeys = [];
  let plateSurface = null;
  let plateTex = null;
  let plateKey = null;

  // ── Per-layer objects, back to front so draw order matches depth ───────────
  const instanced = (count) => {
    const g = own(new InstancedBufferGeometry());
    g.index = plane.index;
    g.setAttribute("position", plane.getAttribute("position"));
    g.setAttribute("uv", plane.getAttribute("uv"));
    const attr = (size) => {
      const a = new InstancedBufferAttribute(new Float32Array(count * size), size);
      a.setUsage(DynamicDrawUsage);
      return a;
    };
    const attrs = { iPos: attr(3), iSize: attr(2), iUv: attr(4), iAlpha: attr(1), iFlash: attr(1) };
    Object.entries(attrs).forEach(([k, a]) => g.setAttribute(k, a));
    g.instanceCount = count;
    return { g, attrs, count };
  };

  const spriteMat = material(SH.spriteFrag, SH.spriteVert, { uMap: { value: null } });

  const layers = LAYERS.map((layer, i) => {
    const order = 10 + (LAYERS.length - 1 - i) * 10;
    const frameMat = material(SH.frameFrag, SH.quadVert, {
      uSize: { value: new Vector2(1, 1) },
      uRadius: { value: 0.16 },
      uAlpha: { value: 0 },
      uTop: { value: rgb("accentDark") },
      uBottom: { value: rgb("mid") },
      uHair: { value: rgb("white") },
    });
    const frame = new Mesh(plane, frameMat);
    frame.renderOrder = order;

    const cardMat = material(SH.textureFrag, SH.quadVert, { uMap: { value: null }, uAlpha: { value: 0 } });
    const card = new Mesh(plane, cardMat);
    card.renderOrder = order + 1;

    // Atlas key for each slot (tiles and tokens are counted separately)
    let tileK = 0;
    let tokenK = 0;
    const slotCount = layer.tiles.length + (layer.tokens || []).length;
    const keys = [];
    for (let s = 0; s < slotCount; s++) {
      const isToken = s >= layer.tiles.length;
      keys.push(isToken ? `token-${i}-${tokenK++}` : `tile-${i}-${tileK++}`);
    }
    // Sockets, label, tiles, then chips (later instances draw on top)
    const sprites = instanced(slotCount * 2 + 1 + layer.chips.length);
    const spriteMesh = new Mesh(sprites.g, spriteMat);
    spriteMesh.frustumCulled = false;
    spriteMesh.renderOrder = order + 2;

    content.add(frame, card, spriteMesh);
    return { frame, frameMat, card, cardMat, sprites, keys };
  });

  // Payoff counter plate and the fold-away flash
  const plateMat = material(SH.textureFrag, SH.quadVert, { uMap: { value: null }, uAlpha: { value: 0 } });
  const plate = new Mesh(plane, plateMat);
  plate.renderOrder = 200;
  content.add(plate);

  const flash = instanced(1);
  const flashMesh = new Mesh(flash.g, spriteMat);
  flashMesh.frustumCulled = false;
  flashMesh.renderOrder = 201;
  scene.add(flashMesh); // outside "content" so it is not squashed

  // Draw (or redraw) every texture at the scale for this screen width
  const buildTextures = (force = false) => {
    const scale = window.innerWidth < 767 ? 1.5 : 2;
    if (!force && scale === texScale) return;
    texScale = scale;

    atlasTex?.dispose();
    atlas = painter.buildAtlas(scale);
    atlasTex = makeTexture(atlas.canvas);
    spriteMat.uniforms.uMap.value = atlasTex;

    layers.forEach((ly, i) => {
      cardTextures[i]?.dispose();
      cardSurfaces[i] = makeSurface(CARD_DP.w, CARD_DP.h, scale);
      cardTextures[i] = makeTexture(cardSurfaces[i].canvas);
      cardKeys[i] = null;
      ly.cardMat.uniforms.uMap.value = cardTextures[i];
    });

    plateTex?.dispose();
    plateSurface = makeSurface(PLATE_DP.w, PLATE_DP.h, scale);
    plateTex = makeTexture(plateSurface.canvas);
    plateKey = null;
    plateMat.uniforms.uMap.value = plateTex;
  };
  buildTextures(true);

  // ── Layout: CSS owns it, the scene measures the stage against the hero ─────
  let L = layout(0, 1.5);
  const measure = () => {
    const r = root.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const cw = Math.max(1, r.width);
    const ch = Math.max(1, r.height);
    const sx = s.left - r.left;
    const sy = s.top - r.top;
    const sw = Math.max(1, s.width);
    const sh = Math.max(1, s.height);
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 767 ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(cw, ch, false);

    camera.aspect = sw / sh;
    camera.setViewOffset(sw, sh, -sx, -sy, cw, ch);
    camera.updateProjectionMatrix();

    // Band in device px (origin bottom-left). Stacked: full width between the
    // stage's top and bottom. Desktop: from the stage's left edge rightwards.
    const F = FEATHER * dpr;
    shared.uFeather.value = F;
    if (window.innerWidth < 1025) {
      shared.uBand.value.set(-F, (ch - (sy + sh)) * dpr, cw * dpr + F, (ch - sy) * dpr);
    } else {
      shared.uBand.value.set((sx - 10) * dpr, -F, cw * dpr + F, (ch - Math.max(0, sy - 40)) * dpr);
    }

    backdropMat.uniforms.uRes.value.set(cw * dpr, ch * dpr);
    backdropMat.uniforms.uLift.value.set((sx + sw / 2) * dpr, (ch - sy - sh / 2) * dpr);
    backdropMat.uniforms.uGlow.value.set((sx + sw * 0.78) * dpr, (ch - sy - sh * 0.25) * dpr);

    L = layout(layoutBlend(sw, sh), sw / sh, sw);
    buildTextures();
  };

  // ── Applying one frame of story state ──────────────────────────────────────
  const writeSprite = (sp, n, key, pos, sx, sy, alpha, flashAmt = 0) => {
    const e = atlas.map[key];
    const { iPos, iSize, iUv, iAlpha, iFlash } = sp.attrs;
    iPos.array.set(pos, n * 3);
    iSize.array[n * 2] = e.w * sx;
    iSize.array[n * 2 + 1] = e.h * sy;
    iUv.array.set(e.uv, n * 4);
    iAlpha.array[n] = alpha;
    iFlash.array[n] = flashAmt;
  };
  const flush = (sp) => Object.values(sp.attrs).forEach((a) => (a.needsUpdate = true));

  let lastBeat = -1;
  const apply = (st) => {
    camera.position.set(...st.cam.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...st.cam.target);
    camera.rotateZ(st.cam.roll * D2R);
    shared.uGrey.value = st.grey;

    // Fold-away: squash the whole stack about its centre
    const { sx, sy, pivot, gone, flash: flashAmt } = st.crt;
    content.visible = !gone;
    content.scale.set(Math.max(sx, 1e-4), Math.max(sy, 1e-4), 1);
    content.position.set(pivot[0] * (1 - sx), pivot[1] * (1 - sy), 0);
    writeSprite(flash, 0, "flash", [pivot[0], pivot[1], pivot[2] + 0.1], 3.2, 3.2, flashAmt);
    flush(flash);

    st.layers.forEach((s, i) => {
      const ly = layers[i];

      ly.frame.visible = s.frame.alpha > 0.002;
      ly.frame.position.set(...s.frame.pos);
      ly.frame.scale.set(s.frame.w, s.frame.h, 1);
      ly.frameMat.uniforms.uSize.value.set(s.frame.w, s.frame.h);
      ly.frameMat.uniforms.uAlpha.value = s.frame.alpha;

      ly.card.visible = s.card.alpha > 0.002;
      ly.card.position.set(...s.card.pos);
      ly.card.scale.set(CARD.w * s.card.s, CARD.h * s.card.s, 1);
      ly.cardMat.uniforms.uAlpha.value = s.card.alpha;
      // Redraw only when the rounded build state changes
      const ui = { draw: Math.round(s.card.ui.draw * 40) / 40, fill: Math.round(s.card.ui.fill * 40) / 40 };
      const key = JSON.stringify(ui);
      if (key !== cardKeys[i]) {
        cardKeys[i] = key;
        painter.drawCard(cardSurfaces[i].ctx, i, ui, texScale);
        cardTextures[i].needsUpdate = true;
      }

      const sp = ly.sprites;
      let n = 0;
      s.slots.forEach((slot) => {
        const k = slot.kind === "token" ? "socket-token" : "socket-tile";
        writeSprite(sp, n++, k, slot.socket.pos, 1, 1, slot.socket.alpha);
      });
      writeSprite(sp, n++, `label-${i}`, s.label.pos, 1, 1, s.label.alpha);
      s.slots.forEach((slot, k) => {
        const t = slot.tile;
        writeSprite(sp, n++, ly.keys[k], t.pos, t.s, t.s, t.alpha, t.flash);
      });
      s.chips.forEach((c, k) => {
        writeSprite(sp, n++, `chip-${i}-${k}`, c.pos, c.sx, c.sy, c.alpha);
      });
      flush(sp);
    });

    // Counter plate, redrawn only when its value changes
    plate.visible = st.counter.alpha > 0.002;
    plate.position.set(...st.counter.pos);
    plate.scale.set(PLATE.w, PLATE.h, 1);
    plateMat.uniforms.uAlpha.value = st.counter.alpha;
    if (st.counter.value !== plateKey) {
      plateKey = st.counter.value;
      painter.drawCounter(plateSurface.ctx, st.counter.value, texScale);
      plateTex.needsUpdate = true;
    }
  };

  // ── Loop: runs only while playing, on screen and in a visible tab ─────────
  let time = reducedMotion ? BEATS[0].still : 0;
  let playing = !reducedMotion;
  let onScreen = true;
  let raf = 0;
  let last = 0;

  const render = () => {
    const st = storyAt(time, L);
    apply(st);
    renderer.render(scene, camera);
    const b = st.beat;
    if (b !== lastBeat) {
      lastBeat = b;
      onBeat?.(b);
    }
    const beat = BEATS[b];
    onProgress?.(b, Math.min(1, Math.max(0, (time - beat.start) / (beat.end - beat.start))));
  };

  const running = () => playing && onScreen && !document.hidden;
  const tick = (now) => {
    raf = 0;
    if (!running()) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    time = (time + dt) % LOOP;
    render();
    raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    if (!raf && running()) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    kick();
  });
  io.observe(root);
  const onVisibility = () => kick();
  document.addEventListener("visibilitychange", onVisibility);

  const ro = new ResizeObserver(() => {
    measure();
    render();
  });
  ro.observe(root);
  ro.observe(stage);

  // Redraw canvas text once late fonts arrive
  const onFonts = () => {
    painter = createPainter({ fonts, pal });
    buildTextures(true);
    render();
  };
  document.fonts?.addEventListener?.("loadingdone", onFonts);

  measure();
  render();
  kick();

  return {
    play() {
      playing = true;
      kick();
    },
    pause() {
      playing = false;
    },
    isPlaying: () => playing,
    // Step buttons: just after the camera arrives, or the still frame
    jumpTo(i) {
      time = reducedMotion ? BEATS[i].still : BEATS[i].jump;
      render();
    },
    // Exact time in real seconds, for previews and visual checks
    seek(t) {
      time = ((t % LOOP) + LOOP) % LOOP;
      render();
    },
    dispose() {
      playing = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.fonts?.removeEventListener?.("loadingdone", onFonts);
      atlasTex?.dispose();
      cardTextures.forEach((t) => t?.dispose());
      plateTex?.dispose();
      owned.forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
}
