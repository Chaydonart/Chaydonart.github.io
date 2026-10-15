import type { PortfolioCard } from "../../types/portfolio";

import { imageCard, imagePair, textCard, videoCard } from "./helpers";
import logo from "../../assets/projects/bernard/logo.png";
import screen1 from "../../assets/projects/bernard/screen1.png";
import video1 from "../../assets/projects/bernard/video1.mp4";
import video2 from "../../assets/projects/bernard/video2.mp4";
import video3 from "../../assets/projects/bernard/video3.mp4";

export const bernardProject: PortfolioCard = {
  id: "bernard",

  title: "BERNARD! - Unity Game",

  shortTitle: "BERNARD!",

  kind: "perso",

  logo: logo,

  description:
    "Développement et game design d'un jeu d'action top down view inspiré de Splatoon",

  role: "Developer / Game Designer",

  technologies: ["Unity", "Game Design"],

  year: "2026",

  color: "#E08C39",

  titleStrokeColor: "#CC6601",

  layout: ["split", "split", "large"],

  content: [
    imagePair(
      imageCard("Click to see trailer", screen1),

      videoCard("Gameplay screen", video1),
    ),

    imagePair(
      videoCard("Click to see trailer", video2),

      videoCard("Gameplay screen", video3),
    ),

    textCard(
      "Concept",

      "Dans Bernard, vous incarnez un bernard-l'hermite capable de plonger dans son ombre afin de franchir certains obstacles. La lumière joue un rôle central dans le gameplay : en modifiant l'éclairage de l'environnement, le joueur peut faire apparaître ou disparaître certaines zones d'ombre et ainsi créer de nouveaux passages. Il faudra également rester attentif aux autres spécimens hostiles qui peuplent les lieux et trouver comment les éviter ou leur faire face.",

      "https://chaydonart.itch.io/bernard",
    ),
  ],
};
