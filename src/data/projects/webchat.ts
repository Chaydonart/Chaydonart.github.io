import type { PortfolioCard } from "../../types/portfolio";

import logo from "../../assets/projects/webchat/logo.png";
import screen1 from "../../assets/projects/webchat/screen1.png";
import screen2 from "../../assets/projects/webchat/screen2.png";

import { imageCard, imagePair, textCard } from "./helpers";

export const webchatProject: PortfolioCard = {
  id: "webchat",

  title: "WebChat - Streamwide",

  shortTitle: "WebChat",

  kind: "pro",

  logo: logo,

  description: "Prototype de messagerie développé en Vue.js.",

  role: "Frontend / UI-UX",

  technologies: ["VueJS", "TS", "CCU", "Figma"],

  year: "2026",

  color: "#1F65B5",

  titleStrokeColor: "#173A6B",

  layout: ["split", "large", "large"],

  content: [
    imagePair(
      imageCard("Click to display", screen1),

      imageCard("Click to display", screen2),
    ),

    textCard(
      "Réalisation d'une messagerie",

      "Développement d'un logiciel de messagerie instantanée permettant de valider l'intégration du SDK interne dans une application Vue.js et mise en place d'un processus de conception utilisateur.",
    ),

    textCard(
      "mon rôle ?",

      "Conception et développement frontend, intégration SDK, amélioration de l'expérience utilisateur et implémentation de nouvelles fonctionnalités.",
    ),
  ],
};
