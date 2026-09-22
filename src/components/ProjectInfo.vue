<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef, watch } from "vue";

import { Container, Graphics, Text } from "pixi.js";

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
      image: string;
    };

let introAnimationFrame: number | null = null;

let introStartTime = 0;

let titleObject: Text | null = null;
let technologiesObject: Text | null = null;

let animatedProjectId: string | null = null;

const playedDealSounds = new Set<string>();

const contentSlots = ref<ContentSlot[]>([]);

const cardsContainer = shallowRef<Container | null>(null);

const CARD_WIDTH = 215;

const CARD_HEIGHT = CARD_WIDTH * (160 / 110);

const COLUMN_GAP = 45;

const CARD_GAP = 18;

const HAND_HEIGHT = 200;

function create() {
  if (!props.parentContainer) {
    return;
  }

  if (!container) {
    container = new Container();

    container.sortableChildren = true;

    props.parentContainer.addChild(container);

    /*
    Container uniquement
    pour les ContentCards.
    */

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

  /*
  ==========================
  TITLE FADE
  ==========================
  */

  const titleDuration = 350;

  const titleProgress = Math.min(elapsed / titleDuration, 1);

  if (titleObject) {
    titleObject.alpha = titleProgress;
  }

  /*
  ==========================
  CARDS
  ==========================

  Les cartes commencent après
  le fade du titre.
  */

  const cardsStart = 280;

  let allFinished = true;

  contentSlots.value.forEach((slot) => {
    const cardElapsed = elapsed - cardsStart - slot.delay;

    /*
      Cette carte n'a pas
      encore commencé.
      */

    if (cardElapsed < 0) {
      allFinished = false;
      return;
    }

    const duration = 550;

    const progress = Math.min(cardElapsed / duration, 1);

    const eased = easeOutBack(progress);

    /*
      départ :
      hors écran en haut

      arrivée :
      targetY
      */

    const startY = -props.gameHeight / 2 - slot.height - 80;

    slot.y = startY + (slot.targetY - startY) * eased;

    if (progress < 1) {
      allFinished = false;
    }

    if (cardElapsed < 0) {
      allFinished = false;
      return;
    }

    /*
==========================
DEAL SOUND
==========================

La carte vient juste
de commencer son animation.
*/

    if (!playedDealSounds.has(slot.id)) {
      playedDealSounds.add(slot.id);

      soundManager.playDeal();
    }
  });

  /*
  Continue jusqu'à ce que
  tout soit terminé.
  */

  if (!allFinished) {
    introAnimationFrame = requestAnimationFrame(animateProjectIntro);
  }
}

function render() {
  if (!container) return;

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

  technologiesObject = new Text({
    text: project.technologies?.join(" · ") ?? "",

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 15,

      fill: "#202020",

      align: "right",

      wordWrap: true,

      wordWrapWidth: 500,
    },
  });

  technologiesObject.anchor.set(1, 0);

  technologiesObject.alpha = 0.75;

  technologiesObject.position.set(
    props.gameWidth / 2 - 40,
    -props.gameHeight / 2 + 40,
  );

  container.addChild(technologiesObject);

  //title up

  titleObject = new Text({
    text: project.title,

    style: {
      fontFamily: "Coral Pixels Local",

      fontSize: 48,

      fill: "#ffffff",

      stroke: {
        color: project.titleStrokeColor,

        width: 10,
      },
    },
  });

  titleObject.anchor.set(0.5);

  titleObject.alpha = 0;

  container.addChild(titleObject);

  /*
==========================
LAYOUT POSITION
==========================
*/

  /*
Largeur totale des 3 colonnes.
*/

  const totalWidth = CARD_WIDTH * 3 + COLUMN_GAP * 2;

  const startX = -totalWidth / 2;

  const gameTop = -props.gameHeight / 2;

  const handTop = props.handY - HAND_HEIGHT / 2;

  const availableCenterY = (gameTop + handTop) / 2;

  const TITLE_GAP = 25;

  const blockHeight = titleObject.height + TITLE_GAP + CARD_HEIGHT;

  const blockTop = availableCenterY - blockHeight / 2;

  titleObject.position.set(
    0,

    blockTop + titleObject.height / 2,
  );

  const gridTop = blockTop + titleObject.height + TITLE_GAP;

  const newSlots: ContentSlot[] = [];

  project.layout.forEach((layout, index) => {
    const x = startX + index * (CARD_WIDTH + COLUMN_GAP);

    const y = gridTop;

    /*
    Contenu correspondant
    à cette colonne.
    */

    const content = project.content[index];

    /*
    ==========================
    LARGE
    ==========================
    */

    if (layout === "large" && content.type === "large") {
      newSlots.push({
        id: `${project.id}-${index}-large`,

        type: "large",

        x,

        /*
    Départ hors écran en haut
    */
        y: -props.gameHeight / 2 - CARD_HEIGHT - 80,

        /*
    Position finale
    */
        targetY: y,

        width: CARD_WIDTH,

        height: CARD_HEIGHT,

        index,

        /*
    Décalage distribution
    */
        delay: index * 120,

        title: content.title,

        text: content.text,
      });

      return;
    }

    /*
    ==========================
    SPLIT
    ==========================
    */

    if (layout === "split" && content.type === "split") {
      const smallHeight = (CARD_HEIGHT - CARD_GAP) / 2;

      /*
      TOP
      */

      newSlots.push({
        id: `${project.id}-${index}-top`,

        type: "small",

        x,

        y: -props.gameHeight / 2 - smallHeight - 80,

        targetY: y,

        width: CARD_WIDTH,

        height: smallHeight,

        index: index * 2,

        delay: index * 120,

        title: content.cards[0].title,

        image: content.cards[0].image,
      });

      /*
      BOTTOM
      */

      newSlots.push({
        id: `${project.id}-${index}-bottom`,

        type: "small",

        x,

        y: -props.gameHeight / 2 - smallHeight - 80,

        targetY: y + smallHeight + CARD_GAP,

        width: CARD_WIDTH,

        height: smallHeight,

        index: index * 2 + 1,

        /*
  Celui du dessous arrive
  légèrement après celui du dessus.
  */

        delay: index * 120 + 90,

        title: content.cards[1].title,

        image: content.cards[1].image,
      });
    }
  });

  contentSlots.value = newSlots;

  contentSlots.value = newSlots;

  /*
Stop ancienne intro
si besoin.
*/

  if (introAnimationFrame !== null) {
    cancelAnimationFrame(introAnimationFrame);
  }

  /*
Lance nouvelle intro.
*/

  introStartTime = performance.now();

  introAnimationFrame = requestAnimationFrame(animateProjectIntro);
}

watch(
  [
    () => props.parentContainer,
    () => props.projectId,
    () => props.handY,
    () => props.gameHeight,
    () => store.phase,
  ],

  () => {
    create();
  },

  {
    immediate: true,
  },
);

//clean function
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
      :image="slot.image"
    />
  </template>
</template>
