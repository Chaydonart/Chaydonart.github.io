import type { PortfolioCard } from "../../types/portfolio";

import placeholder from "../../assets/placeholder.png";
import logo from "../../assets/projects/fast/logo.webp";
import screen1 from "../../assets/projects/fast/screen1.jpg";
import screen2 from "../../assets/projects/fast/screen2.jpg";
import screen3 from "../../assets/projects/fast/screen3.jpg";
import screen4 from "../../assets/projects/fast/screen4.jpg";

import { imageCard, imagePair, textCard } from "./helpers";

export const fastProject: PortfolioCard = {
  id: "fast",

  title: "FAST - Alten",

  shortTitle: "FAST",

  kind: "pro",

  logo: logo,

  description: "Interface cockpit développée lors de mon stage chez ALTEN.",

  role: "Frontend Developer",

  technologies: ["React", "Figma", "API"],

  year: "2025",

  color: "#8A3D52",

  titleStrokeColor: "#622b39",

  layout: ["split", "large", "split"],

  content: [
    imagePair(
      imageCard("Click to display", screen1),

      imageCard("Play mode", screen2),
    ),

    textCard(
      "Amélioration interface simulateur de vol (basé sur XPLANE)",

      "Refonte UI d'une interface permettant aux utilisateurs de faire passer des tests aux pilotes sur leur simulateur de vol. Développement d'une API pour lier le front et le back et création d'un prototype pédagogique interactif (Figma/ProtoPie).",
    ),

    imagePair(
      imageCard("Click to display", screen3),

      imageCard("Editing mode", screen4),
    ),
  ],
};
