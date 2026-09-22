import type {
  LargeCardContent,
  SmallCardContent,
  SplitCardContent,
} from "../../types/portfolio";

export function textCard(title: string, text: string): LargeCardContent {
  return {
    type: "large",
    title,
    text,
  };
}

export function imageCard(title: string, image: string): SmallCardContent {
  return {
    title,
    image,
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
