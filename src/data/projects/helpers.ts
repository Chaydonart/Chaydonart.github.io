import type {
  LargeCardContent,
  SmallCardContent,
  SplitCardContent,
} from "../../types/portfolio";

export function textCard(
  title: string,
  text: string,
  link?: string,
): LargeCardContent {
  return {
    type: "large",
    title,
    text,
    link,
  };
}

export function imageCard(
  title: string,
  image: string,
  link?: string,
): SmallCardContent {
  return {
    title,
    type: "image",
    image,
    link,
  };
}

export function videoCard(
  title: string,
  video: string,
  link?: string,
): SmallCardContent {
  return {
    title,
    type: "video",
    video,
    link,
  };
}

export function imagePair(
  first: SmallCardContent,
  second: SmallCardContent,
): SplitCardContent {
  return {
    type: "split",
    cards: [first, second],
  };
}
