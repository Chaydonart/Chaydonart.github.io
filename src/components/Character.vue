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

let root: Container | null = null;
let character: Container | null = null;
let head: Container | null = null;

let leftPupil: Graphics | null = null;
let rightPupil: Graphics | null = null;

let dizzyLayer: Container | null = null;

let targetLookX = 0;
let targetLookY = 0;

let currentLookX = 0;
let currentLookY = 0;

let animationFrame: number | null = null;

let isDizzy = false;
let dizzyStartTime = 0;

const DIZZY_DURATION = 3000;
const DIZZY_RECOVERY_DURATION = 1000;

let lastPointerAngle: number | null = null;
let lastPointerTime = 0;

let accumulatedRotation = 0;
let rotationStartTime = 0;

const REQUIRED_TURNS = 4;
const MAX_ROTATION_DURATION = 2300;
const MAX_SAMPLE_GAP = 220;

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

function createPixelStar() {
  const star = new Container();

  const graphic = new Graphics();

  px(graphic, -2, -7, 4, 14, "#FFE45C");

  px(graphic, -7, -2, 14, 4, "#FFE45C");

  px(graphic, -3, -3, 6, 6, "#FFFFFF");

  px(graphic, -1, -1, 2, 2, "#FFE45C");

  star.addChild(graphic);

  return star;
}

function createDizzyStars() {
  if (!root) return;

  dizzyLayer = new Container();

  dizzyLayer.visible = false;

  dizzyLayer.position.set(50, 28);

  const stars = [
    [-31, 0],
    [-19, -18],
    [4, -24],
    [25, -14],
    [32, 7],
  ];

  stars.forEach(([x, y], index) => {
    const star = createPixelStar();

    star.position.set(x, y);

    star.scale.set(index % 2 === 0 ? 0.75 : 0.6);

    dizzyLayer?.addChild(star);
  });

  root.addChild(dizzyLayer);
}

function resetCircleDetection() {
  lastPointerAngle = null;
  lastPointerTime = 0;

  accumulatedRotation = 0;
  rotationStartTime = 0;
}

function startDizzy() {
  if (isDizzy) return;

  isDizzy = true;

  dizzyStartTime = performance.now();

  targetLookX = 0;
  targetLookY = 0;

  resetCircleDetection();

  if (dizzyLayer) {
    dizzyLayer.visible = true;

    dizzyLayer.alpha = 1;

    dizzyLayer.rotation = 0;
  }
}

function stopDizzy() {
  isDizzy = false;

  currentLookX = 0;
  currentLookY = 0;

  targetLookX = 0;
  targetLookY = 0;

  leftPupil?.position.set(28, 56);

  rightPupil?.position.set(55, 56);

  head?.position.set(HEAD_BASE_X, HEAD_BASE_Y);

  if (dizzyLayer) {
    dizzyLayer.visible = false;

    dizzyLayer.alpha = 1;

    dizzyLayer.rotation = 0;
  }
}

function detectCircularMovement(dx: number, dy: number, distance: number) {
  if (isDizzy) return;

  const now = performance.now();

  const minimumRadius = props.size * 0.2;

  const maximumRadius = props.size * 2.5;

  if (distance < minimumRadius || distance > maximumRadius) {
    resetCircleDetection();

    return;
  }

  const angle = Math.atan2(dy, dx);

  if (lastPointerAngle === null || now - lastPointerTime > MAX_SAMPLE_GAP) {
    lastPointerAngle = angle;

    lastPointerTime = now;

    rotationStartTime = now;

    accumulatedRotation = 0;

    return;
  }

  let delta = angle - lastPointerAngle;

  if (delta > Math.PI) {
    delta -= Math.PI * 2;
  }

  if (delta < -Math.PI) {
    delta += Math.PI * 2;
  }

  lastPointerAngle = angle;

  lastPointerTime = now;

  if (now - rotationStartTime > MAX_ROTATION_DURATION) {
    rotationStartTime = now;

    accumulatedRotation = 0;
  }

  if (Math.abs(delta) < 0.008) {
    return;
  }

  accumulatedRotation += delta;

  const requiredRotation = Math.PI * 2 * REQUIRED_TURNS;

  if (Math.abs(accumulatedRotation) >= requiredRotation) {
    startDizzy();
  }
}

