<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";

import { Container, Graphics } from "pixi.js";

const props = defineProps<{
  parentContainer: Container | null;

  canvas: HTMLCanvasElement | null;

  screenWidth: number;
  screenHeight: number;

  x: number;
  y: number;

  size: number;
}>();

const HEAD_BASE_X = 10;
const HEAD_BASE_Y = -5;
/*
==========================
PIXI
==========================
*/

let root: Container | null = null;

let character: Container | null = null;

let head: Container | null = null;

let leftPupil: Graphics | null = null;

let rightPupil: Graphics | null = null;

/*
==========================
LOOK AT MOUSE
==========================
*/

let targetLookX = 0;
let targetLookY = 0;

let currentLookX = 0;
let currentLookY = 0;

let animationFrame: number | null = null;

/*
==========================
COLORS
==========================
*/

const SKIN = "#E5D9A5";

const SKIN_DARK = "#C7875C";

const BEARD = "#15100E";

const BROW = "#6E4C2F";

const CAP = "#E8A1BC";

const CAP_LIGHT = "#F6D4E1";

const CAP_DARK = "#A64DAE";

const WHITE = "#FFFFFF";

const BLACK = "#050505";

const PIERCING = "#A6A6A6";

/*
==========================
PIXEL HELPER
==========================
*/

function px(
  graphics: Graphics,

  x: number,
  y: number,

  width: number,
  height: number,

  color: string,
) {
  graphics.rect(x, y, width, height).fill(color);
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
  }

  if (root.parent !== props.parentContainer) {
    props.parentContainer.addChild(root);
  }

  root.position.set(props.x, props.y);

  root.scale.set(props.size / 100);
}

/*
==========================
CREATE CHARACTER
==========================
*/

