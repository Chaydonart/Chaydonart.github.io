<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";

import { Assets, Container, Graphics, Sprite, Text } from "pixi.js";

import type { PortfolioCard } from "../stores/portfolio";
import { usePortfolioStore } from "../stores/portfolio";
import { soundManager } from "../audio/SoundManager";

const props = defineProps<{
  parentContainer: Container | null;
  card: PortfolioCard;
  x: number;
  y: number;
  rotation: number;
  index: number;
  scale: number;
}>();

const store = usePortfolioStore();

const CARD_WIDTH = 110;
const CARD_HEIGHT = 160;
const HEADER_HEIGHT = 36;

let cardContainer: Container | null = null;
let cardShape: Graphics | null = null;

let typeText: Text | null = null;
let shortTitleText: Text | null = null;
let tagsText: Text | null = null;
let logoSprite: Sprite | null = null;

let hoverLabel: Container | null = null;
let hoverLabelBackground: Graphics | null = null;
let hoverLabelText: Text | null = null;
let hoverArrow: Graphics | null = null;

let hovered = false;

let currentScale = 1;
let currentAlpha = 1;
let currentYOffset = 0;

let currentX = props.x;
let currentY = props.y;
let currentRotation = props.rotation;

let animationFrame: number | null = null;
let logoLoadVersion = 0;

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

function drawPixelHeader(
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
    .lineTo(x + width, y + height)
    .lineTo(x, y + height)
    .lineTo(x, y + step * 2)
    .lineTo(x + step, y + step)
    .closePath()
    .fill(color);
}

function drawCard(isHovered: boolean) {
  if (!cardShape) return;

  cardShape.clear();

  const x = -CARD_WIDTH / 2;
  const y = -CARD_HEIGHT / 2;

  const border = isHovered ? 5 : 4;
  const color = props.card.titleStrokeColor;

  drawPixelRect(cardShape, x, y, CARD_WIDTH, CARD_HEIGHT, 4, color);

  const innerX = x + border;
  const innerY = y + border;
  const innerWidth = CARD_WIDTH - border * 2;
  const innerHeight = CARD_HEIGHT - border * 2;

  drawPixelRect(
    cardShape,
    innerX,
    innerY,
    innerWidth,
    innerHeight,
    4,
    "#eeeeee",
  );

  drawPixelHeader(
    cardShape,
    innerX,
    innerY,
    innerWidth,
    HEADER_HEIGHT,
    4,
    color,
  );
}

function fitText(text: Text, maxWidth: number) {
  text.scale.set(1);

  if (text.width > maxWidth) {
    const scale = maxWidth / text.width;

    text.scale.set(scale);
  }
}

function createCardContent() {
  if (!cardContainer) return;

  const x = -CARD_WIDTH / 2;
  const y = -CARD_HEIGHT / 2;

  typeText = new Text({
    text: props.card.kind === "pro" ? "PRO" : "PERSO",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 16,

      fill: "#ffffff",

      fontWeight: "bold",
    },
  });

  typeText.position.set(x + 11, y + 10);

  fitText(typeText, CARD_WIDTH - 22);

  cardContainer.addChild(typeText);

  shortTitleText = new Text({
    text: props.card.shortTitle.toUpperCase(),

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 13,

      fontWeight: "bold",

      fill: props.card.titleStrokeColor,

      align: "center",
    },
  });

  shortTitleText.anchor.set(0.5, 0);

  shortTitleText.position.set(0, y + HEADER_HEIGHT + 13);

  fitText(shortTitleText, CARD_WIDTH - 20);

  cardContainer.addChild(shortTitleText);

  tagsText = new Text({
    text: props.card.technologies?.join(" · ") ?? "",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 8,

      fontWeight: "bold",

      fill: props.card.titleStrokeColor,

      align: "center",

      wordWrap: true,

      wordWrapWidth: CARD_WIDTH - 14,

      breakWords: true,

      lineHeight: 10,
    },
  });

  tagsText.anchor.set(0.5, 1);

  tagsText.position.set(0, y + CARD_HEIGHT - 8);

  cardContainer.addChild(tagsText);

  void loadLogo();
}

