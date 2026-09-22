<script setup lang="ts">
import PanelInformation from "./PanelInformation.vue";
import GameBoard from "./GameBoard.vue";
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

/*
==========================
PANEL GAUCHE
==========================
*/

.information-zone {
  width: 25%;
  height: 100%;

  flex-shrink: 0;

  position: relative;
  z-index: 2;
}

/*
==========================
ZONE DROITE
==========================
*/

.right-zone {
  flex: 1;
  height: 100%;

  display: flex;
  justify-content: center;
  align-items: center;

  position: relative;
}

/*
==========================
GAMEBOARD
==========================
*/

.game-zone {
  width: 90%;
  height: 94%;

  position: relative;

  border-radius: 28px;
  overflow: hidden;

  background: #386641;
}
</style>
