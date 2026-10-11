<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef, watch } from "vue";

import { Container, Text } from "pixi.js";

import { usePortfolioStore } from "../stores/portfolio";

import LargeContentCard from "./LargeContentCard.vue";
import SmallContentCard from "./SmallContentCard.vue";
import { soundManager } from "../audio/SoundManager";

const props = defineProps<{
  parentContainer: Container | null;
  projectId: string | null;
  handY: number;
  gameWidth: number;
  gameHeight: number;
}>();

const store = usePortfolioStore();

let container: Container | null = null;

type ContentSlot =
  | {
      id: string;
      type: "large";

      x: number;
      y: number;
      targetY: number;

      width: number;
      height: number;

      index: number;
      delay: number;

      title: string;
      text: string;
      link?: string;
    }
  | {
      id: string;
      type: "small";

      x: number;
      y: number;
      targetY: number;

      width: number;
      height: number;

      index: number;
      delay: number;

      title: string;

      mediaType: "image" | "video";

      image?: string;
      video?: string;
      link?: string;
    };

let introAnimationFrame: number | null = null;

let introStartTime = 0;

let titleObject: Text | null = null;
let technologiesObject: Text | null = null;

let animatedProjectId: string | null = null;

const playedDealSounds = new Set<string>();

const contentSlots = ref<ContentSlot[]>([]);

const cardsContainer = shallowRef<Container | null>(null);

let cardWidth = 215;
let cardHeight = cardWidth * (160 / 110);
let columnGap = 45;
let cardGap = 18;
let handHeight = 200;

function create() {
  if (!props.parentContainer) {
    return;
  }

  if (!container) {
    container = new Container();

    container.sortableChildren = true;

    props.parentContainer.addChild(container);

    const cards = new Container();

    cards.sortableChildren = true;

    cards.zIndex = 0;

    container.addChild(cards);

    cardsContainer.value = cards;
  }

  render();
}