function createCharacter() {
  if (!root) {
    return;
  }

  /*
  Clean ancien personnage.
  */

  root.removeChildren().forEach((child) => {
    child.destroy({
      children: true,
    });
  });

  leftPupil = null;
  rightPupil = null;

  /*
  ==========================
  MASK
  ==========================
  */

  const mask = new Graphics();

  mask
    .roundRect(
      0,
      0,

      100,
      100,

      8,
    )
    .fill("#ffffff");

  root.addChild(mask);

  /*
  ==========================
  CHARACTER ROOT
  ==========================
  */

  character = new Container();

  character.mask = mask;

  root.addChild(character);

  /*
  ==========================
  BODY
  ==========================
  */

  const body = new Graphics();

  /*
  épaules
  */

  px(body, 20, 82, 60, 18, "#111111");

  px(body, 26, 76, 48, 24, "#111111");

  /*
  cou
  */

  px(body, 43, 69, 14, 12, SKIN_DARK);

  character.addChild(body);

  /*
  ==========================
  HEAD
  ==========================
  */

  head = new Container();

  head.position.set(HEAD_BASE_X, HEAD_BASE_Y);

  character.addChild(head);

  /*
  ==========================
  EARS
  ==========================
  */

  const ears = new Graphics();

  /*
  gauche
  */

  px(ears, 10, 45, 6, 18, SKIN_DARK);

  px(ears, 8, 49, 4, 10, SKIN_DARK);

  /*
  droite
  */

  px(ears, 64, 45, 6, 18, SKIN_DARK);

  px(ears, 70, 49, 4, 10, SKIN_DARK);

  head.addChild(ears);

  /*
  ==========================
  PIERCINGS
  ==========================
  */

  const piercings = new Graphics();

  /*
  Gauche
  */

  piercings.circle(10, 59, 2).stroke({
    color: PIERCING,

    width: 1.5,
  });

  piercings.circle(11, 53, 1.2).fill(PIERCING);

  /*
  Droite
  */

  piercings.circle(70, 59, 2).stroke({
    color: PIERCING,

    width: 1.5,
  });

  piercings.circle(69, 53, 1.2).fill(PIERCING);

  head.addChild(piercings);

  /*
  ==========================
  FACE
  ==========================

  Forme volontairement
  symétrique et moins ronde.
  */

  const face = new Graphics();

  /*
  haut
  */

  px(face, 18, 34, 44, 8, SKIN);

  /*
  milieu
  */

  px(face, 16, 42, 48, 18, SKIN);

  /*
  mâchoire
  */

  px(face, 18, 60, 44, 8, SKIN);

  px(face, 20, 68, 40, 4, SKIN);

  px(face, 24, 72, 32, 4, SKIN);

  head.addChild(face);

  /*
  ==========================
  CAP
  ==========================
  */

  const cap = new Graphics();

  /*
  forme principale
  */

  px(cap, 22, 10, 36, 4, CAP);

  px(cap, 18, 14, 44, 4, CAP);

  px(cap, 16, 18, 48, 4, CAP);

  px(cap, 14, 22, 52, 8, CAP);

  px(cap, 16, 30, 48, 4, CAP);

  /*
  visière violette
  */

  px(cap, 12, 34, 56, 4, CAP_DARK);

  px(cap, 10, 38, 60, 4, CAP_DARK);

  /*
  reflets casquette
  */

  px(cap, 22, 18, 10, 3, CAP_LIGHT);

  px(cap, 48, 18, 10, 3, CAP_LIGHT);

  px(cap, 20, 21, 8, 3, CAP_LIGHT);

  px(cap, 52, 21, 8, 3, CAP_LIGHT);

  head.addChild(cap);

  /*
  ==========================
  CAP LOGO
  ==========================
  */

  const logo = new Graphics();

  px(logo, 36, 19, 8, 3, WHITE);

  px(logo, 38, 22, 4, 2, WHITE);

  head.addChild(logo);

  /*
  ==========================
  EYEBROWS
  ==========================
  */

  const brows = new Graphics();

  /*
  gauche
  */

  px(brows, 23, 45, 9, 2, BROW);

  px(brows, 21, 47, 5, 2, BROW);

  /*
  droite
  */

  px(brows, 48, 45, 9, 2, BROW);

  px(brows, 54, 47, 5, 2, BROW);

  head.addChild(brows);

  /*
  ==========================
  EYES
  ==========================
  */

  const eyes = new Graphics();

  /*
  gauche
  */

  px(eyes, 20, 50, 13, 10, WHITE);

  /*
  droite
  */

  px(eyes, 47, 50, 13, 10, WHITE);

  head.addChild(eyes);

  /*
  ==========================
  PUPILS
  ==========================
  */

  leftPupil = new Graphics();

  px(leftPupil, -2, -2, 4, 4, BLACK);

  leftPupil.position.set(28, 56);

  head.addChild(leftPupil);

  rightPupil = new Graphics();

  px(rightPupil, -2, -2, 4, 4, BLACK);

  rightPupil.position.set(55, 56);

  head.addChild(rightPupil);

  /*
  ==========================
  NOSE
  ==========================
  */

  const nose = new Graphics();

  px(nose, 38, 58, 4, 3, SKIN_DARK);

  px(nose, 36, 61, 8, 2, SKIN_DARK);

  head.addChild(nose);

  /*
  ==========================
  MOUSTACHE
  ==========================

  Bien séparée de la barbe.
  */

  const moustache = new Graphics();

  /*
  gauche
  */

  px(moustache, 29, 64, 9, 2, BEARD);

  px(moustache, 27, 66, 10, 2, BEARD);

  /*
  droite
  */

  px(moustache, 42, 64, 9, 2, BEARD);

  px(moustache, 43, 66, 10, 2, BEARD);

  head.addChild(moustache);

  /*
  ==========================
  MOUTH
  ==========================
  */

  const mouth = new Graphics();

  /*
  zone peau entre moustache
  et barbe.
  */

  px(mouth, 35, 68, 10, 4, SKIN);

  /*
  bouche
  */

  px(mouth, 36, 69, 8, 2, "#674438");

  head.addChild(mouth);

  /*
  ==========================
  BEARD
  ==========================

  La barbe part des oreilles,
  suit les joues et la mâchoire
  puis rejoint le menton.
  */

  const beard = new Graphics();

  /*
  ==========================
  LEFT SIDE
  ==========================
  */

  px(beard, 14, 56, 4, 8, BEARD);

  px(beard, 16, 62, 4, 8, BEARD);

  px(beard, 18, 68, 4, 7, BEARD);

  px(beard, 20, 72, 6, 6, BEARD);

  /*
  ==========================
  RIGHT SIDE
  ==========================
  */

  px(beard, 62, 56, 4, 8, BEARD);

  px(beard, 60, 62, 4, 8, BEARD);

  px(beard, 58, 68, 4, 7, BEARD);

  px(beard, 54, 72, 6, 6, BEARD);

  /*
  ==========================
  CHIN
  ==========================
  */

  px(beard, 26, 74, 28, 6, BEARD);

  px(beard, 30, 80, 20, 4, BEARD);

  /*
  petit peu sous la bouche
  sans coller à la moustache
  */

  px(beard, 31, 72, 6, 3, BEARD);

  px(beard, 43, 72, 6, 3, BEARD);

  head.addChild(beard);
}

