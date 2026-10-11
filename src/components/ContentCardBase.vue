<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";

import {
  Assets,
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  type FederatedPointerEvent,
} from "pixi.js";

import { soundManager } from "../audio/SoundManager";
import { usePortfolioStore } from "../stores/portfolio";

const store = usePortfolioStore();

const props = defineProps<{
  id: string;

  parentContainer: Container | null;

  x: number;
  y: number;

  width: number;
  height: number;

  index: number;

  type: "text" | "image" | "video";

  title: string;

  text?: string;

  image?: string;

  video?: string;

  link?: string;
}>();

let cardContainer: Container | null = null;
let contentContainer: Container | null = null;

let cardShape: Graphics | null = null;

let hovered = false;

let currentScale = 1;

let currentYOffset = 0;

let animationFrame: number | null = null;

let floatTime = Math.random() * Math.PI * 2;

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

function drawCard(isHovered: boolean) {
  if (!cardShape) return;

  cardShape.clear();

  const border = isHovered ? 7 : 4;

  const borderColor = store.selectedProject?.titleStrokeColor ?? "#000000";

  const step = 6;

  const x = -props.width / 2;

  const y = -props.height / 2;

  drawPixelRect(
    cardShape,

    x,
    y,

    props.width,
    props.height,

    step,

    borderColor,
  );

  drawPixelRect(
    cardShape,

    x + border,
    y + border,

    props.width - border * 2,
    props.height - border * 2,

    step,

    "#eeeeee",
  );
}

function handlePointerOver() {
  if (hovered) return;

  hovered = true;

  soundManager.playHover();

  if (cardContainer) {
    cardContainer.zIndex = 1000 + props.index;
  }

  drawCard(true);
}

function handlePointerOut() {
  hovered = false;

  if (cardContainer) {
    cardContainer.zIndex = props.index;
  }

  drawCard(false);
}

function handleClick() {
  store.openContent({
    id: props.id,

    type: props.type,

    title: props.title,

    text: props.text,

    image: props.image,

    video: props.video,
  });
}

function handleLinkClick(event: FederatedPointerEvent) {
  if (!props.link) return;

  event.stopPropagation();
  soundManager.play("click");
  window.open(props.link, "_blank", "noopener,noreferrer");
}

function createLinkButton() {
  if (!cardContainer || !props.link) return;

  const contentScale = Math.max(
    0.55,
    Math.min(1, props.width / 215),
  );

  const button = new Container();

  button.position.set(props.width / 2 - 10, -props.height / 2 + 5);
  button.scale.set(contentScale);
  button.zIndex = 100;
  button.eventMode = "static";
  button.cursor = "pointer";

  button.hitArea = new Rectangle(-28, -28, 56, 56);

  const icon = new Container();

  icon.rotation = -Math.PI / 4;

  const whiteOutline = new Graphics();

  whiteOutline.roundRect(-19, -7, 23, 14, 7).stroke({
    color: "#eeeeee",
    width: 8,
  });

  whiteOutline.roundRect(-4, -7, 23, 14, 7).stroke({
    color: "#eeeeee",
    width: 8,
  });

  const blackLinks = new Graphics();

  blackLinks.roundRect(-19, -7, 23, 14, 7).stroke({
    color: "#111111",
    width: 4,
  });

  blackLinks.roundRect(-4, -7, 23, 14, 7).stroke({
    color: "#111111",
    width: 4,
  });

  icon.addChild(whiteOutline, blackLinks);

  button.addChild(icon);

  const hoverLabel = new Container();

  hoverLabel.visible = false;
  hoverLabel.zIndex = 200;

  hoverLabel.position.set(button.position.x, button.position.y + 38);
  const labelText = new Text({
    text: "Open link",

    style: {
      fontFamily: "Coral Pixels Local",
      fontSize: 15,
      fill: "#111111",
    },
  });

  labelText.anchor.set(0.5);

  const paddingX = 12;
  const paddingY = 6;

  const labelBackground = new Graphics();

  labelBackground
    .roundRect(
      -labelText.width / 2 - paddingX,
      -labelText.height / 2 - paddingY,
      labelText.width + paddingX * 2,
      labelText.height + paddingY * 2,
      8,
    )
    .fill("#eeeeee")
    .stroke({
      color: store.selectedProject?.titleStrokeColor ?? "#000000",
      width: 3,
    });

  hoverLabel.addChild(labelBackground, labelText);

  cardContainer.addChild(hoverLabel);

  button.on("pointerover", () => {
    button.scale.set(1.18);

    button.rotation = -0.05;

    hoverLabel.visible = true;

    soundManager.playHover();
  });

  button.on("pointerout", () => {
    button.scale.set(1);

    button.rotation = 0;

    hoverLabel.visible = false;
  });

  button.on("pointertap", handleLinkClick);

  cardContainer.addChild(button);
}

function attachToParent() {
  if (!cardContainer || !props.parentContainer) {
    return;
  }

  if (cardContainer.parent !== props.parentContainer) {
    props.parentContainer.addChild(cardContainer);
  }
}

