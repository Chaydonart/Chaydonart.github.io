<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";

import { Container, Graphics, Rectangle, Text } from "pixi.js";

import { usePortfolioStore } from "../stores/portfolio";
import { soundManager } from "../audio/SoundManager";

const props = defineProps<{
  parentContainer: Container | null;
  x: number;
  y: number;
  scale: number;
}>();

const store = usePortfolioStore();

const WIDTH = 100;
const HEIGHT = 150;

let root: Container | null = null;
let graphics: Graphics | null = null;
let countText: Text | null = null;

let hoverLabel: Container | null = null;

let hovered = false;

let currentScale = 1;
let targetScale = 1;

let currentY = props.y;
let targetYOffset = 0;

let animationFrame: number | null = null;

function drawPixelRect(
  target: Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
  step: number,
  color: string,
) {
  target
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

function attach() {
  if (!root || !props.parentContainer) return;

  if (root.parent !== props.parentContainer) {
    props.parentContainer.addChild(root);
  }

  if (hoverLabel && hoverLabel.parent !== props.parentContainer) {
    props.parentContainer.addChild(hoverLabel);
  }
}

function createHoverLabel() {
  hoverLabel = new Container();

  hoverLabel.visible = false;
  hoverLabel.zIndex = 3000;

  const text = new Text({
    text: "Discover more projects",

    style: {
      fontFamily: "Coral Pixels Local",
      fontSize: 17,

      fill: "#BC4749",

      stroke: {
        color: "#ffffff",
        width: 3,
      },
    },
  });

  text.anchor.set(0.5);
  text.eventMode = "none";

  const paddingX = 22;
  const paddingY = 9;

  const labelWidth = text.width + paddingX * 2;

  const labelHeight = text.height + paddingY * 2;

  const background = new Graphics();

  background
    .roundRect(
      -labelWidth / 2,
      -labelHeight / 2,
      labelWidth,
      labelHeight,
      labelHeight / 2,
    )
    .fill("#eeeeee")
    .stroke({
      color: "#BC4749",
      width: 3,
    });

  const arrow = new Graphics();

  arrow
    .moveTo(-8, labelHeight / 2 + 2)
    .lineTo(8, labelHeight / 2 + 2)
    .lineTo(0, labelHeight / 2 + 14)
    .closePath()
    .fill("#eeeeee")
    .stroke({
      color: "#BC4749",
      width: 2,
    });

  hoverLabel.addChild(background);

  hoverLabel.addChild(arrow);

  hoverLabel.addChild(text);
}

function updateHoverLabelPosition() {
  if (!hoverLabel) return;

  hoverLabel.position.set(
    props.x,

    currentY - HEIGHT / 2 - 45,
  );
}

function drawPile() {
  if (!graphics || !root) return;

  graphics.clear();

  const hasCards = store.drawPileCount > 0;

  const borderColor = hovered && hasCards ? "#ffffff" : "#BC4749";

  const x = -WIDTH / 2;

  const y = -HEIGHT / 2;

  drawPixelRect(graphics, x - 10, y - 8, WIDTH, HEIGHT, 5, "#4A1F29");

  drawPixelRect(graphics, x - 5, y - 4, WIDTH, HEIGHT, 5, "#723040");

  drawPixelRect(graphics, x, y, WIDTH, HEIGHT, 5, borderColor);

  drawPixelRect(graphics, x + 5, y + 5, WIDTH - 10, HEIGHT - 10, 5, "#1A1014");

  const patternX = x + 13;

  const patternY = y + 15;

  const cell = 8;

  for (let row = 0; row < 13; row++) {
    for (let col = 0; col < 9; col++) {
      const even = (row + col) % 2 === 0;

      graphics
        .rect(
          patternX + col * cell,

          patternY + row * cell,

          4,
          4,
        )
        .fill(even ? "#BC4749" : "#eeeeee");
    }
  }

  graphics.alpha = hasCards ? 1 : 0.3;

  root.cursor = hasCards ? "pointer" : "default";

  root.eventMode = hasCards ? "static" : "none";

  root.hitArea = new Rectangle(
    x - 12,
    y - 12,

    WIDTH + 24,
    HEIGHT + 24,
  );

  if (countText) {
    countText.text = hasCards ? `×${store.drawPileCount}` : "Empty";

    countText.alpha = hasCards ? 1 : 0.4;
  }

  if (!hasCards && hoverLabel) {
    hoverLabel.visible = false;
  }
}

function animate() {
  if (!root) return;

  currentScale += (targetScale - currentScale) * 0.15;

  currentY += (props.y + targetYOffset - currentY) * 0.15;

  root.position.set(props.x, currentY);

  root.scale.set(currentScale * props.scale);

  updateHoverLabelPosition();

  animationFrame = requestAnimationFrame(animate);
}

onMounted(() => {
  root = new Container();

  root.zIndex = 500;

  graphics = new Graphics();

  root.addChild(graphics);

  countText = new Text({
    text: "",

    style: {
      fontFamily: "Comic Sans MS, Comic Sans, cursive",

      fontSize: 20,

      fill: "#ffffff",

      stroke: {
        color: "#050505",
        width: 4,
      },
    },
  });

  countText.anchor.set(0.5, 0);

  countText.position.set(0, HEIGHT / 2 - 5);

  countText.eventMode = "none";

  root.addChild(countText);

  createHoverLabel();

  root.on("pointerover", () => {
    if (!store.canDrawProject) {
      return;
    }

    hovered = true;

    targetScale = 1.08;
    targetYOffset = -8;

    soundManager.playHover();

    if (hoverLabel) {
      hoverLabel.visible = true;
    }

    drawPile();
  });

  root.on("pointerout", () => {
    hovered = false;

    targetScale = 1;
    targetYOffset = 0;

    if (hoverLabel) {
      hoverLabel.visible = false;
    }

    drawPile();
  });

  root.on("pointertap", () => {
    if (!store.canDrawProject) {
      return;
    }

    store.drawProject();

    hovered = false;

    targetScale = 1;
    targetYOffset = 0;

    if (hoverLabel) {
      hoverLabel.visible = false;
    }

    drawPile();
  });

  attach();

  drawPile();

  currentY = props.y;

  updateHoverLabelPosition();

  animate();
});

watch(
  () => props.parentContainer,

  () => {
    attach();
  },
);

watch(
  [() => props.x, () => props.y, () => props.scale],

  () => {
    if (!root) return;

    root.position.set(props.x, props.y);
    root.scale.set(currentScale * props.scale);

    updateHoverLabelPosition();
  },
);

watch(
  () => store.drawPileCount,

  () => {
    drawPile();
  },
);

watch(
  () => store.canDrawProject,

  () => {
    drawPile();
  },
);

onBeforeUnmount(() => {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
  }

  if (root) {
    root.removeFromParent();

    root.destroy({
      children: true,
    });

    root = null;
  }

  if (hoverLabel) {
    hoverLabel.removeFromParent();

    hoverLabel.destroy({
      children: true,
    });

    hoverLabel = null;
  }
});
</script>

<template></template>
