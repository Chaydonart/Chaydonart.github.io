<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";

import { Assets, Container, Graphics, Sprite, Text } from "pixi.js";

import { usePortfolioStore } from "../stores/portfolio";

const props = defineProps<{
  parentContainer: Container | null;

  gameWidth: number;
  gameHeight: number;
}>();

const store = usePortfolioStore();

/*
==========================
PIXΙ OBJECTS
==========================
*/

let root: Container | null = null;

let overlay: Graphics | null = null;

let card: Container | null = null;

let animationFrame: number | null = null;

/*
Permet d'éviter qu'un ancien
Assets.load ajoute une image
après qu'on ait changé de contenu.
*/
let renderVersion = 0;

/*
==========================
CARD INTRO
==========================
*/

let currentY = 0;

let currentScale = 0.8;

let currentAlpha = 0;

/*
==========================
WHOLE CARD ZOOM
==========================
*/

let cardZoom = 1;

let targetCardZoom = 1;

let isZoomed = false;

/*
Tu peux augmenter cette valeur
si tu veux un zoom encore
plus violent.
*/
const IMAGE_ZOOM_SCALE = 1.75;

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
ROOT
==========================
*/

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

/*
==========================
RENDER
==========================
*/

async function render() {
  /*
  Chaque render a son ID.
  */
  const version = ++renderVersion;

  /*
  Stop ancienne animation.
  */
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);

    animationFrame = null;
  }

  /*
  Rien à afficher.
  */

  if (!root || !store.displayedContent) {
    if (root) {
      root.visible = false;
    }

    card = null;
    overlay = null;

    return;
  }

  root.visible = true;

  /*
  ==========================
  CLEAN
  ==========================
  */

  card = null;
  overlay = null;

  root.removeChildren().forEach((child) => {
    child.destroy({
      children: true,
    });
  });

  const content = store.displayedContent;

  /*
  Reset zoom.
  */

  cardZoom = 1;

  targetCardZoom = 1;

  isZoomed = false;

  /*
  ==========================
  DARK BACKGROUND
  ==========================
  */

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

  /*
  Clic hors carte
  = fermeture.
  */

  overlay.on(
    "pointertap",

    () => {
      store.closeContent();
    },
  );

  root.addChild(overlay);

  /*
  ==========================
  DISPLAY CARD
  ==========================
  */

  const displayCard = new Container();

  card = displayCard;

  displayCard.eventMode = "static";

  displayCard.sortableChildren = true;

  root.addChild(displayCard);

  /*
  ==========================
  SIZE
  ==========================
  */

  const width = content.type === "text" ? 430 : 620;

  const height = content.type === "text" ? 520 : 430;

  /*
  ==========================
  CARD BACKGROUND
  ==========================
  */

  const shape = new Graphics();

  shape.zIndex = 0;

  const strokeColor = store.selectedProject?.titleStrokeColor ?? "#000000";

  /*
  Border.
  */

  drawPixelRect(
    shape,

    -width / 2,
    -height / 2,

    width,
    height,

    8,

    strokeColor,
  );

  /*
  Inner card.
  */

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

  /*
  ==========================
  CARD CLICK
  ==========================

  IMAGE :
  zoom whole card.

  TEXT :
  ne fait rien.

  Dans tous les cas :
  empêche le clic d'atteindre
  l'overlay.
  */

  displayCard.on(
    "pointertap",

    (event) => {
      event.stopPropagation();

      if (content.type !== "image") {
        return;
      }

      isZoomed = !isZoomed;

      if (isZoomed) {
        targetCardZoom = IMAGE_ZOOM_SCALE;

        displayCard.cursor = "zoom-out";
      } else {
        targetCardZoom = 1;

        displayCard.cursor = "zoom-in";
      }
    },
  );

  /*
  Curseur uniquement
  pour les images.
  */

  if (content.type === "image") {
    displayCard.cursor = "zoom-in";
  }

  /*
  ==========================
  CLOSE BUTTON
  ==========================
  */

  const closeButton = new Container();

  closeButton.eventMode = "static";

  closeButton.cursor = "pointer";

  closeButton.zIndex = 100;

  /*
  Petite zone invisible
  pour rendre le bouton
  facile à cliquer.
  */

  const closeHitArea = new Graphics();

  closeHitArea
    .rect(
      -24,
      -24,

      48,
      48,
    )

    .fill({
      color: "#000000",

      alpha: 0,
    });

  closeButton.addChild(closeHitArea);

  /*
  Croix.
  */

  const closeText = new Text({
    text: "×",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 45,

      fill: strokeColor,
    },
  });

  closeText.anchor.set(0.5);

  closeText.position.set(0, -2);

  closeButton.addChild(closeText);

  /*
  Haut droite.
  */

  closeButton.position.set(
    width / 2 - 30,

    -height / 2 + 30,
  );

  /*
  Important :
  stopPropagation évite
  que la croix fasse aussi
  zoomer la carte.
  */

  closeButton.on(
    "pointertap",

    (event) => {
      event.stopPropagation();

      store.closeContent();
    },
  );

  displayCard.addChild(closeButton);

  /*
  ==========================
  TEXT TITLE
  ==========================
  */

  if (content.type === "text") {
    const title = new Text({
      text: content.title,

      style: {
        fontFamily: "Coral Pixels Local",

        fontSize: 32,

        fill: "#000000",

        align: "center",

        wordWrap: true,

        wordWrapWidth: width - 70,
      },
    });

    title.anchor.set(0.5, 0);

    title.position.set(
      0,

      -height / 2 + 35,
    );

    title.zIndex = 10;

    displayCard.addChild(title);
  }

  /*
  ==========================
  TEXT BODY
  ==========================
  */

  if (content.type === "text") {
    const text = new Text({
      text: content.text ?? "",

      style: {
        fontFamily: "Coral Pixels Local",

        fontSize: 20,

        fill: "#000000",

        align: "center",

        wordWrap: true,

        wordWrapWidth: width - 50,

        lineHeight: 28,
      },
    });

    text.anchor.set(0.5);

    text.position.set(0, 30);

    text.zIndex = 10;

    displayCard.addChild(text);
  }

  /*
  ==========================
  IMAGE
  ==========================
  */

  if (content.type === "image" && content.image) {
    const texture = await Assets.load(content.image);

    /*
    Entre temps on a peut-être
    fermé/changé la carte.
    */

    if (
      version !== renderVersion ||
      card !== displayCard ||
      !displayCard.parent
    ) {
      return;
    }

    const sprite = new Sprite(texture);

    sprite.anchor.set(0.5);

    /*
    L'image prend quasiment
    toute la carte.
    */

    const padding = 25;

    const maxWidth = width - padding * 2;

    const maxHeight = height - padding * 2;

    const scale = Math.min(
      maxWidth / texture.width,

      maxHeight / texture.height,
    );

    sprite.scale.set(scale);

    sprite.position.set(0, 0);

    sprite.zIndex = 10;

    /*
    Le sprite lui-même
    n'a pas besoin d'être
    interactif.

    Le clic est géré
    par toute la carte.
    */

    sprite.eventMode = "none";

    displayCard.addChild(sprite);
  }

  /*
  ==========================
  START POSITION
  ==========================
  */

  currentY = props.gameHeight + height;

  currentScale = 0.75;

  currentAlpha = 0;

  cardZoom = 1;

  targetCardZoom = 1;

  isZoomed = false;

  /*
  Si c'est une image,
  curseur zoom.
  */

  if (content.type === "image") {
    displayCard.cursor = "zoom-in";
  }

  animate();
}