/*
==========================
MOUSE
==========================
*/

function handlePointerMove(event: PointerEvent) {
  if (!props.canvas) {
    return;
  }

  if (props.screenWidth === 0 || props.screenHeight === 0) {
    return;
  }

  /*
  Canvas position
  dans la page.
  */

  const rect = props.canvas.getBoundingClientRect();

  /*
  Conversion browser
  → coordonnées Pixi.
  */

  const mouseX = ((event.clientX - rect.left) / rect.width) * props.screenWidth;

  const mouseY =
    ((event.clientY - rect.top) / rect.height) * props.screenHeight;

  /*
  Centre approximatif
  des yeux du personnage.
  */

  const centerX = props.x + props.size * 0.4;

  const centerY = props.y + props.size * 0.55;

  const dx = mouseX - centerX;

  const dy = mouseY - centerY;

  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance < 0.001) {
    targetLookX = 0;
    targetLookY = 0;

    return;
  }

  const normalizedX = dx / distance;

  const normalizedY = dy / distance;

  /*
  Maximum déplacement
  des pupilles.
  */

  targetLookX = normalizedX * 3;

  targetLookY = normalizedY * 2.5;
}

/*
==========================
ANIMATE
==========================
*/

function animate() {
  /*
  Smooth movement.
  */

  currentLookX += (targetLookX - currentLookX) * 0.16;

  currentLookY += (targetLookY - currentLookY) * 0.16;

  /*
  ==========================
  EYES
  ==========================
  */

  leftPupil?.position.set(
    28 + currentLookX,

    56 + currentLookY,
  );

  rightPupil?.position.set(
    55 + currentLookX,

    56 + currentLookY,
  );

  /*
  ==========================
  HEAD MOVEMENT
  ==========================

  Très léger.

  Les yeux font
  la majorité de l'effet.
  */

  if (head) {
    head.position.set(
      HEAD_BASE_X + currentLookX * 0.15,

      HEAD_BASE_Y + currentLookY * 0.1,
    );
  }

  animationFrame = requestAnimationFrame(animate);
}

/*
==========================
INIT
==========================
*/

onMounted(() => {
  ensureRoot();

  createCharacter();

  window.addEventListener("pointermove", handlePointerMove);

  animate();
});

/*
==========================
WATCH PARENT
==========================
*/

watch(
  () => props.parentContainer,

  () => {
    ensureRoot();

    if (root && !character) {
      createCharacter();
    }
  },

  {
    immediate: true,
  },
);

/*
==========================
WATCH POSITION
==========================
*/

watch(
  [() => props.x, () => props.y, () => props.size],

  () => {
    ensureRoot();
  },
);

/*
==========================
CLEAN
==========================
*/

onBeforeUnmount(() => {
  window.removeEventListener("pointermove", handlePointerMove);

  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);

    animationFrame = null;
  }

  if (root) {
    root.removeFromParent();

    root.destroy({
      children: true,
    });

    root = null;
  }

  character = null;

  head = null;

  leftPupil = null;

  rightPupil = null;
});
</script>

<template></template>
