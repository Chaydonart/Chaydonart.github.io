<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";

import { Container, Graphics, Text } from "pixi.js";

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
}>();

const store = usePortfolioStore();

let cardContainer: Container | null = null;

let cardShape: Graphics | null = null;

let hoverLabel: Container | null = null;

let hoverLabelBackground: Graphics | null = null;

let hoverLabelText: Text | null = null;

let hoverArrow: Graphics | null = null;

/*
==========================
CARD DIMENSIONS
==========================
*/

const CARD_WIDTH = 110;

const CARD_HEIGHT = 160;

const CARD_RADIUS = 14;

/*
==========================
HOVER
==========================
*/

let hovered = false;

let currentScale = 1;
let currentAlpha = 1;
let targetScale = 1;

let currentYOffset = 0;
let targetYOffset = 0;

let currentX = props.x;

let currentY = props.y;

let currentRotation = props.rotation;

let animationFrame: number | null = null;
let wasSelected = false;
let returningToHand = false;

/*
==========================
CREATE
==========================
*/

onMounted(() => {
  /*
  ==========================
  CARD CONTAINER
  ==========================
  */

  cardContainer = new Container();

  cardContainer.zIndex = props.index;

  cardContainer.eventMode = "static";

  cardContainer.cursor = "pointer";

  /*
  ==========================
  CARD GRAPHIC
  ==========================
  */

  cardShape = new Graphics();

  drawCard(false);

  cardContainer.addChild(cardShape);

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

  /*
  ==========================
  HOVER LABEL
  ==========================
  */

  createHoverLabel();

  /*
  ==========================
  EVENTS
  ==========================
  */

  cardContainer.on("pointerover", handlePointerOver);

  cardContainer.on("pointerout", handlePointerOut);

  cardContainer.on("pointertap", handleClick);

  /*
  ==========================
  POSITION
  ==========================
  */

  updateTransform();

  attachToParent();

  /*
  ==========================
  ANIMATION LOOP
  ==========================
  */

  animate();
});

/*
==========================
DRAW CARD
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

function drawCard(isHovered: boolean) {
  if (!cardShape) return;

  cardShape.clear();

  const border = isHovered ? 5 : 4;

  const borderColor = isHovered ? "#BC4749" : "#000000";

  const x = -CARD_WIDTH / 2;

  const y = -CARD_HEIGHT / 2;

  /*
  ==========================
  OUTER BORDER
  ==========================
  */

  drawPixelRect(
    cardShape,

    x,
    y,

    CARD_WIDTH,
    CARD_HEIGHT,

    4,

    borderColor,
  );

  /*
  ==========================
  INNER CARD
  ==========================
  */

  drawPixelRect(
    cardShape,

    x + border,
    y + border,

    CARD_WIDTH - border * 2,

    CARD_HEIGHT - border * 2,

    4,

    "#eeeeee",
  );
}

/*
==========================
HOVER LABEL
==========================
*/

function createHoverLabel() {
  hoverLabel = new Container();

  hoverLabel.visible = false;

  hoverLabel.zIndex = 2000;

  /*
  Texte
  */

  hoverLabelText = new Text({
    text: props.card.title,

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 18,

      fill: "#BC4749",

      stroke: {
        color: "#ffffff",
        width: 3,
      },
    },
  });

  hoverLabelText.anchor.set(0.5);

  /*
  Fond du label
  */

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
      color: "#BC4749",
      width: 3,
    });

  /*
  Petite flèche sous le label
  */

  hoverArrow = new Graphics();

  hoverArrow
    .moveTo(-8, labelHeight / 2 + 2)

    .lineTo(8, labelHeight / 2 + 2)

    .lineTo(0, labelHeight / 2 + 15)

    .closePath()

    .fill("#eeeeee")

    .stroke({
      color: "#BC4749",
      width: 2,
    });

  /*
  Ordre
  */

  hoverLabel.addChild(hoverLabelBackground);

  hoverLabel.addChild(hoverArrow);

  hoverLabel.addChild(hoverLabelText);
}

