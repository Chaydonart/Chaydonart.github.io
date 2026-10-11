import type { PortfolioCard } from "../../types/portfolio";

import { imageCard, imagePair, textCard, videoCard } from "./helpers";
import logo from "../../assets/projects/dreamirl/logo.webp";
import screen1 from "../../assets/projects/dreamirl/screen1.jpg";
import screen2 from "../../assets/projects/dreamirl/screen2.jpg";
import screen3 from "../../assets/projects/dreamirl/screen3.jpg";
import video1 from "../../assets/projects/dreamirl/video1.mp4";

export const dreamirlProject: PortfolioCard = {
  id: "dreamirl",

  title: "NOREYA - Dreamirl",

  shortTitle: "Noreya",

  kind: "pro",

  logo: logo,

  description:
    "Développement et game design d'un jeu vidéo metroidvania au sein d'une petite équipe.",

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

      "https://store.steampowered.com/app/1760330/Noreya_The_Gold_Project/",
    ),
  ],
};
