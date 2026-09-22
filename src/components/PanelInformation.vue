<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";

import { Application, Container, Graphics, NoiseFilter, Text } from "pixi.js";

import { CRTFilter } from "pixi-filters/crt";
import { RGBSplitFilter } from "pixi-filters/rgb-split";
import { BulgePinchFilter } from "pixi-filters/bulge-pinch";

import coralFontUrl from "../assets/fonts/CoralPixels-Mono.ttf";
import Character from "./Character.vue";

const host = ref<HTMLDivElement | null>(null);

const characterParent = shallowRef<Container | null>(null);

const panelCanvas = shallowRef<HTMLCanvasElement | null>(null);

const characterX = ref(0);
const characterY = ref(0);
const characterSize = ref(0);

const screenWidth = ref(0);
const screenHeight = ref(0);

let app: Application | null = null;

let drawHandler: (() => void) | null = null;

onMounted(async () => {
  if (!host.value) return;

  /*
  ==========================
  FONT
  ==========================
  */

  if (!document.fonts.check('16px "Coral Pixels Local"')) {
    const coralFont = new FontFace(
      "Coral Pixels Local",
      `url("${coralFontUrl}")`,
    );

    const loadedFont = await coralFont.load();

    document.fonts.add(loadedFont);

    await document.fonts.ready;
  }

  /*
  ==========================
  PIXI
  ==========================
  */

  app = new Application();

  await app.init({
    resizeTo: host.value,

    background: "#050505",

    antialias: false,

    autoDensity: true,

    resolution: Math.min(window.devicePixelRatio, 2),
  });

  host.value.appendChild(app.canvas);

  /*
  ==========================
  SCENE
  ==========================
  */

  const scene = new Container();

  app.stage.addChild(scene);

  characterParent.value = scene;

  panelCanvas.value = app.canvas;

  /*
  ==========================
  BACKGROUND
  ==========================
  */

  const background = new Graphics();

  scene.addChild(background);

  /*
  ==========================
  PORTRAIT
  ==========================
  */

  const portrait = new Graphics();

  scene.addChild(portrait);

  /*
  ==========================
  NAME
  ==========================
  */

  const name = new Text({
    text: "Ben Jaafar Chedli",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 25,

      fill: "#ffffff",

      stroke: {
        color: "#BC4749",
        width: 2,
      },
    },
  });

  name.anchor.set(0.5);

  scene.addChild(name);

  /*
  ==========================
  STATUS TITLE
  ==========================
  */

  const statusTitle = new Text({
    text: "Status",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 20,

      fill: "#ffffff",
    },
  });

  scene.addChild(statusTitle);

  const statusLine = new Graphics();

  scene.addChild(statusLine);

  /*
  ==========================
  STATUS VALUE
  ==========================
  */

  const statusDot = new Graphics();

  scene.addChild(statusDot);

  const statusText = new Text({
    text: "Looking for a CDI",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 20,

      fill: "#ffffff",
    },
  });

  /*
  Le texte lui-même est centré.
  */

  statusText.anchor.set(0.5, 0);

  scene.addChild(statusText);

  /*
  ==========================
  ROLE
  ==========================
  */

  const roleTitle = new Text({
    text: "Role",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 20,

      fill: "#ffffff",
    },
  });

  scene.addChild(roleTitle);

  const roleLine = new Graphics();

  scene.addChild(roleLine);

  const roleText = new Text({
    text: "Developer - UI/UX Engineer",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 20,

      fill: "#ffffff",
    },
  });

  roleText.anchor.set(0.5, 0);

  scene.addChild(roleText);

  /*
  ==========================
  CONTACT
  ==========================
  */

  const contactTitle = new Text({
    text: "Contact me",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 18,

      fill: "#ffffff",
    },
  });

  scene.addChild(contactTitle);

  const contactLine = new Graphics();

  scene.addChild(contactLine);

  /*
  ==========================
  BUTTON
  ==========================
  */

  const contactButton = new Graphics();

  contactButton.eventMode = "static";

  contactButton.cursor = "pointer";

  scene.addChild(contactButton);

  const buttonText = new Text({
    text: "Formulaire",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 16,

      fill: "#050505",
    },
  });

  buttonText.anchor.set(0.5);

  scene.addChild(buttonText);

  contactButton.on("pointerdown", () => {
    console.log("CONTACT");
  });

  /*
  ==========================
  CRT FILTER
  ==========================
  */

  const crt = new CRTFilter({
    curvature: 0,

    lineWidth: 1,
    lineContrast: 0.5,

    noise: 0.05,
    noiseSize: 1,

    vignetting: 0,
    vignettingAlpha: 1,
    vignettingBlur: 0,
  });

  /*
  ==========================
  RGB SPLIT
  ==========================
  */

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
  TV DISTORTION
  ==========================
  */

  const bulge = new BulgePinchFilter({
    center: {
      x: 0.5,
      y: 0.5,
    },

    radius: 1000,

    strength: 0.12,
  });

  /*
  ==========================
  NOISE
  ==========================
  */

  const noise = new NoiseFilter({
    noise: 0.045,

    seed: Math.random(),
  });

  /*
  ==========================
  FILTERS
  ==========================
  */

  scene.filters = [bulge, crt, rgb, noise];

  /*
  ==========================
  DRAW
  ==========================
  */

  function draw() {
    if (!app) return;

    const width = app.screen.width;

    const height = app.screen.height;

    /*
    ==========================
    BACKGROUND
    ==========================
    */

    background.clear().rect(0, 0, width, height).fill("#050505");

    /*
    ==========================
    CONTENT WIDTH

    Toute la partie information
    fait 78% de la largeur.

    Puis on la centre réellement.
    ==========================
    */

    const contentWidth = width * 0.78;

    const contentX = (width - contentWidth) / 2;

    /*
    ==========================
    PORTRAIT
    ==========================
    */

    const portraitSize = Math.min(width * 0.62, 190);

    const portraitX = width / 2 - portraitSize / 2;

    const portraitY = height * 0.08;

    /*
==========================
CHARACTER POSITION
==========================
*/

    characterX.value = portraitX;

    characterY.value = portraitY;

    characterSize.value = portraitSize;

    screenWidth.value = width;

    screenHeight.value = height;

    portrait
      .clear()
      .roundRect(portraitX, portraitY, portraitSize, portraitSize, 18)
      .fill("#eeeeee")
      .stroke({
        color: "#BC4749",
        width: 3,
      });

    /*
    ==========================
    NAME
    ==========================
    */

    name.position.set(
      width / 2,

      portraitY + portraitSize + 35,
    );

    /*
    ==========================
    STATUS
    ==========================
    */

    const statusY = height * 0.48;

    statusTitle.position.set(contentX, statusY);

    const statusLineStart = contentX + statusTitle.width + 12;

    statusLine
      .clear()
      .rect(
        statusLineStart,

        statusY + 12,

        contentX + contentWidth - statusLineStart,

        2,
      )
      .fill("#BC4749");

    const statusTextY = statusY + 40;

    statusText.position.set(width / 2 + 7, statusTextY);

    const dotGap = 10;

    const dotRadius = 5;

    const statusTextLeft = statusText.x - statusText.width / 2;

    statusDot
      .clear()
      .circle(
        statusTextLeft - dotGap,

        statusTextY + statusText.height / 2,

        dotRadius,
      )
      .fill("#00ff38");

    /*
    ==========================
    ROLE
    ==========================
    */

    const roleY = statusY + 105;

    roleTitle.position.set(contentX, roleY);

    const roleLineStart = contentX + roleTitle.width + 12;

    roleLine
      .clear()
      .rect(
        roleLineStart,

        roleY + 12,

        contentX + contentWidth - roleLineStart,

        2,
      )
      .fill("#BC4749");

    /*
    Role centré
    */

    roleText.position.set(
      width / 2,

      roleY + 40,
    );

    /*
    ==========================
    CONTACT
    ==========================
    */

    const contactY = roleY + 105;

    contactTitle.position.set(contentX, contactY);

    const contactLineStart = contentX + contactTitle.width + 12;

    contactLine
      .clear()
      .rect(
        contactLineStart,

        contactY + 12,

        contentX + contentWidth - contactLineStart,

        2,
      )
      .fill("#BC4749");

    /*
    ==========================
    BUTTON
    ==========================
    */

    const buttonWidth = contentWidth;

    const buttonHeight = 48;

    /*
    IMPORTANT :

    position calculée par rapport
    au contentX.

    Donc parfaitement centré
    avec Status / Role / Contact.
    */

    const buttonX = contentX;

    const buttonY = contactY + 48;

    contactButton
      .clear()
      .roundRect(
        buttonX,

        buttonY,

        buttonWidth,

        buttonHeight,

        buttonHeight / 2,
      )
      .fill("#eeeeee")
      .stroke({
        color: "#ffffff",
        width: 2,
      });

    buttonText.position.set(
      width / 2,

      buttonY + buttonHeight / 2,
    );

    /*
    ==========================
    DISTORTION SIZE
    ==========================
    */

    bulge.radius = Math.max(width, height) * 0.9;
  }

  /*
  On garde la référence
  pour pouvoir retirer
  correctement l'event listener.
  */

  drawHandler = draw;

  draw();

  window.addEventListener("resize", draw);

  /*
  ==========================
  CRT LOOP
  ==========================
  */

  let time = 0;

  app.ticker.add((ticker) => {
    time += ticker.deltaTime;

    /*
      Animation du CRT
      */

    crt.time += 0.08 * ticker.deltaTime;

    crt.seed = Math.random();

    noise.seed = Math.random();

    /*
      Petite aberration
      chromatique animée
      */

    rgb.redX = -2 + Math.sin(time * 0.02) * 0.5;

    rgb.blueX = 2 + Math.sin(time * 0.025) * 0.5;
  });

  /*
  Aucun mouvement de souris ici.

  Le PanelInformation reste fixe.
  */
});

onBeforeUnmount(() => {
  /*
  ==========================
  CLEANUP
  ==========================
  */

  if (drawHandler) {
    window.removeEventListener("resize", drawHandler);
  }

  app?.destroy(true);

  app = null;
});
</script>

<template>
  <div class="panel-information">
    <div ref="host" class="pixi-host" />

    <Character
      :parent-container="characterParent"
      :canvas="panelCanvas"
      :screen-width="screenWidth"
      :screen-height="screenHeight"
      :x="characterX"
      :y="characterY"
      :size="characterSize"
    />
  </div>
</template>

<style scoped>
.panel-information {
  position: absolute;

  inset: 0;

  width: 100%;
  height: 100%;

  overflow: hidden;

  background: #050505;
}

.pixi-host {
  position: absolute;

  inset: 0;

  width: 100%;
  height: 100%;
}

.pixi-host :deep(canvas) {
  display: block;

  width: 100%;
  height: 100%;
}
</style>
