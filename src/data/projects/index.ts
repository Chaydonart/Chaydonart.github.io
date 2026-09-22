import type { PortfolioCard } from "../../types/portfolio";

import { webchatProject } from "./webchat";
import { fastProject } from "./fast";
import { portfolioProject } from "./portfolio";

export const projects: PortfolioCard[] = [
  webchatProject,
  fastProject,
  portfolioProject,
];