function fitTextWithEllipsis(
  textObject: Text,
  fullText: string,
  maxHeight: number,
) {
  textObject.text = fullText;

  if (textObject.height <= maxHeight) {
    return;
  }

  const words = fullText.trim().split(/\s+/);

  let low = 0;
  let high = words.length;

  let best = "...";

  while (low <= high) {
    const middle = Math.floor((low + high) / 2);

    const candidate =
      middle === 0 ? "..." : `${words.slice(0, middle).join(" ")}...`;

    textObject.text = candidate;

    if (textObject.height <= maxHeight) {
      best = candidate;

      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }

  textObject.text = best;
}

function animate() {
  if (!cardContainer) return;

  floatTime += 0.008;

  const targetScale = hovered ? 1.05 : 1;

  const targetYOffset = hovered ? -10 : 0;

  currentScale += (targetScale - currentScale) * 0.18;

  currentYOffset += (targetYOffset - currentYOffset) * 0.18;

  const floatY = Math.sin(floatTime + props.index * 1.7) * 4;

  const floatX = Math.sin(floatTime * 0.65 + props.index * 2.1) * 2.5;

  const floatRotation = Math.sin(floatTime * 0.8 + props.index * 1.3) * 0.02;

  cardContainer.position.set(
    props.x + props.width / 2 + floatX,

    props.y + props.height / 2 + currentYOffset + floatY,
  );

  cardContainer.rotation = floatRotation;

  cardContainer.scale.set(currentScale);

  animationFrame = requestAnimationFrame(animate);
}

async function createContent() {
  if (!cardContainer) return;

  if (contentContainer) {
    contentContainer.removeFromParent();

    contentContainer.destroy({
      children: true,
    });
  }

  contentContainer = new Container();

  const contentScale = Math.max(
    0.55,
    Math.min(1, props.width / 215),
  );

  cardContainer.addChild(contentContainer);

  const showMediaTitle = props.type === "text" || props.width >= 180;

  const title = new Text({
    text: props.title,

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 18 * contentScale,

      fill: store.selectedProject?.titleStrokeColor ?? "#000000",

      align: "center",

      wordWrap: true,

      wordWrapWidth: props.width - (props.link ? 75 : 35) * contentScale,
    },
  });

  title.anchor.set(0.5, 0);

  title.position.set(0, -props.height / 2 + 24 * contentScale);

  if (showMediaTitle) {
    contentContainer.addChild(title);
  }

  if (props.type === "text") {
    const GAP_AFTER_TITLE = 16 * contentScale;
    const BOTTOM_PADDING = 24 * contentScale;

    const titleBottom = title.y + title.height;

    const bodyTop = titleBottom + GAP_AFTER_TITLE;

    const bodyBottom = props.height / 2 - BOTTOM_PADDING;

    const maxBodyHeight = Math.max(0, bodyBottom - bodyTop);

    const text = new Text({
      text: props.text ?? "",

      style: {
        fontFamily: "Coral Pixels Local",

        fontSize: 16 * contentScale,

        fill: "#000000",

        align: "center",

        wordWrap: true,

        wordWrapWidth: props.width - 34 * contentScale,

        lineHeight: 22 * contentScale,
      },
    });

    text.anchor.set(0.5, 0);

    text.position.set(0, bodyTop);

    fitTextWithEllipsis(text, props.text ?? "", maxBodyHeight);

    contentContainer.addChild(text);

    return;
  }

  if (props.type === "image" && props.image) {
    const texture = await Assets.load(props.image);

    if (!contentContainer || !cardContainer) {
      return;
    }

    const image = new Sprite(texture);

    image.anchor.set(0.5);

    const maxWidth = props.width - 30;

    const maxHeight = props.height - (showMediaTitle ? 65 : 25);

    const scale = Math.min(
      maxWidth / image.texture.width,

      maxHeight / image.texture.height,
    );

    image.scale.set(scale);

    image.position.set(0, showMediaTitle ? 18 : 0);

    contentContainer.addChild(image);

    return;
  }

  if (props.type === "video" && props.video) {
    const texture = await Assets.load({
      src: props.video,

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

    if (!contentContainer || !cardContainer) {
      return;
    }

    const video = new Sprite(texture);

    video.anchor.set(0.5);

    const maxWidth = props.width - 30;

    const maxHeight = props.height - (showMediaTitle ? 65 : 25);

    const scale = Math.min(
      maxWidth / texture.width,

      maxHeight / texture.height,
    );

    video.scale.set(scale);

    video.position.set(0, showMediaTitle ? 18 : 0);

    video.eventMode = "none";

    contentContainer.addChild(video);

    return;
  }
}

onMounted(() => {
  cardContainer = new Container();

  cardContainer.sortableChildren = true;

  cardContainer.zIndex = props.index;

  cardContainer.eventMode = "static";

  cardContainer.cursor = "pointer";

  cardShape = new Graphics();

  cardContainer.addChild(cardShape);

  cardContainer.on("pointertap", handleClick);

  drawCard(false);

  createContent();
  createLinkButton();

  watch(
    [
      () => props.title,
      () => props.text,
      () => props.image,
      () => props.video,
      () => props.link,
      () => props.type,
    ],

    () => {
      createContent();
    },
  );

  cardContainer.on("pointerover", handlePointerOver);

  cardContainer.on("pointerout", handlePointerOut);

  attachToParent();

  animate();
});

watch(
  () => props.parentContainer,

  () => {
    attachToParent();
  },
);

watch(
  [() => props.width, () => props.height],

  () => {
    drawCard(hovered);

    createContent();
  },
);

onBeforeUnmount(() => {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
  }

  if (cardContainer) {
    cardContainer.removeFromParent();

    cardContainer.destroy({
      children: true,
    });

    cardContainer = null;
  }
});
</script>

<template></template>