/*
==========================
ANIMATION
==========================
*/

function animate() {
  if (!card || !root) {
    return;
  }

  /*
  ==========================
  TARGET POSITION
  ==========================
  */

  const targetX = props.gameWidth / 2;

  const targetY = props.gameHeight / 2;

  /*
  ==========================
  INTRO
  ==========================
  */

  currentY += (targetY - currentY) * 0.12;

  currentScale += (1 - currentScale) * 0.12;

  currentAlpha += (1 - currentAlpha) * 0.15;

  /*
  ==========================
  WHOLE CARD ZOOM
  ==========================
  */

  cardZoom += (targetCardZoom - cardZoom) * 0.14;

  /*
  ==========================
  APPLY
  ==========================
  */

  card.position.set(targetX, currentY);

  /*
  IMPORTANT :

  currentScale
  = animation d'entrée

  cardZoom
  = zoom utilisateur

  Les deux sont combinés.
  */

  card.scale.set(currentScale * cardZoom);

  card.alpha = currentAlpha;

  animationFrame = requestAnimationFrame(animate);
}

/*
==========================
CREATE
==========================
*/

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

/*
==========================
CLEAN
==========================
*/

onBeforeUnmount(() => {
  /*
  Invalide les éventuels
  Assets.load encore en cours.
  */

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
