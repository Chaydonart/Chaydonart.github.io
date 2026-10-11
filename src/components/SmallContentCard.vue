<script setup lang="ts">
import type { Container } from "pixi.js";

import ContentCardBase from "./ContentCardBase.vue";

const props = defineProps<{
  id: string;

  parentContainer: Container | null;

  x: number;
  y: number;

  width: number;
  height: number;

  index: number;

  title: string;

  type: "image" | "video";

  image?: string;

  video?: string;

  link?: string;
}>();
</script>

<template>
  <ContentCardBase
    :id="props.id"
    :parent-container="props.parentContainer"
    :x="props.x"
    :y="props.y"
    :width="props.width"
    :height="props.height"
    :index="props.index"
    :type="props.type"
    :title="props.title"
    :image="props.image"
    :video="props.video"
    :link="props.link"
  />
</template>