function createCharacter() {
  if (!root) return;

  root.removeChildren().forEach((child) => {
    child.destroy({
      children: true,
    });
  });

  leftPupil = null;
  rightPupil = null;
  dizzyLayer = null;

  isDizzy = false;

  const mask = new Graphics();

  mask.roundRect(0, 0, 100, 100, 8).fill("#ffffff");

  root.addChild(mask);

  character = new Container();

  character.mask = mask;

  root.addChild(character);

  const body = new Graphics();

  px(body, 20, 82, 60, 18, "#111111");

  px(body, 26, 76, 48, 24, "#111111");

  px(body, 43, 69, 14, 12, SKIN_DARK);

  character.addChild(body);

  head = new Container();

  head.position.set(HEAD_BASE_X, HEAD_BASE_Y);

  character.addChild(head);

  const ears = new Graphics();

  px(ears, 10, 45, 6, 18, SKIN_DARK);

  px(ears, 8, 49, 4, 10, SKIN_DARK);

  px(ears, 64, 45, 6, 18, SKIN_DARK);

  px(ears, 70, 49, 4, 10, SKIN_DARK);

  head.addChild(ears);

  const piercings = new Graphics();

  piercings.circle(10, 59, 2).stroke({
    color: PIERCING,
    width: 1.5,
  });

  piercings.circle(11, 53, 1.2).fill(PIERCING);

  piercings.circle(70, 59, 2).stroke({
    color: PIERCING,
    width: 1.5,
  });

  piercings.circle(69, 53, 1.2).fill(PIERCING);

  head.addChild(piercings);

  const face = new Graphics();

  px(face, 18, 34, 44, 8, SKIN);

  px(face, 16, 42, 48, 18, SKIN);

  px(face, 18, 60, 44, 8, SKIN);

  px(face, 20, 68, 40, 4, SKIN);

  px(face, 24, 72, 32, 4, SKIN);

  head.addChild(face);

  const cap = new Graphics();

  px(cap, 22, 10, 36, 4, CAP);

  px(cap, 18, 14, 44, 4, CAP);

  px(cap, 16, 18, 48, 4, CAP);

  px(cap, 14, 22, 52, 8, CAP);

  px(cap, 16, 30, 48, 4, CAP);

  px(cap, 12, 34, 56, 4, CAP_DARK);

  px(cap, 10, 38, 60, 4, CAP_DARK);

  px(cap, 22, 18, 10, 3, CAP_LIGHT);

  px(cap, 48, 18, 10, 3, CAP_LIGHT);

  px(cap, 20, 21, 8, 3, CAP_LIGHT);

  px(cap, 52, 21, 8, 3, CAP_LIGHT);

  head.addChild(cap);

  const logo = new Graphics();

  px(logo, 36, 19, 8, 3, WHITE);

  px(logo, 38, 22, 4, 2, WHITE);

  head.addChild(logo);

  const brows = new Graphics();

  px(brows, 23, 45, 9, 2, BROW);

  px(brows, 21, 47, 5, 2, BROW);

  px(brows, 48, 45, 9, 2, BROW);

  px(brows, 54, 47, 5, 2, BROW);

  head.addChild(brows);

  const eyes = new Graphics();

  px(eyes, 20, 50, 13, 10, WHITE);

  px(eyes, 47, 50, 13, 10, WHITE);

  head.addChild(eyes);

  leftPupil = new Graphics();

  px(leftPupil, -2, -2, 4, 4, BLACK);

  leftPupil.position.set(28, 56);

  head.addChild(leftPupil);

  rightPupil = new Graphics();

  px(rightPupil, -2, -2, 4, 4, BLACK);

  rightPupil.position.set(55, 56);

  head.addChild(rightPupil);

  const nose = new Graphics();

  px(nose, 38, 58, 4, 3, SKIN_DARK);

  px(nose, 36, 61, 8, 2, SKIN_DARK);

  head.addChild(nose);

  const moustache = new Graphics();

  px(moustache, 29, 64, 9, 2, BEARD);

  px(moustache, 27, 66, 10, 2, BEARD);

  px(moustache, 42, 64, 9, 2, BEARD);

  px(moustache, 43, 66, 10, 2, BEARD);

  head.addChild(moustache);

  const mouth = new Graphics();

  px(mouth, 35, 68, 10, 4, SKIN);

  px(mouth, 36, 69, 8, 2, "#674438");

  head.addChild(mouth);

  const beard = new Graphics();

  px(beard, 14, 56, 4, 8, BEARD);

  px(beard, 16, 62, 4, 8, BEARD);

  px(beard, 18, 68, 4, 7, BEARD);

  px(beard, 20, 72, 6, 6, BEARD);

  px(beard, 62, 56, 4, 8, BEARD);

  px(beard, 60, 62, 4, 8, BEARD);

  px(beard, 58, 68, 4, 7, BEARD);

  px(beard, 54, 72, 6, 6, BEARD);

  px(beard, 26, 74, 28, 6, BEARD);

  px(beard, 30, 80, 20, 4, BEARD);

  px(beard, 31, 72, 6, 3, BEARD);

  px(beard, 43, 72, 6, 3, BEARD);

  head.addChild(beard);

  createDizzyStars();
}