function easeOutBack(t: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;

  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function animateProjectIntro() {
  const now = performance.now();

  const elapsed = now - introStartTime;

  const titleDuration = 350;

  const titleProgress = Math.min(elapsed / titleDuration, 1);

  if (titleObject) {
    titleObject.alpha = titleProgress;
  }

  const cardsStart = 280;

  let allFinished = true;

  contentSlots.value.forEach((slot) => {
    const cardElapsed = elapsed - cardsStart - slot.delay;

    if (cardElapsed < 0) {
      allFinished = false;

      return;
    }

    const duration = 550;

    const progress = Math.min(cardElapsed / duration, 1);

    const eased = easeOutBack(progress);

    const startY = -props.gameHeight / 2 - slot.height - 80;

    slot.y = startY + (slot.targetY - startY) * eased;

    if (progress < 1) {
      allFinished = false;
    }

    if (!playedDealSounds.has(slot.id)) {
      playedDealSounds.add(slot.id);

      soundManager.playDeal();
    }
  });

  if (!allFinished) {
    introAnimationFrame = requestAnimationFrame(animateProjectIntro);
  }
}

function render() {
  if (!container) {
    return;
  }

  if (introAnimationFrame !== null) {
    cancelAnimationFrame(introAnimationFrame);

    introAnimationFrame = null;
  }

  if (titleObject) {
    titleObject.removeFromParent();

    titleObject.destroy();

    titleObject = null;
  }

  if (technologiesObject) {
    technologiesObject.removeFromParent();

    technologiesObject.destroy();

    technologiesObject = null;
  }

  contentSlots.value = [];

  if (!props.projectId) {
    container.visible = false;

    return;
  }

  const project = store.getProjectById(props.projectId);

  if (!project || store.phase !== "project") {
    container.visible = false;

    animatedProjectId = null;

    return;
  }

  if (animatedProjectId !== project.id) {
    playedDealSounds.clear();

    animatedProjectId = project.id;
  }

  container.visible = true;

  const compactLandscape =
    props.gameWidth > props.gameHeight && props.gameHeight <= 600;

  technologiesObject = new Text({
    text: project.technologies?.join(" · ") ?? "",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: compactLandscape
        ? Math.max(5.5, Math.min(7, props.gameWidth / 55))
        : 15,

      fill: "#202020",

      align: "right",

      wordWrap: true,

      wordWrapWidth: compactLandscape
        ? Math.min(170, props.gameWidth * 0.38)
        : 500,
    },
  });

  technologiesObject.anchor.set(1, 0);

  technologiesObject.alpha = 0.75;

  technologiesObject.position.set(
    props.gameWidth / 2 - (compactLandscape ? 42 : 40),

    -props.gameHeight / 2 + (compactLandscape ? 48 : 40),
  );

  container.addChild(technologiesObject);

  titleObject = new Text({
    text: project.title,

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: compactLandscape
        ? Math.max(16, Math.min(22, props.gameWidth / 18))
        : 48,

      fill: "#ffffff",

      stroke: {
        color: project.titleStrokeColor,

        width: compactLandscape ? 4 : 10,
      },
    },
  });

  titleObject.anchor.set(0.5);

  titleObject.alpha = 0;

  container.addChild(titleObject);

  if (compactLandscape) {
    const availableWidth = Math.max(300, props.gameWidth - 24);

    cardWidth = Math.min(215, (availableWidth - 12) / 3);
    cardWidth = Math.min(cardWidth, props.gameHeight * 0.25);
    columnGap = 4;
    cardGap = 6;
    handHeight = 145;
  } else {
    cardWidth = 215;
    columnGap = 45;
    cardGap = 18;
    handHeight = 200;
  }

  cardHeight = cardWidth * (160 / 110);

  const totalWidth = cardWidth * 3 + columnGap * 2;

  const startX = -totalWidth / 2;

  const gameTop = -props.gameHeight / 2;

  const handTop = props.handY - handHeight / 2;

  const availableCenterY = (gameTop + handTop) / 2;

  const TITLE_GAP = 25;

  const blockHeight = titleObject.height + TITLE_GAP + cardHeight;

  const blockTop = availableCenterY - blockHeight / 2;

  titleObject.position.set(
    0,

    blockTop + titleObject.height / 2,
  );

  const gridTop = blockTop + titleObject.height + TITLE_GAP;

  const newSlots: ContentSlot[] = [];

  project.layout.forEach((layout, index) => {
    const x = startX + index * (cardWidth + columnGap);

    const y = gridTop;

    const content = project.content[index];

    if (layout === "large" && content.type === "large") {
      newSlots.push({
        id: `${project.id}-${index}-large`,

        type: "large",

        x,

        y: -props.gameHeight / 2 - cardHeight - 80,

        targetY: y,

        width: cardWidth,

        height: cardHeight,

        index,

        delay: index * 120,

        title: content.title,

        text: content.text,

        link: content.link,
      });

      return;
    }

    if (layout === "split" && content.type === "split") {
      const smallHeight = (cardHeight - cardGap) / 2;

      const topCard = content.cards[0];

      const bottomCard = content.cards[1];

      newSlots.push({
        id: `${project.id}-${index}-top`,

        type: "small",

        x,

        y: -props.gameHeight / 2 - smallHeight - 80,

        targetY: y,

        width: cardWidth,

        height: smallHeight,

        index: index * 2,

        delay: index * 120,

        title: topCard.title,

        mediaType: topCard.type,

        image: topCard.image,

        video: topCard.video,

        link: topCard.link,
      });

      newSlots.push({
        id: `${project.id}-${index}-bottom`,

        type: "small",

        x,

        y: -props.gameHeight / 2 - smallHeight - 80,

        targetY: y + smallHeight + cardGap,

        width: cardWidth,

        height: smallHeight,

        index: index * 2 + 1,

        delay: index * 120 + 90,

        title: bottomCard.title,

        mediaType: bottomCard.type,

        image: bottomCard.image,

        video: bottomCard.video,

        link: bottomCard.link,
      });
    }
  });

  contentSlots.value = newSlots;

  if (introAnimationFrame !== null) {
    cancelAnimationFrame(introAnimationFrame);
  }

  introStartTime = performance.now();

  introAnimationFrame = requestAnimationFrame(animateProjectIntro);
}

watch(
  [
    () => props.parentContainer,

    () => props.projectId,

    () => props.handY,

    () => props.gameHeight,

    () => props.gameWidth,

    () => store.phase,
  ],

  () => {
    create();
  },

  {
    immediate: true,
  },
);

onBeforeUnmount(() => {
  if (container) {
    container.removeFromParent();

    container.destroy({
      children: true,
    });

    container = null;
  }

  if (introAnimationFrame !== null) {
    cancelAnimationFrame(introAnimationFrame);

    introAnimationFrame = null;
  }
});
</script>

<template>
  <template v-for="slot in contentSlots" :key="slot.id">
    <LargeContentCard
      v-if="slot.type === 'large'"
      :id="slot.id"
      :parent-container="cardsContainer"
      :x="slot.x"
      :y="slot.y"
      :width="slot.width"
      :height="slot.height"
      :index="slot.index"
      :title="slot.title"
      :text="slot.text"
      :link="slot.link"
    />

    <SmallContentCard
      v-else
      :id="slot.id"
      :parent-container="cardsContainer"
      :x="slot.x"
      :y="slot.y"
      :width="slot.width"
      :height="slot.height"
      :index="slot.index"
      :title="slot.title"
      :type="slot.mediaType"
      :image="slot.image"
      :video="slot.video"
      :link="slot.link"
    />
  </template>
</template>
