import { parsePlace, positionPrefix, type Place } from "./reading-progress.ts";
export const finishedKey = (href: string) => "tlb.finished." + href;
export type Chapter = {
  href: string;
  title: string;
  number: number;
  minutes: number;
};
export type SeriesGuide = {
  title: string;
  href: string;
  total: number;
  chapters: Chapter[];
};

export function chapterProgress(
  chapters: Chapter[],
  read: (key: string) => string,
) {
  let count = 0;
  let remaining = 0;
  let next: Chapter | undefined;
  let latest: { chapter: Chapter; place: Place } | undefined;
  const parts = chapters.map((chapter) => {
    const done = read(finishedKey(chapter.href)) === "1";
    const place = done
      ? undefined
      : parsePlace(read(positionPrefix + chapter.href));
    if (done) count++;
    else {
      next ??= chapter;
      remaining += chapter.minutes * (1 - (place?.pct ?? 0) / 100);
      if (place && (!latest || latest.place.time < place.time))
        latest = { chapter, place };
    }
    return { done, place };
  });
  return {
    parts,
    count,
    minutes: Math.ceil(remaining),
    target: latest?.chapter ?? next,
    resume: latest?.place.pct,
  };
}
