<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";

import { Assets, Container, Graphics, Sprite, Text } from "pixi.js";

import { usePortfolioStore } from "../stores/portfolio";

import { soundManager } from "../audio/SoundManager";

const props = defineProps<{
  parentContainer: Container | null;

  gameWidth: number;
  gameHeight: number;
}>();

const store = usePortfolioStore();

let root: Container | null = null;

let overlay: Graphics | null = null;

let card: Container | null = null;

let animationFrame: number | null = null;

let renderVersion = 0;

let currentY = 0;

let currentScale = 0.8;

let currentAlpha = 0;

let cardZoom = 1;

let targetCardZoom = 1;

let isZoomed = false;

const IMAGE_ZOOM_SCALE = 1.75;

function drawPixelRect(
  graphics: Graphics,

  x: number,
  y: number,

  width: number,
  height: number,

  step: number,

  color: string,
) {
  graphics
    .moveTo(x + step * 2, y)

    .lineTo(x + width - step * 2, y)

    .lineTo(x + width - step, y + step)

    .lineTo(x + width, y + step * 2)

    .lineTo(x + width, y + height - step * 2)

    .lineTo(x + width - step, y + height - step)

    .lineTo(x + width - step * 2, y + height)

    .lineTo(x + step * 2, y + height)

    .lineTo(x + step, y + height - step)

    .lineTo(x, y + height - step * 2)

    .lineTo(x, y + step * 2)

    .lineTo(x + step, y + step)

    .closePath()

    .fill(color);
}

function ensureRoot() {
  if (!props.parentContainer) {
    return;
  }

  if (!root) {
    root = new Container();

    root.visible = false;

    root.sortableChildren = true;
  }

  if (root.parent !== props.parentContainer) {
    props.parentContainer.addChild(root);
  }
}

