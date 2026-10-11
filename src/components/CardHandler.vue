<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, watch } from "vue";

import { Graphics, type Container } from "pixi.js";

import Card from "./Card.vue";

import { usePortfolioStore, type PortfolioCard } from "../stores/portfolio";

const props = defineProps<{
  parentContainer: Container | null;
  handY: number;
  centerX: number;
  availableWidth: number;
  availableHeight: number;
}>();

const store = usePortfolioStore();

/*
==========================
HAND BACKGROUND
==========================
*/

const HAND_HEIGHT = 190;

let handBackground: Graphics | null = null;

function createHandBackground() {
  if (!props.parentContainer) return;

  if (!handBackground) {
    handBackground = new Graphics();

    handBackground.zIndex = -100;
  }

  const cardScale = getCardScale();
  const handWidth = Math.min(650, Math.max(260, props.availableWidth));
  const handHeight = HAND_HEIGHT * cardScale;

  handBackground
    .clear()
    .roundRect(
      props.centerX - handWidth / 2,

      props.handY - handHeight / 2,

      handWidth,
      handHeight,

      24,
    )
    .fill({
      color: "#050505",
      alpha: 0.55,
    })
    .stroke({
      color: "#ffffff",
      width: 2,
      alpha: 0.1,
    });

  if (handBackground.parent !== props.parentContainer) {
    props.parentContainer.addChild(handBackground);
  }
}

watch(
  [
    () => props.parentContainer,
    () => props.handY,
    () => props.centerX,
    () => props.availableWidth,
    () => props.availableHeight,
  ],

  () => {
    createHandBackground();
  },

  {
    immediate: true,
  },
);

/*
==========================
CARD LAYOUT
==========================
*/

const CARD_WIDTH = 110;

const CARD_GAP = 20;

const MAX_SPACING = CARD_WIDTH + CARD_GAP;

/*
==========================
RANDOM ROTATIONS
==========================
*/

const rotations = reactive(new Map<string, number>());

function getRandomRotation(card: PortfolioCard) {
  if (!rotations.has(card.id)) {
    const rotation = (Math.random() - 0.5) * 0.17;

    rotations.set(card.id, rotation);
  }

  return rotations.get(card.id) ?? 0;
}

/*
==========================
HELPERS
==========================
*/

function getSpacing(count: number) {
  if (count <= 1) {
    return 0;
  }

  const handWidth = Math.min(650, Math.max(260, props.availableWidth));
  const compact = props.availableWidth < 500;
  const scaledCardWidth = CARD_WIDTH * getCardScale();
  const maxSpacing = compact ? scaledCardWidth + 10 : MAX_SPACING;

  return Math.min(maxSpacing, handWidth / (count - 1));
}

function getCardScale() {
  const compact = props.availableWidth < 500;

  if (compact) {
    return Math.max(
      0.44,
      Math.min(props.availableWidth / 650, props.availableHeight / 380),
    );
  }

  return Math.min(
    1,
    Math.max(0.58, props.availableWidth / 650),
    Math.max(0.58, props.availableHeight / 300),
  );
}

/*
==========================
LAYOUT
==========================
*/

const cardsLayout = computed(() => {
  const allCards = store.handCards;

  const selectedId = store.selectedProject?.id ?? null;

  /*
    ==========================
    CARTES QUI RESTENT EN MAIN
    ==========================

    La carte sélectionnée est exclue
    DU CALCUL du layout.

    Mais elle n'est PAS supprimée
    de handCards.

    Donc son composant reste vivant
    et peut voler vers le centre.
    */

  const remainingCards = selectedId
    ? allCards.filter((card) => card.id !== selectedId)
    : allCards;

  /*
    Layout des cartes restantes.
    */

  const remainingPositions = new Map<
    string,
    {
      x: number;
      y: number;
      rotation: number;
      index: number;
    }
  >();

  const remainingCount = remainingCards.length;

  const remainingSpacing = getSpacing(remainingCount);

  remainingCards.forEach((card, index) => {
    const centeredIndex = index - (remainingCount - 1) / 2;

    const x = props.centerX + centeredIndex * remainingSpacing;

    const y = props.handY + Math.abs(centeredIndex) * 8;

    const fanRotation = centeredIndex * 0.025;

    remainingPositions.set(
      card.id,

      {
        x,

        y,

        rotation: getRandomRotation(card) + fanRotation,

        index,
      },
    );
  });

  /*
    ==========================
    POSITION ORIGINALE
    DE LA CARTE SELECTIONNEE
    ==========================

    On garde sa position dans
    l'ancienne main.

    Card.vue va ensuite l'animer
    vers (0, 0).
    */

  const fullCount = allCards.length;

  const fullSpacing = getSpacing(fullCount);

  return allCards.map((card, originalIndex) => {
    /*
        Carte sélectionnée.
        */

    if (card.id === selectedId) {
      const centeredIndex = originalIndex - (fullCount - 1) / 2;

      return {
        card,

        x: props.centerX + centeredIndex * fullSpacing,

        y: props.handY + Math.abs(centeredIndex) * 8,

        rotation: getRandomRotation(card) + centeredIndex * 0.025,

        /*
            Elle passera de toute
            façon devant dans Card.vue.
            */

        index: originalIndex,
      };
    }

    /*
        Carte normale.
        */

    const position = remainingPositions.get(card.id);

    return {
      card,

      x: position?.x ?? props.centerX,

      y: position?.y ?? props.handY,

      rotation: position?.rotation ?? 0,

      index: position?.index ?? originalIndex,
    };
  });
});

/*
==========================
CLEANUP
==========================
*/

onBeforeUnmount(() => {
  if (handBackground) {
    handBackground.removeFromParent();

    handBackground.destroy();

    handBackground = null;
  }
});
</script>

<template>
  <Card
    v-for="item in cardsLayout"
    :key="item.card.id"
    :parent-container="props.parentContainer"
    :card="item.card"
    :x="item.x"
    :y="item.y"
    :rotation="item.rotation"
    :index="item.index"
    :scale="getCardScale()"
  />
</template>
