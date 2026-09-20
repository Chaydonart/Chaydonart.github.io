<script setup lang="ts">

import { onBeforeUnmount, onMounted, ref } from 'vue'
import coralFontUrl from '../assets/fonts/CoralPixels-Mono.ttf'

import {
  Application,
  Container,
  Graphics,
  NoiseFilter,
  Text,
} from 'pixi.js'

import { CRTFilter } from 'pixi-filters/crt'
import { RGBSplitFilter } from 'pixi-filters/rgb-split'
import { BulgePinchFilter } from 'pixi-filters/bulge-pinch'

const host = ref<HTMLDivElement | null>(null)

let app: Application | null = null

onMounted(async () => {
  if (!host.value) return


  const coralFont = new FontFace(
    'Coral Pixels Local',
    `url("${coralFontUrl}")`,
  )

  const loadedFont = await coralFont.load()

  document.fonts.add(loadedFont)

  await document.fonts.ready

  

  app = new Application()

  await app.init({
    resizeTo: host.value,
    background: '#050505',
    antialias: false,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio, 2),
  })

  host.value.appendChild(app.canvas)

  /*
  ==========================
  SCENE
  ==========================
  */

  const scene = new Container()

  app.stage.addChild(scene)

  /*
  ==========================
  BACKGROUND
  ==========================
  */

  const background = new Graphics()

  scene.addChild(background)

  /*
  ==========================
  PANNEAU CENTRAL
  ==========================
  */

  const panel = new Graphics()

  scene.addChild(panel)

  /*
  ==========================
  TEXTE
  ==========================
  */

const title = new Text({
  text: 'Welcome to my website !',

  style: {
    fontFamily: 'Coral Pixels Local',

    fontSize: 55,

    fill: '#BC4749',

    stroke: {
      color: '#ffffff',
      width: 10,
    },
  },
})

  title.anchor.set(0.5)

  scene.addChild(title)

  const subtitle = new Text({
    text: 'Website under construction, please visit later !',

  style: {
    fontFamily: 'Coral Pixels Local',

    fontSize: 25,

    fill: '#BC4749',

    stroke: {
      color: '#ffffff',
      width: 5,
    },
    },
  })

  subtitle.anchor.set(0.5)

  scene.addChild(subtitle)

  const signature = new Text({
  text: 'By Ben Jaafar Chedli',

  style: {
    fontFamily: 'Coral Pixels Local',
    fontSize: 16,

    fill: '#ffffff',

    stroke: {
      color: '#BC4749',
      width: 2,
    },
  },
})

signature.anchor.set(1, 1)

scene.addChild(signature)

//   const arrow = new Text({
//     text: '▼',

//     style: {
//       fontFamily: 'monospace',
//       fontSize: 25,

//       fill: '#ffffff',

//       stroke: {
//         color: '#b94450',
//         width: 3,
//       },
//     },
//   })

//   arrow.anchor.set(0.5)

//   scene.addChild(arrow)

  /*
  ==========================
  CRT FILTER
  ==========================
  */

  const crt = new CRTFilter({
    curvature: 20,

    lineWidth: 4,
    lineContrast: 0.5,

    noise: 0.10,
    noiseSize: 1.5,

    vignetting: 0.25,
    vignettingAlpha: 0.8,
    vignettingBlur: 0.4,
  })



  const rgb = new RGBSplitFilter({
    red: {
      x: -5,
      y: 0,
    },

    green: {
      x: 0,
      y: 0,
    },

    blue: {
      x: 5,
      y: 0,
    },
  })

  /*
  ==========================
  DEFORMATION TV
  ==========================
  */

  const bulge = new BulgePinchFilter({
    center: {
      x: 0.5,
      y: 0.5,
    },

    radius: 1000,

    strength: 0.25,
  })

  /*
  ==========================
  BRUIT ANALOGIQUE
  ==========================
  */

  const noise = new NoiseFilter({
    noise: 0.045,
    seed: Math.random(),
  })


  scene.filters = [
    bulge,
    crt,
    rgb,
    noise,
    
  ]

  /*
  ==========================
  RESPONSIVE
  ==========================
  */

  function draw() {
    if (!app) return

    const width = app.screen.width
    const height = app.screen.height

    background
      .clear()
      .rect(0, 0, width, height)
      .fill('#050505')

    /*
    même proportion que ton Figma
    */

    const panelWidth = Math.min(
      width * 0.60,
      1100,
    )

    const panelHeight = height * 0.75

    const panelX =
      width / 2 - panelWidth / 2

    const panelY =
      height / 2 - panelHeight / 2

    panel
      .clear()

      .roundRect(
        panelX,
        panelY,
        panelWidth,
        panelHeight,
        20
      )

    .fill('#1C3821')

    title.position.set(
      width / 2,
      height * 0.47,
    )

    subtitle.position.set(
      width / 2,
      height * 0.54,
    )

    signature.position.set(
    width - 140,
    height - 80,
    )

    // arrow.position.set(
    //   width / 2,
    //   height * 0.59,
    // )

    /*
    La déformation doit englober
    tout l'écran.
    */

    bulge.radius =
      Math.max(width, height) * 0.9
  }

  draw()

  window.addEventListener(
    'resize',
    draw,
  )

  /*
  ==========================
  ANIMATION CRT
  ==========================
  */

  let time = 0
  app.ticker.add((ticker) => {
    time += ticker.deltaTime

    /*
    déplacement continu du bruit CRT
    */

    crt.time += 0.08 * ticker.deltaTime

    crt.seed = Math.random()

    noise.seed = Math.random()

    /*
    petite séparation RGB instable

    TRÈS légère :
    sinon ça devient vite moche.
    */

    rgb.redX =
      -2 +
      Math.sin(time * 0.02) * 0.5

    rgb.blueX =
      2 +
      Math.sin(time * 0.025) * 0.5

    /*
    animation de la petite flèche
    */

    // arrow.y +=
    //   Math.sin(time * 0.08) * 0.08

    /*
    GLITCH ALÉATOIRE

    la TV déconne de temps en temps
    plutôt que constamment.
    */


  })
})

onBeforeUnmount(() => {
  app?.destroy(true)

  app = null
})
</script>

<template>
  <div
    ref="host"
    class="crt-screen"
  />
</template>

<style scoped>
.crt-screen {
  position: fixed;
  inset: 0;

  width: 100vw;
  height: 100vh;

  background: black;

  overflow: hidden;
}

.crt-screen :deep(canvas) {
  display: block;

  width: 100%;
  height: 100%;
}
</style>