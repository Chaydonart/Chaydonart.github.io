import { defineStore } from "pinia";
import { computed, nextTick, ref } from "vue";
import { soundManager } from "../audio/SoundManager";

import placeholder from "../assets/placeholder.png";

const DEFAULT_BOARD_COLOR = "#386641";

export type ProjectKind = "pro" | "perso";

export interface PortfolioCard {
  id: string;

  title: string;

  shortTitle: string;

  kind: ProjectKind;

  logo: string;

  description: string;

  role?: string;

  technologies?: string[];

  year?: string;

  color: string;

  titleStrokeColor: string;

  layout: ProjectLayout;

  content: [ProjectColumnContent, ProjectColumnContent, ProjectColumnContent];
}

export type PortfolioPhase = "hand" | "card-flying" | "project";

export type TransitionState = "idle" | "closing" | "black" | "opening";

export type ProjectColumnLayout = "large" | "split";

export type ProjectLayout = [
  ProjectColumnLayout,
  ProjectColumnLayout,
  ProjectColumnLayout,
];
export interface LargeCardContent {
  type: "large";

  title: string;

  text: string;
}

export interface SmallCardContent {
  title: string;

  image: string;
}

export interface SplitCardContent {
  type: "split";

  cards: [SmallCardContent, SmallCardContent];
}

export type ProjectColumnContent = LargeCardContent | SplitCardContent;

export interface DisplayContent {
  id: string;

  type: "text" | "image";

  title: string;

  text?: string;

  image?: string;
}

