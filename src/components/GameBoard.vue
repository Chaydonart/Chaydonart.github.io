<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { watch } from "vue";
import { usePortfolioStore } from "../stores/portfolio";

import { Application, Container, Graphics, NoiseFilter, Text } from "pixi.js";
import { CRTFilter } from "pixi-filters/crt";
import { RGBSplitFilter } from "pixi-filters/rgb-split";
import { BulgePinchFilter } from "pixi-filters/bulge-pinch";

import coralFontUrl from "../assets/fonts/CoralPixels-Mono.ttf";

import CardHandler from "./CardHandler.vue";
import DrawPile from "./DrawPile.vue";
import ProjectInfo from "./ProjectInfo.vue";
import ContentDisplay from "./ContentDisplay.vue";

const handY = ref(0);

const host = ref<HTMLDivElement | null>(null);

const store = usePortfolioStore();

const cardLayer = shallowRef<Container | null>(null);

const handCenterX = ref(0);
const drawPileX = ref(0);

const projectInfoLayer = shallowRef<Container | null>(null);

const gameHeight = ref(0);
const gameWidth = ref(0);

const displayLayer = shallowRef<Container | null>(null);

let app: Application | null = null;

let drawHandler: (() => void) | null = null;

let mouseMoveHandler: ((event: PointerEvent) => void) | null = null;

onMounted(async () => {
  if (!host.value) return;

  //font
  const coralFont = new FontFace(
    "Coral Pixels Local",
    `url("${coralFontUrl}")`,
  );

  const loadedFont = await coralFont.load();

  document.fonts.add(loadedFont);

  await document.fonts.ready;

  //pixi filters
  app = new Application();

  await app.init({
    resizeTo: host.value,

    backgroundAlpha: 0,

    antialias: false,

    autoDensity: true,

    resolution: Math.min(window.devicePixelRatio, 2),
  });

  host.value.appendChild(app.canvas);

  //scene
  const scene = new Container();
  scene.sortableChildren = true;
  app.stage.addChild(scene);

  //overlay
  const displayScene = new Container();
  displayScene.sortableChildren = true;
  displayScene.zIndex = 9999;
  app.stage.addChild(displayScene);
  displayLayer.value = displayScene;

  const displayCRT = new CRTFilter({
    curvature: 2,

    lineWidth: 1,

    lineContrast: 0.15,

    noise: 0.02,

    noiseSize: 1,

    vignetting: 0.05,

    vignettingAlpha: 0.2,

    vignettingBlur: 0.2,
  });

  const displayRGB = new RGBSplitFilter({
    red: {
      x: -1,
      y: 0,
    },

    green: {
      x: 0,
      y: 0,
    },

    blue: {
      x: 1,
      y: 0,
    },
  });

  displayScene.filters = [displayCRT, displayRGB];

  //green background
  const board = new Graphics();

  board.zIndex = 0;

  scene.addChild(board);

  //texts
  const selectText = new Text({
    text: "Select a card",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 60,

      fill: "#102315",
    },
  });

  selectText.anchor.set(0.5);

  selectText.zIndex = 10;

  scene.addChild(selectText);

  watch(
    () => store.selectedProject,
    (selectedProject) => {
      selectText.visible = selectedProject === null;
    },
    {
      immediate: true,
    },
  );

  /* card layer

  Toutes les cartes seront ajoutées ici par CardHandler.
  Comme ce Container appartient à "scene", les cartes prennent  automatiquement tous les filtres CRT.
  */

  const cardsContainer = new Container();

  cardsContainer.sortableChildren = true;

  cardsContainer.zIndex = 20;

  scene.addChild(cardsContainer);

  cardLayer.value = cardsContainer;

  const infoContainer = new Container();

  infoContainer.zIndex = 15;

  scene.addChild(infoContainer);

  projectInfoLayer.value = infoContainer;

  //filters
  const crt = new CRTFilter({
    curvature: 8,

    lineWidth: 1,
    lineContrast: 0.5,

    noise: 0.0,
    noiseSize: 0.5,

    vignetting: 0.18,
    vignettingAlpha: 0.7,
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

  const bulge = new BulgePinchFilter({
    center: {
      x: 0.5,
      y: 0.5,
    },

    radius: 1000,

    strength: 0.12,
  });

  const noise = new NoiseFilter({
    noise: 0.0,

    seed: Math.random(),
  });

  /*
  IMPORTANT :

  Les cartes sont dans scene,
  donc elles prennent également
  TOUS ces filtres.
  */

  scene.filters = [bulge, crt, rgb, noise];

  function draw() {
    if (!app) return;

    const width = app.screen.width;
    const height = app.screen.height;

    gameHeight.value = height;
    gameWidth.value = width;

    board.clear().roundRect(0, 0, width, height, 25).fill(store.gameboardColor);
    watch(
      () => store.gameboardColor,

      () => {
        draw();
      },
    );
    // select a card
    selectText.position.set(width / 2, height * 0.42);

    /*
    ==========================
    HAND / CARDS
    ==========================

    L'origine du CardHandler
    est placée au centre-bas.

    CardHandler positionnera ensuite
    chaque carte autour de x = 0.
    */

    cardsContainer.position.set(width / 2, height / 2 - 15);

    handY.value = height / 2 - 125;

    const HAND_WIDTH = 650;
    const DRAW_PILE_WIDTH = 100;
    const DRAW_PILE_GAP = 45;

    handCenterX.value = -(DRAW_PILE_WIDTH + DRAW_PILE_GAP) / 2;

    drawPileX.value =
      handCenterX.value + HAND_WIDTH / 2 + DRAW_PILE_GAP + DRAW_PILE_WIDTH / 2;

    infoContainer.position.set(width / 2, height / 2);

    /*
    ==========================
    DISTORTION SIZE
    ==========================
    */

    bulge.radius = Math.max(width, height) * 0.9;
  }

  drawHandler = draw;

  draw();

  window.addEventListener("resize", draw);

  /*
  ==========================
  PARALLAX
  ==========================
  */

  let targetX = 0;
  let targetY = 0;

  let cameraX = 0;
  let cameraY = 0;

  let time = 0;

  const maxMoveX = 10;
  const maxMoveY = 8;

  function handleMouseMove(event: PointerEvent) {
    if (!app || !host.value) {
      return;
    }

    const rect = host.value.getBoundingClientRect();

    const normalizedX = ((event.clientX - rect.left) / rect.width) * 2 - 1;

    const normalizedY = ((event.clientY - rect.top) / rect.height) * 2 - 1;

    targetX = normalizedX * maxMoveX;

    targetY = normalizedY * maxMoveY;
  }

  mouseMoveHandler = handleMouseMove;

  window.addEventListener("pointermove", handleMouseMove);

  /*
  ==========================
  LOOP
  ==========================
  */

  app.ticker.add((ticker) => {
    time += ticker.deltaTime;

    /*
      ==========================
      CRT
      ==========================
      */

    crt.time += 0.08 * ticker.deltaTime;

    crt.seed = Math.random();

    noise.seed = Math.random();

    rgb.redX = -2 + Math.sin(time * 0.02) * 0.5;

    rgb.blueX = 2 + Math.sin(time * 0.025) * 0.5;

    displayCRT.time += 0.03 * ticker.deltaTime;

    /*
      ==========================
      PARALLAX
      ==========================
      */

    cameraX += (targetX - cameraX) * 0.06;

    cameraY += (targetY - cameraY) * 0.06;

    /*
      Toute la scène bouge :

      - background
      - title
      - cartes

      Donc les cartes suivent
      naturellement la caméra.
      */

    scene.position.set(cameraX, cameraY);
  });

  await nextTick();

  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });

  store.setGameBoardReady(true);
});

