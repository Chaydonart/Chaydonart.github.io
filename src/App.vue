<script setup lang="ts">
import { computed } from "vue";

import IntroScreen from "./components/IntroScreen.vue";
import MainScreen from "./components/MainScreen.vue";

import { usePortfolioStore } from "./stores/portfolio";

const store = usePortfolioStore();

const transitionClass = computed(() => {
  return `transition-${store.transition}`;
});
</script>

<template>
  <main class="app">
    <!--
    L'écran actuel.
    Intro ou Main.
    -->
    <div class="screen-stage" :class="transitionClass">
      <IntroScreen v-if="store.screen === 'intro'" />

      <MainScreen v-else />
    </div>

    <!--
    Flash CRT lors de
    l'extinction / allumage.
    -->
    <div class="crt-transition" :class="transitionClass">
      <div class="crt-line"></div>
    </div>

    <div class="portrait-mobile-lock">
      <p>RETOURNEZ VOTRE TELEPHONE</p>
      <span>PUIS RECHARGEZ LA PAGE</span>
    </div>
  </main>
</template>

<style>
html,
body,
#app {
  width: 100%;
  height: 100%;

  margin: 0;

  overflow: hidden;

  background: #050505;
}

* {
  box-sizing: border-box;
}

.app {
  position: fixed;
  inset: 0;

  width: 100vw;
  height: 100vh;

  background: #050505;

  overflow: hidden;
}

/*
==========================================
SCREEN
==========================================
*/

.screen-stage {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;

  transform-origin: center center;
}

/*
==========================================
TV OFF
==========================================
*/

.screen-stage.transition-closing {
  animation: tv-shutdown 420ms cubic-bezier(0.75, 0, 0.25, 1) forwards;
}

@keyframes tv-shutdown {
  /*
  Image normale
  */

  0% {
    transform: scaleX(1) scaleY(1);

    filter: brightness(1) contrast(1);

    opacity: 1;
  }

  /*
  Petit flash lumineux
  */

  35% {
    transform: scaleX(1.01) scaleY(0.95);

    filter: brightness(1.8) contrast(1.3);

    opacity: 1;
  }

  /*
  L'image s'écrase
  verticalement
  */

  72% {
    transform: scaleX(0.96) scaleY(0.018);

    filter: brightness(4) contrast(2);

    opacity: 1;
  }

  /*
  Ligne horizontale
  */

  88% {
    transform: scaleX(0.35) scaleY(0.008);

    filter: brightness(6);

    opacity: 1;
  }

  /*
  extinction
  */

  100% {
    transform: scaleX(0) scaleY(0);

    filter: brightness(8);

    opacity: 0;
  }
}

/*
==========================================
BLACK
==========================================
*/

.screen-stage.transition-black {
  transform: scaleX(0) scaleY(0);

  opacity: 0;
}

/*
==========================================
TV POWER ON
==========================================
*/

.screen-stage.transition-opening {
  animation: tv-power-on 700ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}

@keyframes tv-power-on {
  0% {
    transform: scaleX(0) scaleY(0);

    opacity: 0;

    filter: brightness(7) contrast(2);
  }

  /*
  point → ligne
  */

  12% {
    transform: scaleX(0.35) scaleY(0.008);

    opacity: 1;

    filter: brightness(6) contrast(2);
  }

  25% {
    transform: scaleX(1) scaleY(0.015);

    opacity: 1;

    filter: brightness(4);
  }

  /*
  Ouverture verticale
  */

  48% {
    transform: scaleX(1) scaleY(1.04);

    opacity: 1;

    filter: brightness(2) contrast(1.4);
  }

  /*
  Premier flicker
  */

  58% {
    opacity: 0.3;

    filter: brightness(0.6);
  }

  64% {
    opacity: 1;

    filter: brightness(1.8);
  }

  /*
  Deuxième flicker
  */

  71% {
    opacity: 0.55;
  }

  77% {
    opacity: 1;

    filter: brightness(1.35);
  }

  /*
  stabilisation
  */

  100% {
    transform: scaleX(1) scaleY(1);

    opacity: 1;

    filter: brightness(1) contrast(1);
  }
}

/*
==========================================
FLASH CRT
==========================================
*/

.crt-transition {
  position: fixed;
  inset: 0;

  pointer-events: none;

  z-index: 99999;

  display: flex;

  align-items: center;
  justify-content: center;
}

/*
Ligne blanche horizontale
*/

.crt-line {
  width: 0%;
  height: 2px;

  background: white;

  opacity: 0;

  box-shadow:
    0 0 4px white,
    0 0 12px white,
    0 0 30px rgba(255, 255, 255, 0.9),
    0 0 55px rgba(180, 220, 255, 0.6);
}

/*
Extinction
*/

.crt-transition.transition-closing .crt-line {
  animation: crt-line-off 420ms ease-in-out forwards;
}

@keyframes crt-line-off {
  0% {
    width: 0%;
    opacity: 0;
  }

  55% {
    width: 0%;
    opacity: 0;
  }

  72% {
    width: 92%;
    opacity: 0.9;
  }

  88% {
    width: 30%;
    opacity: 1;
  }

  100% {
    width: 0%;
    opacity: 0;
  }
}

/*
Allumage
*/

.crt-transition.transition-opening .crt-line {
  animation: crt-line-on 700ms ease-out forwards;
}

@keyframes crt-line-on {
  0% {
    width: 0%;
    opacity: 0;
  }

  10% {
    width: 10%;
    opacity: 1;
  }

  22% {
    width: 90%;
    opacity: 1;
  }

  35% {
    width: 100%;
    opacity: 0.5;
  }

  45% {
    width: 100%;
    opacity: 0;
  }

  100% {
    width: 100%;
    opacity: 0;
  }
}

.portrait-mobile-lock {
  display: none;
}

@media (max-width: 900px) and (orientation: portrait) {
  .portrait-mobile-lock {
    position: fixed;
    inset: 0;
    z-index: 99999;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 18px;

    padding: 28px;
    text-align: center;

    background: #050505;
    color: #eeeeee;
    font-family: "Coral Pixels Local", monospace;
  }

  .portrait-mobile-lock p {
    max-width: 620px;
    margin: 0;

    color: #bc4749;
    font-size: clamp(24px, 8vw, 52px);
    line-height: 1.2;
  }

  .portrait-mobile-lock span {
    font-size: clamp(14px, 4vw, 24px);
    line-height: 1.3;
  }
}

@media (max-width: 900px) and (orientation: landscape) {
  html,
  body,
  #app {
    min-height: 100%;
    height: auto;
    overflow-x: hidden;
    overflow-y: auto;
  }

  .app {
    position: relative;
    min-height: 100svh;
    min-height: 100dvh;
    height: 100dvh;
    overflow: visible;
  }

  .screen-stage {
    position: relative;
    min-height: 100svh;
    min-height: 100dvh;
    height: 100dvh;
  }

  .screen-stage.transition-black {
    transform: none;
    opacity: 1;
  }
}
</style>
