<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";

import { Assets, Container, Graphics, Sprite, Text } from "pixi.js";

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

  type: "text" | "image";

  title: string;

  text?: string;

  image?: string;
}>();

let cardContainer: Container | null = null;
let contentContainer: Container | null = null;

let cardShape: Graphics | null = null;

let hovered = false;

let currentScale = 1;

let currentYOffset = 0;

let animationFrame: number | null = null;

let floatTime = Math.random() * Math.PI * 2;

/*
==========================
PIXEL RECT
==========================
*/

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

/*
==========================
DRAW
==========================
*/

function drawCard(isHovered: boolean) {
  if (!cardShape) return;

  cardShape.clear();

  /*
  Comme elles sont plus grosses
  que les cartes de la main,
  on augmente légèrement
  border + pixel step.
  */

  const border = isHovered ? 7 : 4;

  const borderColor = store.selectedProject?.titleStrokeColor ?? "#000000";
  const step = 6;

  /*
  IMPORTANT :

  On dessine autour de (0, 0).

  Comme ça le scale du hover
  se fait depuis le CENTRE
  et pas depuis le coin.
  */

  const x = -props.width / 2;

  const y = -props.height / 2;

  /*
  BORDER
  */

  drawPixelRect(
    cardShape,

    x,
    y,

    props.width,
    props.height,

    step,

    borderColor,
  );

  /*
  INNER CARD
  */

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
  });
}
/*
==========================
ATTACH
==========================
*/

function attachToParent() {
  if (!cardContainer || !props.parentContainer) {
    return;
  }

  if (cardContainer.parent !== props.parentContainer) {
    props.parentContainer.addChild(cardContainer);
  }
}

/*
==========================
ANIMATE
==========================
*/

function animate() {
  if (!cardContainer) return;

  /*
  ==========================
  TIME
  ==========================
  */

  floatTime += 0.005;

  /*
  ==========================
  HOVER
  ==========================
  */

  const targetScale = hovered ? 1.05 : 1;

  const targetYOffset = hovered ? -10 : 0;

  currentScale += (targetScale - currentScale) * 0.18;

  currentYOffset += (targetYOffset - currentYOffset) * 0.18;

  /*
  ==========================
  FLOATY MOVEMENT
  ==========================

  Chaque carte utilise index
  pour avoir une phase différente.
  */

  /*
  Haut / bas
  */

  const floatY = Math.sin(floatTime + props.index * 1.7) * 4;

  /*
  Gauche / droite
  */

  const floatX = Math.sin(floatTime * 0.65 + props.index * 2.1) * 2.5;

  /*
  Petite rotation
  */

  const floatRotation = Math.sin(floatTime * 0.8 + props.index * 1.3) * 0.012;

  /*
  ==========================
  APPLY POSITION
  ==========================
  */

  cardContainer.position.set(
    props.x + props.width / 2 + floatX,

    props.y + props.height / 2 + currentYOffset + floatY,
  );

  /*
  ==========================
  ROTATION
  ==========================
  */

  cardContainer.rotation = floatRotation;

  /*
  ==========================
  SCALE
  ==========================
  */

  cardContainer.scale.set(currentScale);

  /*
  ==========================
  NEXT FRAME
  ==========================
  */

  animationFrame = requestAnimationFrame(animate);
}

async function createContent() {
  if (!cardContainer) return;

  /*
  Supprime ancien contenu.
  */

  if (contentContainer) {
    contentContainer.removeFromParent();

    contentContainer.destroy({
      children: true,
    });
  }

  contentContainer = new Container();

  cardContainer.addChild(contentContainer);

  /*
  ==========================
  TITLE
  ==========================
  */

  const title = new Text({
    text: props.title,

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: props.type === "text" ? 22 : 18,

      fill: "#000000",

      align: "center",

      wordWrap: true,

      wordWrapWidth: props.width - 35,
    },
  });

  title.anchor.set(0.5, 0);

  title.position.set(
    0,

    -props.height / 2 + 24,
  );

  contentContainer.addChild(title);

  /*
  ==========================
  LARGE = TEXT
  ==========================
  */

  if (props.type === "text") {
    const text = new Text({
      text: props.text ?? "",

      style: {
        fontFamily: "Coral Pixels Local",

        fontSize: 16,

        fill: "#000000",

        align: "center",

        wordWrap: true,

        wordWrapWidth: props.width - 10,

        lineHeight: 22,
      },
    });

    text.anchor.set(0.5);

    /*
    Centre du corps
    de la carte.
    */

    text.position.set(0, 25);

    contentContainer.addChild(text);

    return;
  }

  /*
  ==========================
  SMALL = IMAGE
  ==========================
  */

  if (props.type === "image" && props.image) {
    const texture = await Assets.load(props.image);

    /*
    Le composant a pu être
    détruit pendant le load.
    */

    if (!contentContainer || !cardContainer) {
      return;
    }

    const image = new Sprite(texture);

    image.anchor.set(0.5);

    /*
    Zone disponible sous
    le titre.
    */

    const maxWidth = props.width - 30;

    const maxHeight = props.height - 65;

    /*
    Object-fit contain.
    */

    const scale = Math.min(
      maxWidth / image.texture.width,

      maxHeight / image.texture.height,
    );

    image.scale.set(scale);

    image.position.set(0, 18);

    contentContainer.addChild(image);
  }
}

onMounted(() => {
  cardContainer = new Container();

  cardContainer.zIndex = props.index;

  cardContainer.eventMode = "static";

  cardContainer.cursor = "pointer";

  cardShape = new Graphics();

  cardContainer.addChild(cardShape);

  cardContainer.on("pointertap", handleClick);

  drawCard(false);
  createContent();
  watch(
    [() => props.title, () => props.text, () => props.image, () => props.type],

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