/*
==========================
HOVER EVENTS
==========================
*/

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
/*
==========================
ANIMATION
==========================
*/
function animate() {
  if (!cardContainer) return;

  /*
  ==========================
  SELECTED ?
  ==========================
  */

  const selected = store.selectedProject?.id === props.card.id;

  const flying = selected && store.phase === "card-flying";

  const projectOpened = selected && store.phase === "project";

  /*
  ==========================
  INTERACTION
  ==========================

  Une carte peut être cliquée si :
  - aucune animation card-flying
  - ce n'est pas la carte déjà sélectionnée
  */

  const canInteract = store.canSelectCards && !selected;

  /*
  Si la carte n'est plus interactive,
  on annule son hover.
  */

  if (!canInteract && hovered) {
    hovered = false;

    drawCard(false);

    if (hoverLabel) {
      hoverLabel.visible = false;
    }
  }

  /*
  ==========================
  TARGET PAR DEFAUT
  ==========================
  */

  let targetX = props.x;

  let targetY = props.y;

  let targetRotation = props.rotation;

  /*
  Hover normal
  */

  let desiredScale = hovered && canInteract ? 1.15 : 1;

  let desiredYOffset = hovered && canInteract ? -22 : 0;

  /*
  Toutes les cartes restent
  visibles par défaut.
  */

  let targetAlpha = 1;

  /*
  ==========================
  CARTE SELECTIONNEE
  ==========================
  */

  if (flying || projectOpened) {
    /*
    Direction centre du GameBoard
    */

    targetX = 0;
    targetY = 0;

    /*
    Carte droite
    */

    targetRotation = 0;

    /*
    Grossit pendant le voyage
    */

    desiredScale = 1.25;

    desiredYOffset = -50;

    /*
    Passe devant tout
    */

    cardContainer.zIndex = 9999;

    /*
    Pas de hover label
    */

    if (hoverLabel) {
      hoverLabel.visible = false;
    }

    /*
    Pas d'interaction avec
    la carte actuellement sélectionnée
    */

    cardContainer.eventMode = "none";

    cardContainer.cursor = "default";
  } else {
    /*
  ==========================
  CARTES RESTANTES
  ==========================
  */
    /*
    Si un projet est déjà ouvert,
    les autres cartes restent
    cliquables.
    */

    cardContainer.eventMode = canInteract ? "static" : "none";

    cardContainer.cursor = canInteract ? "pointer" : "default";

    /*
    Hover passe devant
    */

    cardContainer.zIndex =
      hovered && canInteract ? 1000 + props.index : props.index;
  }

  /*
  ==========================
  CARTE SELECTIONNEE DISPARAIT
  ==========================

  Une fois arrivée au centre
  et phase = project,
  elle fade out.

  Les autres restent alpha = 1.
  */

  if (projectOpened) {
    targetAlpha = 0;
  }

  /*
  ==========================
  SMOOTH MOVEMENT
  ==========================
  */

  const positionSpeed = 0.12;

  const scaleSpeed = 0.14;

  const alphaSpeed = 0.18;

  /*
  Position X
  */

  currentX += (targetX - currentX) * positionSpeed;

  /*
  Position Y
  */

  currentY += (targetY - currentY) * positionSpeed;

  /*
  Rotation
  */

  currentRotation += (targetRotation - currentRotation) * positionSpeed;

  /*
  Scale
  */

  currentScale += (desiredScale - currentScale) * scaleSpeed;

  /*
  Offset hover vertical
  */

  currentYOffset += (desiredYOffset - currentYOffset) * scaleSpeed;

  /*
  Alpha
  */

  currentAlpha += (targetAlpha - currentAlpha) * alphaSpeed;

  /*
  ==========================
  APPLY
  ==========================
  */

  cardContainer.position.set(currentX, currentY + currentYOffset);

  cardContainer.rotation = currentRotation;

  cardContainer.scale.set(currentScale);

  cardContainer.alpha = currentAlpha;

  /*
  Permet à une ancienne carte
  sélectionnée de réapparaître
  quand elle retourne dans la main.
  */

  cardContainer.visible = currentAlpha > 0.01 || targetAlpha > 0;

  /*
  ==========================
  LABEL
  ==========================
  */

  if (hoverLabel && hovered && canInteract) {
    hoverLabel.visible = true;

    hoverLabel.position.set(
      currentX,

      currentY + currentYOffset - CARD_HEIGHT / 2 - 58,
    );
  }

  /*
  ==========================
  ARRIVEE AU CENTRE
  ==========================
  */

  if (flying) {
    const distance = Math.hypot(currentX, currentY);

    const rotationDistance = Math.abs(currentRotation);

    /*
    Quand la carte est vraiment
    arrivée au centre :
    phase card-flying -> project
    */

    if (distance < 2 && rotationDistance < 0.01) {
      store.finishProjectOpening();
    }
  }

  /*
  ==========================
  NEXT FRAME
  ==========================
  */

  animationFrame = requestAnimationFrame(animate);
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

  /*
  Carte
  */

  if (cardContainer.parent !== props.parentContainer) {
    props.parentContainer.addChild(cardContainer);
  }

  /*
  Label
  */

  if (hoverLabel && hoverLabel.parent !== props.parentContainer) {
    props.parentContainer.addChild(hoverLabel);
  }
}

/*
==========================
TRANSFORM
==========================
*/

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

  /*
  Label reste horizontal.
  */

  if (hoverLabel) {
    hoverLabel.position.set(
      props.x,

      props.y - CARD_HEIGHT / 2 - 58,
    );
  }
}

/*
==========================
REACTIVITY
==========================
*/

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
  () => props.card.title,

  () => {
    if (hoverLabelText) {
      hoverLabelText.text = props.card.title;
    }
  },
);

/*
==========================
DESTROY
==========================
*/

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

  if (hoverLabel) {
    hoverLabel.removeFromParent();

    hoverLabel.destroy({
      children: true,
    });

    hoverLabel = null;
  }
});
</script>

<template>
  <!--
  Tout est rendu dans Pixi.
  -->
</template>
