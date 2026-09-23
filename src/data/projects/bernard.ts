import type { PortfolioCard } from "../../types/portfolio";

import { imageCard, imagePair, textCard, videoCard } from "./helpers";

export const dreamirlProject: PortfolioCard = {
  id: "bernard",

  title: "BERNARD! - Unity Game",

  shortTitle: "BERNARD!",

  kind: "perso",

  logo: logo,

  description:
    "Développement et game design d'un jeu d'action top down view inspiré de Splatoon",

  role: "Developer / Game Designer",

  technologies: ["TypeScript", "Game Design", "Pixi"],

  year: "2026",

  color: "#d8d109",

  titleStrokeColor: "#66630a",

  layout: ["split", "split", "large"],

  content: [
    imagePair(
      videoCard("Click to see trailer", video1),

      imageCard("Gameplay screen", screen1),
    ),

    imagePair(
      imageCard("Gameplay screen", screen2),

      imageCard("TGS et stand", screen3),
    ),

    textCard(
      "Développement et game design",

      "Développement du gameplay et game design d'un jeu vidéo metroidvania au sein d'une petite équipe et mise en place de la sortie sur Steam et participation à la TGS pour promouvoir le jeu.",
    ),
  ],
};
