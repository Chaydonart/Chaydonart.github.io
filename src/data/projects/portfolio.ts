import type { PortfolioCard } from "../../types/portfolio";

import placeholder from "../../assets/placeholder.png";

import { imageCard, imagePair, textCard } from "./helpers";

export const portfolioProject: PortfolioCard = {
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

  color: "#386641",

  titleStrokeColor: "#25432b",

  layout: ["large", "split", "large"],

  content: [
    textCard(
      "Réalisation d'un prototype",

      "Développement d'un portfolio interactif inspiré des interfaces de jeux vidéo et de Balatro, mettant en avant mes projets et compétences.",
    ),

    imagePair(
      imageCard("Click to display", placeholder),

      imageCard("Click to display", placeholder),
    ),

    textCard(
      "Réalisation d'un prototype",

      "Développement d'un portfolio interactif inspiré des interfaces de jeux vidéo et de Balatro, mettant en avant mes projets et compétences.",
    ),
  ],
};