async function render() {
  const version = ++renderVersion;

  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);

    animationFrame = null;
  }

  if (!root || !store.displayedContent) {
    if (root) {
      root.visible = false;
    }

    card = null;

    overlay = null;

    return;
  }

  root.visible = true;

  card = null;

  overlay = null;

  root.removeChildren().forEach((child) => {
    child.destroy({
      children: true,
    });
  });

  const content = store.displayedContent;

  cardZoom = 1;

  targetCardZoom = 1;

  isZoomed = false;

  overlay = new Graphics();

  overlay
    .rect(
      0,
      0,

      props.gameWidth,
      props.gameHeight,
    )
    .fill({
      color: "#000000",

      alpha: 0.42,
    });

  overlay.eventMode = "static";

  overlay.on(
    "pointertap",

    () => {
      store.closeContent();
    },
  );

  root.addChild(overlay);

  const displayCard = new Container();

  card = displayCard;

  displayCard.eventMode = "static";

  displayCard.sortableChildren = true;

  root.addChild(displayCard);

  const baseWidth = content.type === "text" ? 430 : 620;
  const baseHeight = content.type === "text" ? 520 : 430;
  const widthRatio = props.gameWidth < 500 ? 0.76 : 0.88;
  const displayScale = Math.min(
    1,
    (props.gameWidth * widthRatio) / baseWidth,
    (props.gameHeight * 0.82) / baseHeight,
  );
  const width = baseWidth * displayScale;
  const height = baseHeight * displayScale;
  const fontScale = Math.max(0.55, displayScale);
  const imageZoomScale = Math.min(
    IMAGE_ZOOM_SCALE,
    Math.max(1.25, props.gameWidth / 500),
  );

  const shape = new Graphics();

  shape.zIndex = 0;

  const strokeColor = store.selectedProject?.titleStrokeColor ?? "#000000";

  drawPixelRect(
    shape,

    -width / 2,
    -height / 2,

    width,
    height,

    8,

    strokeColor,
  );

  drawPixelRect(
    shape,

    -width / 2 + 7,
    -height / 2 + 7,

    width - 14,
    height - 14,

    8,

    "#eeeeee",
  );

  displayCard.addChild(shape);

  displayCard.on(
    "pointertap",

    (event) => {
      event.stopPropagation();

      if (content.type !== "image") {
        return;
      }

      isZoomed = !isZoomed;

      if (isZoomed) {
        targetCardZoom = imageZoomScale;

        displayCard.cursor = "zoom-out";

        soundManager.play("zoom");
      } else {
        targetCardZoom = 1;

        displayCard.cursor = "zoom-in";

        soundManager.play("zoomOut");
      }
    },
  );

  if (content.type === "image") {
    displayCard.cursor = "zoom-in";
  }

  const closeButton = new Container();

  closeButton.eventMode = "static";

  closeButton.cursor = "pointer";

  closeButton.zIndex = 100;

  const closeHitArea = new Graphics();

  closeHitArea
    .rect(
      -24 * fontScale,
      -24 * fontScale,

      48 * fontScale,
      48 * fontScale,
    )
    .fill({
      color: "#000000",

      alpha: 0,
    });

  closeButton.addChild(closeHitArea);

  const closeText = new Text({
    text: "×",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 45 * fontScale,

      fill: strokeColor,
    },
  });

  closeText.anchor.set(0.5);

  closeText.position.set(0, -2);

  closeButton.addChild(closeText);

  closeButton.position.set(
    width / 2 - 30 * fontScale,

    -height / 2 + 30 * fontScale,
  );

  closeButton.on(
    "pointertap",

    (event) => {
      event.stopPropagation();

      store.closeContent();
    },
  );

  displayCard.addChild(closeButton);

  if (content.type === "text") {
    const title = new Text({
      text: content.title,

      style: {
        fontFamily: "Coral Pixels Local",

        fontSize: 32 * fontScale,

        fill: "#000000",

        align: "center",

        wordWrap: true,

        wordWrapWidth: width - 70 * fontScale,
      },
    });

    title.anchor.set(0.5, 0);

    title.position.set(
      0,

      -height / 2 + 35 * fontScale,
    );

    title.zIndex = 10;

    displayCard.addChild(title);
  }

  if (content.type === "text") {
    const text = new Text({
      text: content.text ?? "",

      style: {
        fontFamily: "Coral Pixels Local",

        fontSize: 20 * fontScale,

        fill: "#000000",

        align: "center",

        wordWrap: true,

        wordWrapWidth: width - 50 * fontScale,

        lineHeight: 28 * fontScale,
      },
    });

    text.anchor.set(0.5);

    text.position.set(0, 30 * fontScale);

    text.zIndex = 10;

    displayCard.addChild(text);
  }

  if (content.type === "image" && content.image) {
    const texture = await Assets.load(content.image);

    if (
      version !== renderVersion ||
      card !== displayCard ||
      !displayCard.parent
    ) {
      return;
    }

    const sprite = new Sprite(texture);

    sprite.anchor.set(0.5);

    const padding = 25 * fontScale;

    const maxWidth = width - padding * 2;

    const maxHeight = height - padding * 2;

    const scale = Math.min(
      maxWidth / texture.width,

      maxHeight / texture.height,
    );

    sprite.scale.set(scale);

    sprite.position.set(0, 0);

    sprite.zIndex = 10;

    sprite.eventMode = "none";

    displayCard.addChild(sprite);
  }

  if (content.type === "video" && content.video) {
    try {
      const texture = await Assets.load({
        src: content.video,

        data: {
          autoPlay: true,
          loop: true,
          muted: true,
          playsinline: true,
          preload: true,
          updateFPS: 10,
        },
      });

      texture.source.scaleMode = "linear";

      if (
        version !== renderVersion ||
        card !== displayCard ||
        !displayCard.parent
      ) {
        return;
      }

      const sprite = new Sprite(texture);

      sprite.anchor.set(0.5);

      const padding = 25 * fontScale;

      const maxWidth = width - padding * 2;

      const maxHeight = height - padding * 2;

      const scale = Math.min(
        maxWidth / texture.width,

        maxHeight / texture.height,
      );

      sprite.scale.set(scale);

      sprite.position.set(0, 0);

      sprite.zIndex = 10;

      sprite.eventMode = "none";

      displayCard.addChild(sprite);
    } catch (error) {
      console.error("Unable to load video:", content.video, error);
    }
  }

  currentY = props.gameHeight + height;

  currentScale = 0.75;

  currentAlpha = 0;

  cardZoom = 1;

  targetCardZoom = 1;

  isZoomed = false;

  if (content.type === "image") {
    displayCard.cursor = "zoom-in";
  }

  animate();
}

function animate() {
  if (!card || !root) {
    return;
  }

  const targetX = props.gameWidth / 2;

  const targetY = props.gameHeight / 2;

  currentY += (targetY - currentY) * 0.12;

  currentScale += (1 - currentScale) * 0.12;

  currentAlpha += (1 - currentAlpha) * 0.15;

  cardZoom += (targetCardZoom - cardZoom) * 0.14;

  card.position.set(targetX, currentY);

  card.scale.set(currentScale * cardZoom);

  card.alpha = currentAlpha;

  animationFrame = requestAnimationFrame(animate);
}

onMounted(() => {
  ensureRoot();

  render();
});

watch(
  [
    () => props.parentContainer,

    () => store.displayedContent,

    () => props.gameWidth,

    () => props.gameHeight,
  ],

  () => {
    ensureRoot();

    render();
  },

  {
    deep: true,

    immediate: true,
  },
);

onBeforeUnmount(() => {
  renderVersion++;

  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);

    animationFrame = null;
  }

  card = null;

  overlay = null;

  if (root) {
    root.removeFromParent();

    root.destroy({
      children: true,
    });

    root = null;
  }
});
</script>

<template></template>
