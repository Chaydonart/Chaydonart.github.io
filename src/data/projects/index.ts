import type { PortfolioCard } from "../../types/portfolio";

import { webchatProject } from "./webchat";
import { fastProject } from "./fast";
import { portfolioProject } from "./portfolio";
import { dreamirlProject } from "./dreamirl";

export const projects: PortfolioCard[] = [
  webchatProject,
  fastProject,
  dreamirlProject,
];
