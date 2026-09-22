<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import coralFontUrl from "../assets/fonts/CoralPixels-Mono.ttf";

import { Application, Container, Graphics, NoiseFilter, Text } from "pixi.js";

import { CRTFilter } from "pixi-filters/crt";
import { RGBSplitFilter } from "pixi-filters/rgb-split";
import { BulgePinchFilter } from "pixi-filters/bulge-pinch";
import { usePortfolioStore } from "../stores/portfolio";
import { soundManager } from "../audio/SoundManager";

const store = usePortfolioStore();

const host = ref<HTMLDivElement | null>(null);
let app: Application | null = null;

function enterSite() {
  store.enterWebsite();
}
function handleKeyDown(event: KeyboardEvent) {
  if (event.key === "Enter") {
    store.enterWebsite();
  }
}

onMounted(async () => {
  if (!host.value) return;

  soundManager.startStatic();

  const coralFont = new FontFace(
    "Coral Pixels Local",
    `url("${coralFontUrl}")`,
  );

  const loadedFont = await coralFont.load();

  document.fonts.add(loadedFont);

  await document.fonts.ready;

  app = new Application();

  await app.init({
    resizeTo: host.value,
    background: "#000000",
    antialias: false,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio, 2),
  });

  host.value.appendChild(app.canvas);

  window.addEventListener("keydown", handleKeyDown);

  host.value.addEventListener("pointerdown", enterSite);

  /*
  ==========================
  SCENE
  ==========================
  */

  const scene = new Container();

  app.stage.addChild(scene);

  /*
  ==========================
  BACKGROUND
  ==========================
  */

  const background = new Graphics();

  scene.addChild(background);

  /*
  ==========================
  TV CONTAINER MOUSE
  ==========================
  */

  const tvContainer = new Container();
  scene.addChild(tvContainer);

  /*
  ==========================
  PANNEAU CENTRAL
  ==========================
  */

  const panel = new Graphics();

  tvContainer.addChild(panel);
  /*
  ==========================
  TEXTE
  ==========================
  */

  const title = new Text({
    text: "Welcome to my website !",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 55,

      fill: "#BC4749",

      stroke: {
        color: "#ffffff",
        width: 10,
      },
    },
  });

  title.anchor.set(0.5);

  tvContainer.addChild(title);

  const subtitle = new Text({
    text: "Press enter to enter the site !",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 25,

      fill: "#BC4749",

      stroke: {
        color: "#ffffff",
        width: 5,
      },
    },
  });

  subtitle.anchor.set(0.5);

  tvContainer.addChild(subtitle);

  const signature = new Text({
    text: "By Ben Jaafar Chedli",

    style: {
      fontFamily: "Coral Pixels Local",
      fontSize: 16,

      fill: "#ffffff",

      stroke: {
        color: "#BC4749",
        width: 2,
      },
    },
  });

  signature.anchor.set(1, 1);

  scene.addChild(signature);

  const arrow = new Text({
    text: "▼",

    style: {
      fontFamily: "monospace",
      fontSize: 25,

      fill: "#ffffff",

      stroke: {
        color: "#b94450",
        width: 3,
      },
    },
  });

  arrow.anchor.set(0.5);

  tvContainer.addChild(arrow);

  /*
  ==========================
  CRT FILTER
  ==========================
  */

  const crt = new CRTFilter({
    curvature: 20,

    lineWidth: 2,
    lineContrast: 0.5,

    noise: 0.1,
    noiseSize: 1.5,

    vignetting: 0.25,
    vignettingAlpha: 0.8,
    vignettingBlur: 0.4,
  });

  const rgb = new RGBSplitFilter({
    red: {
      x: -5,
      y: 0,
    },

    green: {
      x: 0,
      y: 0,
    },

    blue: {
      x: 5,
      y: 0,
    },
  });

  /*
  ==========================
  DEFORMATION TV
  ==========================
  */

  const bulge = new BulgePinchFilter({
    center: {
      x: 0.5,
      y: 0.5,
    },

    radius: 1000,

    strength: 0.25,
  });

  /*
  ==========================
  BRUIT ANALOGIQUE
  ==========================
  */

  const noise = new NoiseFilter({
    noise: 0.045,
    seed: Math.random(),
  });

  scene.filters = [bulge, crt, rgb, noise];

  /*
  ==========================
  RESPONSIVE
  ==========================
  */

  function draw() {
    if (!app) return;

    const width = app.screen.width;
    const height = app.screen.height;

    background.clear().rect(0, 0, width, height).fill("#050505");

    /*
    même proportion que ton Figma
    */

    const panelWidth = width * 0.58;

    const panelHeight = height * 0.75;

    const panelX = width / 2 - panelWidth / 2;

    const panelY = height / 2 - panelHeight / 2;

    panel
      .clear()
      .roundRect(-panelWidth / 2, -panelHeight / 2, panelWidth, panelHeight, 20)
      .fill("#386641");

    title.position.set(0, -20);

    subtitle.position.set(0, 30);

    signature.position.set(width - 150, height - 80);

    arrow.position.set(0, 65);

    tvContainer.position.set(width / 2, height / 2);

    //La déformation doit englober  tout l'écran.
    bulge.radius = Math.max(width, height) * 0.9;
  }

  draw();

  window.addEventListener("resize", draw);

  /*
  ==========================
  ANIMATION CRT
  ==========================
  */

  let time = 0;
  let targetX = 0;
  let targetY = 0;

  let cameraX = 0;
  let cameraY = 0;

  const maxMoveX = 22;
  const maxMoveY = 15;

  function handleMouseMove(event: PointerEvent) {
    if (!app) return;

    const width = app.screen.width;
    const height = app.screen.height;

    // -1 à gauche / +1 à droite
    const normalizedX = (event.clientX / width) * 2 - 1;

    // -1 en haut / +1 en bas
    const normalizedY = (event.clientY / height) * 2 - 1;

    targetX = normalizedX * maxMoveX;
    targetY = normalizedY * maxMoveY;
  }

  function handleMouseLeave() {
    targetX = 0;
    targetY = 0;
  }

  window.addEventListener("pointermove", handleMouseMove);

  document.addEventListener("mouseleave", handleMouseLeave);
  app.ticker.add((ticker) => {
    time += ticker.deltaTime;

    crt.time += 0.08 * ticker.deltaTime;

    crt.seed = Math.random();
    noise.seed = Math.random();

    rgb.redX = -2 + Math.sin(time * 0.02) * 0.5;

    rgb.blueX = 2 + Math.sin(time * 0.025) * 0.5;

    /*
  ==========================
  CAMERA / PARALLAX
  ==========================
  */

    cameraX += (targetX - cameraX) * 0.08;

    cameraY += (targetY - cameraY) * 0.08;

    tvContainer.position.set(
      app.screen.width / 2 + cameraX,
      app.screen.height / 2 + cameraY,
    );

    arrow.y = 60 + Math.sin(time * 0.06) * 4;
  });
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeyDown);

  host.value?.removeEventListener("pointerdown", enterSite);

  app?.destroy(true);

  app = null;
});
</script>

<template>
  <div ref="host" class="crt-screen" />
</template>

<style scoped>
.crt-screen {
  position: fixed;
  inset: 0;

  width: 100vw;
  height: 100vh;

  background: black;

  overflow: hidden;
}

.crt-screen :deep(canvas) {
  display: block;

  width: 100%;
  height: 100%;
}
</style>
