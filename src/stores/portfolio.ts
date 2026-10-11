import { defineStore } from "pinia";

import { computed, nextTick, ref } from "vue";

import { soundManager } from "../audio/SoundManager";

import { projects as portfolioProjects } from "../data/projects";

import type {
  DisplayContent,
  PortfolioCard,
  PortfolioPhase,
  TransitionState,
} from "../types/portfolio";

export type {
  DisplayContent,
  LargeCardContent,
  PortfolioCard,
  PortfolioPhase,
  ProjectColumnContent,
  ProjectColumnLayout,
  ProjectKind,
  ProjectLayout,
  SmallCardContent,
  SplitCardContent,
  TransitionState,
} from "../types/portfolio";

const DEFAULT_BOARD_COLOR = "#386641";

const INITIAL_HAND_SIZE = 3;

export const usePortfolioStore = defineStore(
  "portfolio",

  () => {
    const screen = ref<"intro" | "main">("intro");

    const transition = ref<TransitionState>("idle");

    const wait = (ms: number) =>
      new Promise<void>((resolve) => setTimeout(resolve, ms));

    const phase = ref<PortfolioPhase>("hand");

    const selectedProject = ref<PortfolioCard | null>(null);

    const displayedContent = ref<DisplayContent | null>(null);

    const canSelectCards = computed(() => {
      return phase.value === "hand" || phase.value === "project";
    });

    const projects = portfolioProjects;

    const handCards = ref<PortfolioCard[]>(
      projects.slice(0, INITIAL_HAND_SIZE),
    );

    const drawPileCards = ref<PortfolioCard[]>(
      projects.slice(INITIAL_HAND_SIZE),
    );

    const drawPileCount = computed(() => {
      return drawPileCards.value.length;
    });

    const canDrawProject = computed(() => {
      return drawPileCards.value.length > 0 && phase.value !== "card-flying";
    });

    function drawProject() {
      if (!canDrawProject.value) {
        return;
      }

      const nextProject = drawPileCards.value.shift();

      if (!nextProject) {
        return;
      }

      handCards.value.push(nextProject);

      soundManager.playDeal();

      soundManager.play("click");
    }

    const gameBoardReady = ref(false);
    const panelReady = ref(false);

    const mainScreenReady = computed(() => {
      return gameBoardReady.value && panelReady.value;
    });

    function setGameBoardReady(value: boolean) {
      gameBoardReady.value = value;
    }

    function setPanelReady(value: boolean) {
      panelReady.value = value;
    }

    async function waitForMainScreen() {
      const timeout = 8000;

      const start = performance.now();

      while (!mainScreenReady.value) {
        if (performance.now() - start > timeout) {
          console.warn("Main screen loading timeout");

          break;
        }

        await wait(16);
      }

      await nextTick();

      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => resolve());
        });
      });
    }

    async function enterWebsite() {
      if (transition.value !== "idle") {
        return;
      }

      if (screen.value !== "intro") {
        return;
      }

      gameBoardReady.value = false;
      panelReady.value = false;

      const mobileLandscape = window.matchMedia(
        "(max-width: 900px) and (orientation: landscape)",
      ).matches;

      if (mobileLandscape) {
        screen.value = "main";
        transition.value = "idle";

        await nextTick();

        soundManager.play("tvOn");
        soundManager.startMainOst();
        soundManager.startStatic();

        return;
      }

      soundManager.play("tvOff");

      soundManager.stopStatic();

      transition.value = "closing";

      await wait(420);

      transition.value = "black";

      screen.value = "main";

      await nextTick();

      await waitForMainScreen();

      await wait(100);

      soundManager.play("tvOn");

      transition.value = "opening";

      await wait(700);

      transition.value = "idle";

      soundManager.startMainOst();

      soundManager.startStatic();
    }

    function selectProject(project: PortfolioCard) {
      if (!canSelectCards.value) {
        return;
      }

      if (selectedProject.value?.id === project.id) {
        return;
      }

      phase.value = "card-flying";

      selectedProject.value = project;
    }

    function getProjectById(id: string) {
      return projects.find((project) => project.id === id) ?? null;
    }

    function finishProjectOpening() {
      if (phase.value !== "card-flying") {
        return;
      }

      phase.value = "project";
    }

    function closeProject() {
      phase.value = "hand";

      selectedProject.value = null;
    }

    const gameboardColor = computed(() => {
      if (!selectedProject.value) {
        return DEFAULT_BOARD_COLOR;
      }

      return (
        getProjectById(selectedProject.value.id)?.color ?? DEFAULT_BOARD_COLOR
      );
    });

    function openContent(content: DisplayContent) {
      displayedContent.value = content;

      soundManager.play("cardSelect");
    }

    function closeContent() {
      displayedContent.value = null;

      soundManager.play("cardUnselect");
    }

    return {
      screen,
      transition,

      phase,

      selectedProject,

      projects,

      handCards,

      canSelectCards,

      gameboardColor,

      displayedContent,

      drawPileCount,

      canDrawProject,
      gameBoardReady,
      panelReady,
      mainScreenReady,

      setGameBoardReady,
      setPanelReady,

      enterWebsite,

      drawProject,

      getProjectById,

      selectProject,

      finishProjectOpening,

      closeProject,

      openContent,

      closeContent,
    };
  },
);
