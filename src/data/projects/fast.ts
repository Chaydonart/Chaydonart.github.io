import type { PortfolioCard } from "../../types/portfolio";

import placeholder from "../../assets/placeholder.png";
import logo from "../../assets/projects/fast/logo.webp";

import { imageCard, imagePair, textCard } from "./helpers";

export const fastProject: PortfolioCard = {
  id: "fast",

  title: "FAST - Alten",

  shortTitle: "FAST",

  kind: "pro",

  logo: logo,

  description: "Interface cockpit développée lors de mon stage chez ALTEN.",

  role: "Frontend Developer",

  technologies: ["React", "TypeScript", "Electron"],

  year: "2025",

  color: "#8A3D52",

  titleStrokeColor: "#622b39",

  layout: ["split", "large", "split"],

  content: [
    imagePair(
      imageCard("Click to display", placeholder),

      imageCard("Click to display", placeholder),
    ),

    textCard(
      "Réalisation d'un prototype",

      "Développement d'une interface cockpit dans le cadre de mon stage chez ALTEN.",
    ),

    imagePair(
      imageCard("Click to display", placeholder),

      imageCard("Click to display", placeholder),
    ),
  ],
};