async function loadLogo() {
  const version = ++logoLoadVersion;

  if (!cardContainer) return;
  if (!props.card.logo) return;

  try {
    const texture = await Assets.load(props.card.logo);

    if (version !== logoLoadVersion || !cardContainer) {
      return;
    }

    if (logoSprite) {
      logoSprite.removeFromParent();
      logoSprite.destroy();
    }

    logoSprite = new Sprite(texture);

    logoSprite.anchor.set(0.5);

    const maxWidth = 48;
    const maxHeight = 48;

    const scale = Math.min(
      maxWidth / texture.width,

      maxHeight / texture.height,
    );

    logoSprite.scale.set(scale);

    logoSprite.position.set(0, 10);

    logoSprite.eventMode = "none";

    cardContainer.addChild(logoSprite);

    if (tagsText) {
      cardContainer.setChildIndex(tagsText, cardContainer.children.length - 1);
    }
  } catch (error) {
    console.warn(`Impossible de charger le logo de ${props.card.id}`, error);
  }
}

function createHoverLabel() {
  hoverLabel = new Container();

  hoverLabel.visible = false;
  hoverLabel.zIndex = 2000;

  hoverLabelText = new Text({
    text: props.card.title,

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 18,

      fill: props.card.titleStrokeColor,

      stroke: {
        color: "#ffffff",
        width: 3,
      },
    },
  });

  hoverLabelText.anchor.set(0.5);

  hoverLabelBackground = new Graphics();

  const paddingX = 25;
  const paddingY = 10;

  const labelWidth = hoverLabelText.width + paddingX * 2;

  const labelHeight = hoverLabelText.height + paddingY * 2;

  hoverLabelBackground
    .roundRect(
      -labelWidth / 2,
      -labelHeight / 2,
      labelWidth,
      labelHeight,
      labelHeight / 2,
    )
    .fill("#eeeeee")
    .stroke({
      color: props.card.titleStrokeColor,

      width: 3,
    });

  hoverArrow = new Graphics();

  hoverArrow
    .moveTo(-8, labelHeight / 2 + 2)
    .lineTo(8, labelHeight / 2 + 2)
    .lineTo(0, labelHeight / 2 + 15)
    .closePath()
    .fill("#eeeeee")
    .stroke({
      color: props.card.titleStrokeColor,

      width: 2,
    });

  hoverLabel.addChild(hoverLabelBackground);

  hoverLabel.addChild(hoverArrow);

  hoverLabel.addChild(hoverLabelText);
}

function handleClick() {
  if (!store.canSelectCards) {
    return;
  }

  if (store.selectedProject?.id === props.card.id) {
    return;
  }

  soundManager.play("cardSelect");

  hovered = false;

  if (hoverLabel) {
    hoverLabel.visible = false;
  }

  drawCard(true);

  store.selectProject(props.card);
}

function handlePointerOver() {
  const selected = store.selectedProject?.id === props.card.id;

  if (!store.canSelectCards || selected) {
    return;
  }

  soundManager.playHover();

  hovered = true;

  if (cardContainer) {
    cardContainer.zIndex = 1000 + props.index;
  }

  drawCard(true);

  if (hoverLabel) {
    hoverLabel.visible = true;
  }
}

function handlePointerOut() {
  hovered = false;

  if (cardContainer && store.canSelectCards) {
    cardContainer.zIndex = props.index;
  }

  drawCard(false);

  if (hoverLabel) {
    hoverLabel.visible = false;
  }
}

