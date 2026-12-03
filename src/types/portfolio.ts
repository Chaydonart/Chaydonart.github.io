//test portfolio.ts

export type ProjectKind = "pro" | "perso";

export type PortfolioPhase = "hand" | "card-flying" | "project";

export type TransitionState = "idle" | "closing" | "black" | "opening";

export type ProjectColumnLayout = "large" | "split";

export type ProjectLayout = [
  ProjectColumnLayout,
  ProjectColumnLayout,
  ProjectColumnLayout,
];

export interface LargeCardContent {
  type: "large";
  title: string;
  text: string;
  link?: string;
}

export interface SmallCardContent {
  title: string;

  type: "image" | "video";

  image?: string;

  video?: string;

  link?: string;
}

export interface SplitCardContent {
  type: "split";

  cards: [SmallCardContent, SmallCardContent];
}

export type ProjectColumnContent = LargeCardContent | SplitCardContent;

export interface PortfolioCard {
  id: string;

  title: string;
  shortTitle: string;

  kind: ProjectKind;

  logo: string;

  description: string;

  role?: string;

  technologies?: string[];

  year?: string;

  color: string;

  titleStrokeColor: string;

  layout: ProjectLayout;

  content: [ProjectColumnContent, ProjectColumnContent, ProjectColumnContent];
}

export interface DisplayContent {
  id: string;

  type: "text" | "image" | "video";

  title: string;

  text?: string;

  image?: string;

  video?: string;
}