export const usePortfolioStore = defineStore("portfolio", () => {
  const screen = ref<"intro" | "main">("intro");

  /*
    ==========================
    TV TRANSITION
    ==========================
    */

  const transition = ref<TransitionState>("idle");

  const wait = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

  /*
    ==========================
    GAME
    ==========================
    */

  const phase = ref<PortfolioPhase>("hand");

  const selectedProject = ref<PortfolioCard | null>(null);

  const displayedContent = ref<DisplayContent | null>(null);

  const canSelectCards = computed(() => {
    return phase.value === "hand" || phase.value === "project";
  });

  // my projects
  const projects = ref<PortfolioCard[]>([
    {
      id: "webchat",

      title: "TOTR WebChat",

      shortTitle: "WebChat",

      kind: "pro",

      logo: placeholder,

      description: "Prototype de messagerie développé en Vue.js.",

      role: "Frontend / UI-UX",

      technologies: ["Vue 3", "TypeScript", "Vuex"],

      year: "2026",

      color: "#1F65B5",

      titleStrokeColor: "#173A6B",

      layout: ["split", "large", "large"],

      content: [
        {
          type: "split",

          cards: [
            {
              title: "Click to display",

              image: placeholder,
            },

            {
              title: "Click to display",

              image: placeholder,
            },
          ],
        },

        {
          type: "large",

          title: "Réalisation d'un prototype",

          text: "Développement d'un prototype de messagerie permettant de valider l'intégration du SDK interne dans une application Vue.js.",
        },

        {
          type: "large",

          title: "Mon rôle",

          text: "Conception et développement frontend, amélioration de l'expérience utilisateur et implémentation de nouvelles fonctionnalités.",
        },
      ],
    },

    {
      id: "fast",

      title: "FAST - ALTEN",

      shortTitle: "FAST",

      kind: "pro",

      logo: placeholder,

      description: "Interface cockpit développée lors de mon stage chez ALTEN.",

      role: "Frontend Developer",

      technologies: ["React", "TypeScript", "Electron"],

      year: "2025",
      titleStrokeColor: "#622b39",

      color: "#8A3D52",

      layout: ["split", "large", "split"],

      content: [
        {
          type: "split",

          cards: [
            {
              title: "Click to display",

              image: placeholder,
            },

            {
              title: "Click to display",

              image: placeholder,
            },
          ],
        },

        {
          type: "large",

          title: "Réalisation d'un prototype",

          text: "Développement d'un prototype de messagerie permettant de valider l'intégration du SDK interne dans une application Vue.js.",
        },

        {
          type: "split",

          cards: [
            {
              title: "Click to display",

              image: placeholder,
            },

            {
              title: "Click to display",

              image: placeholder,
            },
          ],
        },
      ],
    },

    {
      id: "portfolio",

      title: "Portfolio",

      shortTitle: "Portfolio",

      kind: "perso",

      logo: placeholder,

      description:
        "Portfolio interactif inspiré des interfaces de jeux vidéo et de Balatro.",

      role: "Developer / Designer",

      technologies: ["Vue", "PixiJS", "Pinia"],

      year: "2026",

      titleStrokeColor: "#25432b",
      color: "#386641",

      layout: ["large", "split", "large"],
      content: [
        {
          type: "large",

          title: "Réalisation d'un prototype",

          text: "Développement d'un portfolio interactif inspiré des interfaces de jeux vidéo et de Balatro, mettant en avant mes projets et compétences.",
        },
        {
          type: "split",
          cards: [
            {
              title: "Click to display",

              image: placeholder,
            },

            {
              title: "Click to display",

              image: placeholder,
            },
          ],
        },
        {
          type: "large",

          title: "Réalisation d'un prototype",

          text: "Développement d'un portfolio interactif inspiré des interfaces de jeux vidéo et de Balatro, mettant en avant mes projets et compétences.",
        },
      ],
    },
  ]);

  const handCards = ref<PortfolioCard[]>(projects.value.slice(0, 2));

  const drawPileCards = ref<PortfolioCard[]>(projects.value.slice(2));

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

  /*
    ==========================
    ENTER WEBSITE
    ==========================
    */

  async function enterWebsite() {
    /*
      Empêche plusieurs transitions
      en même temps.
      */

    if (transition.value !== "idle") {
      return;
    }

    if (screen.value !== "intro") {
      return;
    }

    /*
      ==========================
      TV OFF
      ==========================
      */

    soundManager.play("tvOff");
    soundManager.stopStatic();

    transition.value = "closing";

    await wait(420);

    /*
      ==========================
      BLACK SCREEN
      ==========================
      */

    transition.value = "black";

    screen.value = "main";

    await nextTick();

    await wait(120);

    await nextTick();

    /*
      Petit noir avant
      rallumage.
      */

    await wait(120);

    /*
      ==========================
      TV ON
      ==========================
      */

    soundManager.play("tvOn");

    transition.value = "opening";

    await wait(700);

    transition.value = "idle";

    soundManager.startMainOst();
    soundManager.startStatic();
  }

  /*
    ==========================
    SELECT PROJECT
    ==========================
    */

  function selectProject(project: PortfolioCard) {
    /*
  Pendant qu'une carte vole,
  on bloque les nouveaux clics.
  */
    if (!canSelectCards.value) {
      return;
    }

    /*
  On ne resélectionne pas
  celle déjà ouverte.
  */
    if (selectedProject.value?.id === project.id) {
      return;
    }

    /*
  On repasse en animation.

  Si un ancien projet était ouvert,
  sa carte va automatiquement
  retourner dans la main.
  */
    phase.value = "card-flying";

    selectedProject.value = project;
  }

  function getProjectById(id: string) {
    return projects.value.find((project) => project.id === id) ?? null;
  }
  /*
    ==========================
    CARD REACHED CENTER
    ==========================
    */

  function finishProjectOpening() {
    if (phase.value !== "card-flying") {
      return;
    }

    phase.value = "project";
  }

  /*
    ==========================
    CLOSE PROJECT
    ==========================
    */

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

  /*
    ==========================
    RETURN
    ==========================
    */

  return {
    //nav
    screen,
    transition,

    // game
    phase,
    selectedProject,
    handCards,
    canSelectCards,
    gameboardColor,
    displayedContent,
    drawPileCount,
    canDrawProject,

    // actions
    enterWebsite,
    drawProject,
    getProjectById,
    selectProject,
    finishProjectOpening,
    closeProject,
    openContent,
    closeContent,
  };
});
