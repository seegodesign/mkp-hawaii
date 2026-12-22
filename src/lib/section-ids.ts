interface Section {
  __typename: string;
}

/** Preserve published anchors and give additional instances distinct IDs. */
export function sectionElementId(
  sections: readonly (Section | null)[] | null | undefined,
  index: number,
  base: string,
): string {
  const template = sections?.[index]?.__typename;
  const occurrence = sections?.slice(0, index + 1).filter((section) => section?.__typename === template).length || 1;
  return occurrence === 1 ? base : `${base}-${occurrence}`;
}
