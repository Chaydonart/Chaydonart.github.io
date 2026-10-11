import type { PortfolioCard } from "../../types/portfolio";

import { imageCard, imagePair, textCard } from "./helpers";
import logo from "../../assets/projects/inTheDark/logo.png";
import screen1 from "../../assets/projects/inTheDark/screen1.png";
import screen2 from "../../assets/projects/inTheDark/screen2.png";
import screen3 from "../../assets/projects/inTheDark/screen3.png";
import screen4 from "../../assets/projects/inTheDark/screen4.png";

export const inTheDarkProject: PortfolioCard = {
  id: "inTheDark",

  title: "In The Dark - Construct",

  shortTitle: "In The Dark",

  kind: "perso",

  logo: logo,

  description:
    "Conception et développement d'un jeu de réflexion basé sur la manipulation de l'environnement.",

  role: "Developer / Game Designer",

  technologies: ["Construct", "Game Design"],

  year: "2026",

  color: "#ffffff",

  titleStrokeColor: "#000000",

  layout: ["large", "split", "split"],

  content: [
    textCard(
      "Concept",

      "Dans In The Dark, vous incarnez un petit personnage dont l'objectif est d'atteindre le drapeau afin de s'échapper. Pour progresser, vous devez activer et désactiver différents interrupteurs qui modifient l'environnement et ouvrent ou ferment certains passages. À vous de comprendre comment manipuler le niveau et trouver le bon chemin dans ce jeu de réflexion pour parvenir jusqu'à la sortie.",

      "https://www.construct.net/en/free-online-games/in-the-dark-20014/play",
    ),

    imagePair(
      imageCard("Gameplay overview", screen1),

      imageCard("Switch mechanic", screen2),
    ),

    imagePair(
      imageCard("Puzzle gameplay", screen3),

      imageCard("Level progression", screen4),
    ),
  ],
};