function handlePointerMove(event: PointerEvent) {
  if (!props.canvas) {
    return;
  }

  if (props.screenWidth === 0 || props.screenHeight === 0) {
    return;
  }

  if (isDizzy) {
    return;
  }

  const rect = props.canvas.getBoundingClientRect();

  const mouseX = ((event.clientX - rect.left) / rect.width) * props.screenWidth;

  const mouseY =
    ((event.clientY - rect.top) / rect.height) * props.screenHeight;

  const centerX = props.x + props.size * 0.5;

  const centerY = props.y + props.size * 0.5;

  const dx = mouseX - centerX;

  const dy = mouseY - centerY;

  const distance = Math.sqrt(dx * dx + dy * dy);

  detectCircularMovement(dx, dy, distance);

  if (isDizzy) {
    return;
  }

  if (distance < 0.001) {
    targetLookX = 0;
    targetLookY = 0;

    return;
  }

  const normalizedX = dx / distance;

  const normalizedY = dy / distance;

  targetLookX = normalizedX * 3;

  targetLookY = normalizedY * 2.5;
}

function animate() {
  if (isDizzy) {
    const elapsed = performance.now() - dizzyStartTime;

    const seconds = elapsed / 1000;

    const recoveryStart = DIZZY_DURATION - DIZZY_RECOVERY_DURATION;

    let intensity = 1;

    if (elapsed > recoveryStart) {
      intensity = 1 - (elapsed - recoveryStart) / DIZZY_RECOVERY_DURATION;

      intensity = Math.max(0, intensity);
    }

    const eyeAngle = seconds * 14;

    const dizzyX = Math.cos(eyeAngle) * 3 * intensity;

    const dizzyY = Math.sin(eyeAngle) * 2.5 * intensity;

    leftPupil?.position.set(28 + dizzyX, 56 + dizzyY);

    rightPupil?.position.set(55 + dizzyX, 56 + dizzyY);

    if (head) {
      head.position.set(
        HEAD_BASE_X + Math.sin(seconds * 15) * 1.8 * intensity,

        HEAD_BASE_Y + Math.cos(seconds * 11) * 0.8 * intensity,
      );

      head.rotation = Math.sin(seconds * 10) * 0.025 * intensity;
    }

    if (dizzyLayer) {
      dizzyLayer.visible = true;

      dizzyLayer.rotation += 0.055 * intensity;

      dizzyLayer.alpha = intensity;

      dizzyLayer.children.forEach((child, index) => {
        const pulse = 0.7 + Math.sin(seconds * 10 + index) * 0.15;

        child.scale.set(pulse * intensity);
      });
    }

    if (elapsed >= DIZZY_DURATION) {
      if (head) {
        head.rotation = 0;
      }

      stopDizzy();
    }

    animationFrame = requestAnimationFrame(animate);

    return;
  }

  currentLookX += (targetLookX - currentLookX) * 0.16;

  currentLookY += (targetLookY - currentLookY) * 0.16;

  leftPupil?.position.set(
    28 + currentLookX,

    56 + currentLookY,
  );

  rightPupil?.position.set(
    55 + currentLookX,

    56 + currentLookY,
  );

  if (head) {
    head.rotation = 0;

    head.position.set(
      HEAD_BASE_X + currentLookX * 0.15,

      HEAD_BASE_Y + currentLookY * 0.1,
    );
  }

  animationFrame = requestAnimationFrame(animate);
}

onMounted(() => {
  ensureRoot();

  createCharacter();

  window.addEventListener("pointermove", handlePointerMove);

  animate();
});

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

watch(
  [() => props.x, () => props.y, () => props.size],

  () => {
    ensureRoot();
  },
);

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

  dizzyLayer = null;
});
</script>

<template></template>
