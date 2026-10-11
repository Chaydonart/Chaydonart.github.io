<script setup lang="ts">
import { ref } from "vue";

import PanelInformation from "./PanelInformation.vue";
import GameBoard from "./GameBoard.vue";

import { soundManager } from "../audio/SoundManager";

const isMuted = ref(false);

function toggleSound() {
  isMuted.value = !isMuted.value;
  soundManager.setMuted(isMuted.value);
}
</script>

<template>
  <main class="main-screen">
    <aside class="information-zone">
      <PanelInformation />
    </aside>

    <section class="right-zone">
      <div class="game-zone">
        <GameBoard />
      </div>
    </section>

    <button
      class="sound-button"
      :aria-label="isMuted ? 'Activer le son' : 'Couper le son'"
      @click="toggleSound"
    >
      <svg v-if="!isMuted" viewBox="0 0 24 24" class="sound-icon">
        <path d="M4 9V15H8L13 19V5L8 9H4Z" />

        <path
          d="M16 8.5C17.3 9.4 18 10.5 18 12C18 13.5 17.3 14.6 16 15.5"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="square"
        />

        <path
          d="M18.5 6C20.6 7.5 22 9.4 22 12C22 14.6 20.6 16.5 18.5 18"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="square"
        />
      </svg>

      <svg v-else viewBox="0 0 24 24" class="sound-icon">
        <path d="M4 9V15H8L13 19V5L8 9H4Z" />

        <path
          d="M17 9L22 14"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="square"
        />

        <path
          d="M22 9L17 14"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="square"
        />
      </svg>
    </button>
  </main>
</template>

<style scoped>
.main-screen {
  position: fixed;
  inset: 0;

  width: 100vw;
  height: 100vh;

  display: flex;

  background: #050505;
  overflow: hidden;
}

.information-zone {
  width: 25%;
  height: 100%;

  flex-shrink: 0;

  position: relative;
  z-index: 2;
}

.right-zone {
  flex: 1;
  height: 100%;

  display: flex;
  justify-content: center;
  align-items: center;

  position: relative;
}

.game-zone {
  width: 90%;
  height: 94%;

  position: relative;

  border-radius: 28px;
  overflow: hidden;

  background: #386641;
}

.sound-button {
  position: fixed;

  top: 18px;
  right: 10px;

  width: 42px;
  height: 42px;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 0;

  border: none;
  outline: none;

  background: transparent;

  color: #ffffff;

  cursor: pointer;

  z-index: 9999;
}

.sound-icon {
  width: 30px;
  height: 30px;

  fill: currentColor;

  shape-rendering: crispEdges;

  filter: drop-shadow(-1px 0 #00eaff) drop-shadow(1px 0 #bc4749);
}

.sound-button:hover .sound-icon {
  transform: scale(1.08);

  filter: drop-shadow(-2px 0 #00eaff) drop-shadow(2px 0 #bc4749);
}

.sound-button:active .sound-icon {
  transform: scale(0.92);
}

.sound-button::after {
  content: "";

  position: absolute;
  inset: 0;

  pointer-events: none;

  background: repeating-linear-gradient(
    to bottom,
    transparent 0px,
    transparent 2px,
    rgba(255, 255, 255, 0.08) 3px,
    transparent 4px
  );

  opacity: 0.45;
}

@media (orientation: landscape) and (max-height: 600px) {
  .main-screen {
    position: relative;
    min-height: 100svh;
    min-height: 100dvh;
    height: 100dvh;
    overflow: visible;
  }

  .information-zone {
    width: 32%;
  }

  .right-zone {
    min-width: 0;
  }

  .game-zone {
    width: 96%;
    height: 94%;
    border-radius: 18px;
  }

  .sound-button {
    top: 6px;
    right: 4px;
    width: 34px;
    height: 34px;
  }

  .sound-icon {
    width: 24px;
    height: 24px;
  }
}
</style>