onBeforeUnmount(() => {
  if (drawHandler) {
    window.removeEventListener("resize", drawHandler);
  }

  if (mouseMoveHandler) {
    window.removeEventListener("pointermove", mouseMoveHandler);
  }

  cardLayer.value = null;
  projectInfoLayer.value = null;

  app?.destroy(true);

  app = null;
});
</script>

<template>
  <div class="game-board">
    <div ref="host" class="pixi-host" />
    <CardHandler
      :parent-container="cardLayer"
      :hand-y="handY"
      :center-x="handCenterX"
    />

    <DrawPile :parent-container="cardLayer" :x="drawPileX" :y="handY" />

    <ProjectInfo
      :parent-container="projectInfoLayer"
      :project-id="store.selectedProject?.id ?? null"
      :hand-y="handY"
      :game-height="gameHeight"
      :game-width="gameWidth"
    />

    <ContentDisplay
      :parent-container="displayLayer"
      :game-width="gameWidth"
      :game-height="gameHeight"
    />
  </div>
</template>

<style scoped>
.game-board {
  position: absolute;

  inset: 0;

  width: 100%;
  height: 100%;

  overflow: hidden;
}

.pixi-host {
  position: absolute;

  inset: 0;

  width: 100%;
  height: 100%;

  overflow: hidden;
}

.pixi-host :deep(canvas) {
  display: block;

  width: 100%;
  height: 100%;
}
</style>
