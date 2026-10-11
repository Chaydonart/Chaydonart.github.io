<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from "vue";

import {
  Application,
  Container,
  Graphics,
  NoiseFilter,
  Rectangle,
  Text,
} from "pixi.js";

import { CRTFilter } from "pixi-filters/crt";
import { RGBSplitFilter } from "pixi-filters/rgb-split";
import { BulgePinchFilter } from "pixi-filters/bulge-pinch";

import cvUrl from "../assets/cv/cdi-fullstack.pdf";
import { ensureCoralFont } from "../utils/coralFont";

import Character from "./Character.vue";
import { usePortfolioStore } from "../stores/portfolio";

const store = usePortfolioStore();

const EMAIL = "benjaafarchedli@gmail.com";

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

  await ensureCoralFont();

  let initialized = false;

  for (let attempt = 0; attempt < 3 && !initialized; attempt++) {
    const candidate = new Application();

    try {
      await candidate.init({
        preference: "webgl",
        resizeTo: host.value,
        background: "#050505",
        antialias: false,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio, 2),
      });

      app = candidate;
      initialized = true;
    } catch (error) {
      candidate.destroy(true);

      if (attempt === 2) {
        console.error("Unable to initialize the information panel", error);
      }
    }
  }

  if (!app) return;

  host.value.appendChild(app.canvas);

  const scene = new Container();

  scene.sortableChildren = true;

  app.stage.addChild(scene);

  panelCanvas.value = app.canvas;

  const characterLayer = new Container();

  characterLayer.zIndex = 10;

  scene.addChild(characterLayer);

  characterParent.value = characterLayer;

  const background = new Graphics();

  background.zIndex = 0;

  scene.addChild(background);

  const portrait = new Graphics();

  portrait.zIndex = 1;

  scene.addChild(portrait);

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

  name.zIndex = 20;

  scene.addChild(name);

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

  statusText.anchor.set(0.5);

  scene.addChild(statusText);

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

      align: "center",

      wordWrap: true,
    },
  });

  roleText.anchor.set(0.5);

  scene.addChild(roleText);

  const cvTitle = new Text({
    text: "Get my CV",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 18,

      fill: "#ffffff",
    },
  });

  scene.addChild(cvTitle);

  const cvLine = new Graphics();

  scene.addChild(cvLine);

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

  function createButton(label: string) {
    const container = new Container();

    container.eventMode = "static";

    container.cursor = "pointer";

    const graphics = new Graphics();

    const text = new Text({
      text: label,

      style: {
        fontFamily: "Coral Pixels Local",

        fontSize: 16,

        fill: "#050505",
      },
    });

    text.anchor.set(0.5);

    text.eventMode = "none";

    container.addChild(graphics);

    container.addChild(text);

    scene.addChild(container);

    return {
      container,
      graphics,
      text,
      hovered: false,
      width: 0,
      height: 0,
    };
  }

  const cvButton = createButton("Download");

  const contactButton = createButton("Email me");

  function redrawButton(button: ReturnType<typeof createButton>) {
    button.graphics
      .clear()
      .roundRect(
        0,
        0,

        button.width,
        button.height,

        button.height / 2,
      )
      .fill(button.hovered ? "#BC4749" : "#eeeeee")
      .stroke({
        color: "#ffffff",

        width: button.hovered ? 3 : 2,
      });

    button.text.style.fill = button.hovered ? "#ffffff" : "#050505";

    button.text.position.set(button.width / 2, button.height / 2);

    button.container.hitArea = new Rectangle(
      0,
      0,

      button.width,
      button.height,
    );
  }

  function setupHover(button: ReturnType<typeof createButton>) {
    button.container.on("pointerover", () => {
      button.hovered = true;

      redrawButton(button);
    });

    button.container.on("pointerout", () => {
      button.hovered = false;

      redrawButton(button);
    });
  }

  setupHover(cvButton);

  setupHover(contactButton);

  cvButton.container.on("pointertap", () => {
    const link = document.createElement("a");

    link.href = cvUrl;

    link.download = "Chedli-Ben-Jaafar-CV.pdf";

    document.body.appendChild(link);

    link.click();

    link.remove();
  });

  contactButton.container.on("pointertap", () => {
    const subject = encodeURIComponent("Contact depuis votre portfolio");

    const body = encodeURIComponent("Bonjour Chedli,\n\n");

    const gmailUrl =
      `https://mail.google.com/mail/?view=cm&fs=1` +
      `&to=${encodeURIComponent(EMAIL)}` +
      `&su=${subject}` +
      `&body=${body}`;

    window.open(gmailUrl, "_blank");
  });

  const crt = new CRTFilter({
    curvature: 1,

    lineWidth: 1,

    lineContrast: 0.5,

    noise: 0.05,

    noiseSize: 1,

    vignetting: 0,

    vignettingAlpha: 1,

    vignettingBlur: 0,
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

    strength: 0,
  });

  const noise = new NoiseFilter({
    noise: 0.045,

    seed: Math.random(),
  });

  scene.filters = [bulge, crt, rgb, noise];

  function drawTitleLine(
    title: Text,
    line: Graphics,

    y: number,

    contentX: number,
    contentWidth: number,
  ) {
    title.position.set(contentX, y);

    const lineStart = contentX + title.width + 12;

    const lineY = y + title.height / 2;

    line
      .clear()
      .rect(
        lineStart,

        lineY,

        contentX + contentWidth - lineStart,

        2,
      )
      .fill("#BC4749");
  }

  function draw() {
    if (!app) return;

    const width = app.screen.width;

    const height = app.screen.height;

    const uiScale = Math.max(0.45, Math.min(1, width / 360, height / 700));

    name.style.fontSize = 25 * uiScale;
    statusTitle.style.fontSize = 20 * uiScale;
    statusText.style.fontSize = 20 * uiScale;
    roleTitle.style.fontSize = 20 * uiScale;
    roleText.style.fontSize = 20 * uiScale;
    cvTitle.style.fontSize = 18 * uiScale;
    contactTitle.style.fontSize = 18 * uiScale;
    cvButton.text.style.fontSize = 16 * uiScale;
    contactButton.text.style.fontSize = 16 * uiScale;

    background.clear().rect(0, 0, width, height).fill("#050505");

    const contentWidth = width * 0.88;

    const contentX = (width - contentWidth) / 2;

    const portraitSize = Math.min(width * 0.72, height * 0.32, 190);

    const portraitX = width / 2 - portraitSize / 2;

    const portraitY = height * 0.08;

    characterX.value = portraitX;

    characterY.value = portraitY;

    characterSize.value = portraitSize;

    screenWidth.value = width;

    screenHeight.value = height;

    portrait
      .clear()
      .roundRect(
        portraitX,
        portraitY,

        portraitSize,
        portraitSize,

        18,
      )
      .fill("#eeeeee")
      .stroke({
        color: "#BC4749",

        width: 3,
      });

    name.position.set(
      width / 2,

      portraitY + portraitSize + 24 * uiScale,
    );

    roleText.style.wordWrapWidth = contentWidth;

    const nameBottom = name.y + name.height / 2;

    const infoTop = nameBottom + 18 * uiScale;

    const infoBottom = height - 8;

    const categories = ["status", "role", "cv", "contact"];

    const categoryHeight = (infoBottom - infoTop) / categories.length;

    function categoryY(index: number) {
      return infoTop + categoryHeight * index;
    }

    function categoryBottom(index: number) {
      return infoTop + categoryHeight * (index + 1);
    }

    function contentCenter(
      index: number,

      titleHeight: number,
    ) {
      const top = categoryY(index) + titleHeight;

      const bottom = categoryBottom(index);

      return top + (bottom - top) / 2;
    }

    const statusY = categoryY(0);

    drawTitleLine(
      statusTitle,
      statusLine,

      statusY,

      contentX,
      contentWidth,
    );

    const statusCenter = contentCenter(0, statusTitle.height);

    statusText.position.set(
      width / 2 + 7,

      statusCenter,
    );

    const dotGap = 10;

    const statusTextLeft = statusText.x - statusText.width / 2;

    statusDot
      .clear()
      .circle(
        statusTextLeft - dotGap,

        statusCenter,

        5,
      )
      .fill("#00ff38");

    const roleY = categoryY(1);

    drawTitleLine(
      roleTitle,
      roleLine,

      roleY,

      contentX,
      contentWidth,
    );

    const roleCenter = contentCenter(1, roleTitle.height);

    roleText.position.set(
      width / 2,

      roleCenter,
    );

    const cvY = categoryY(2);

    drawTitleLine(
      cvTitle,
      cvLine,

      cvY,

      contentX,
      contentWidth,
    );

    const cvCenter = contentCenter(2, cvTitle.height);

    cvButton.width = contentWidth;

    cvButton.height = Math.max(22, 44 * uiScale);

    cvButton.container.position.set(
      contentX,

      cvCenter - cvButton.height / 2,
    );

    redrawButton(cvButton);

    const contactY = categoryY(3);

    drawTitleLine(
      contactTitle,
      contactLine,

      contactY,

      contentX,
      contentWidth,
    );

    const contactCenter = contentCenter(3, contactTitle.height);

    contactButton.width = contentWidth;

    contactButton.height = Math.max(22, 44 * uiScale);

    contactButton.container.position.set(
      contentX,

      contactCenter - contactButton.height / 2,
    );

    redrawButton(contactButton);

    bulge.radius = Math.max(width, height) * 0.9;
  }

  drawHandler = draw;

  draw();

  window.addEventListener("resize", draw);

  let time = 0;

  app.ticker.add((ticker) => {
    time += ticker.deltaTime;

    crt.time += 0.08 * ticker.deltaTime;

    crt.seed = Math.random();

    noise.seed = Math.random();
    rgb.redX = -0.35 + Math.sin(time * 0.02) * 0.08;

    rgb.blueX = 0.35 + Math.sin(time * 0.025) * 0.08;
  });

  await nextTick();

  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });

  store.setPanelReady(true);
});

onBeforeUnmount(() => {
  if (drawHandler) {
    window.removeEventListener("resize", drawHandler);
  }

  characterParent.value = null;

  panelCanvas.value = null;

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