function animate() {
  if (!cardContainer) return;

  const selected = store.selectedProject?.id === props.card.id;

  const flying = selected && store.phase === "card-flying";

  const projectOpened = selected && store.phase === "project";

  const canInteract = store.canSelectCards && !selected;

  if (!canInteract && hovered) {
    hovered = false;

    drawCard(false);

    if (hoverLabel) {
      hoverLabel.visible = false;
    }
  }

  let targetX = props.x;

  let targetY = props.y;

  let targetRotation = props.rotation;

  let desiredScale = hovered && canInteract ? 1.15 : 1;

  let desiredYOffset = hovered && canInteract ? -22 : 0;

  let targetAlpha = 1;

  if (flying || projectOpened) {
    targetX = 0;
    targetY = 0;

    targetRotation = 0;

    desiredScale = 1.25;
    desiredYOffset = -50;

    cardContainer.zIndex = 9999;

    if (hoverLabel) {
      hoverLabel.visible = false;
    }

    cardContainer.eventMode = "none";

    cardContainer.cursor = "default";
  } else {
    cardContainer.eventMode = canInteract ? "static" : "none";

    cardContainer.cursor = canInteract ? "pointer" : "default";

    cardContainer.zIndex =
      hovered && canInteract ? 1000 + props.index : props.index;
  }

  if (projectOpened) {
    targetAlpha = 0;
  }

  const positionSpeed = 0.12;

  const scaleSpeed = 0.14;

  const alphaSpeed = 0.18;

  currentX += (targetX - currentX) * positionSpeed;

  currentY += (targetY - currentY) * positionSpeed;

  currentRotation += (targetRotation - currentRotation) * positionSpeed;

  currentScale += (desiredScale - currentScale) * scaleSpeed;

  currentYOffset += (desiredYOffset - currentYOffset) * scaleSpeed;

  currentAlpha += (targetAlpha - currentAlpha) * alphaSpeed;

  cardContainer.position.set(currentX, currentY + currentYOffset);

  cardContainer.rotation = currentRotation;

  cardContainer.scale.set(currentScale * props.scale);

  cardContainer.alpha = currentAlpha;

  cardContainer.visible = currentAlpha > 0.01 || targetAlpha > 0;

  if (hoverLabel && hovered && canInteract) {
    hoverLabel.visible = true;

    hoverLabel.position.set(
      currentX,

      currentY + currentYOffset - CARD_HEIGHT / 2 - 58,
    );
  }

  if (flying) {
    const distance = Math.hypot(currentX, currentY);

    const rotationDistance = Math.abs(currentRotation);

    if (distance < 2 && rotationDistance < 0.01) {
      store.finishProjectOpening();
    }
  }

  animationFrame = requestAnimationFrame(animate);
}

function attachToParent() {
  if (!cardContainer || !props.parentContainer) {
    return;
  }

  if (cardContainer.parent !== props.parentContainer) {
    props.parentContainer.addChild(cardContainer);
  }

  if (hoverLabel && hoverLabel.parent !== props.parentContainer) {
    props.parentContainer.addChild(hoverLabel);
  }
}

function updateTransform() {
  if (!cardContainer) return;

  cardContainer.position.set(
    props.x,

    props.y + currentYOffset,
  );

  cardContainer.rotation = props.rotation;

  if (!hovered) {
    cardContainer.zIndex = props.index;
  }

  if (hoverLabel) {
    hoverLabel.position.set(
      props.x,

      props.y - CARD_HEIGHT / 2 - 58,
    );
  }
}

onMounted(() => {
  cardContainer = new Container();

  cardContainer.zIndex = props.index;

  cardContainer.eventMode = "static";

  cardContainer.cursor = "pointer";

  cardShape = new Graphics();

  drawCard(false);

  cardContainer.addChild(cardShape);

  createCardContent();
  createHoverLabel();

  cardContainer.on("pointerover", handlePointerOver);

  cardContainer.on("pointerout", handlePointerOut);

  cardContainer.on("pointertap", handleClick);

  updateTransform();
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
  [() => props.x, () => props.y, () => props.rotation, () => props.index],

  () => {
    updateTransform();
  },
);

watch(
  () => props.scale,
  () => {
    if (cardContainer) {
      cardContainer.scale.set(currentScale * props.scale);
    }
  },
);

watch(
  () => props.card.title,

  () => {
    if (hoverLabelText) {
      hoverLabelText.text = props.card.title;
    }
  },
);

onBeforeUnmount(() => {
  logoLoadVersion++;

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

  if (hoverLabel) {
    hoverLabel.removeFromParent();

    hoverLabel.destroy({
      children: true,
    });

    hoverLabel = null;
  }

  cardShape = null;
  typeText = null;
  shortTitleText = null;
  tagsText = null;
  logoSprite = null;
});
</script>

<template></template>
