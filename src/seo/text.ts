// Google cuts a description off after about this many letters
const LONGEST = 160;

/** The first description short enough to be shown whole. Give the fullest one first and the shortest last. */
export const firstThatFits = (...texts: string[]) => texts.find((text) => text.length <= LONGEST) || texts[texts.length - 1];
