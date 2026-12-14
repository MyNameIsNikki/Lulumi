import { ACTIVITIES, type Activity } from '@/content/activities';
import { ARTICLES, type Article } from '@/content/articles';

export interface AgeBand {
  id: string;
  label: string;
  /** Включительно. */
  from: number;
  /** Включительно. */
  to: number;
}

export const AGE_BANDS: AgeBand[] = [
  { id: 'now-newborn', label: '0–3 мес', from: 0, to: 3 },
  { id: 'now-sitter', label: '4–6 мес', from: 4, to: 6 },
  { id: 'now-crawler', label: '7–12 мес', from: 7, to: 12 },
  { id: 'now-toddler', label: '1–2 года', from: 13, to: 24 },
  { id: 'now-kid', label: '2–3 года', from: 25, to: 40 },
];

export function ageBandFor(ageMonths: number): AgeBand {
  const exact = AGE_BANDS.find((band) => ageMonths >= band.from && ageMonths <= band.to);
  if (exact) return exact;
  return ageMonths < 0 ? AGE_BANDS[0] : AGE_BANDS[AGE_BANDS.length - 1];
}

function overlaps(range: [number, number], from: number, to: number): boolean {
  return range[0] <= to && range[1] >= from;
}

export function articlesForAge(ageMonths: number): Article[] {
  const { from, to } = ageBandFor(ageMonths);
  return ARTICLES.filter((article) => overlaps(article.ageMonths, from, to));
}

export function activitiesForAge(ageMonths: number): Activity[] {
  const { from, to } = ageBandFor(ageMonths);
  return ACTIVITIES.filter((activity) => overlaps(activity.ageMonths, from, to));
}

export function articlesForBand(bandId: string): Article[] {
  const band = AGE_BANDS.find((item) => item.id === bandId);
  if (!band) return ARTICLES;
  return ARTICLES.filter((article) => overlaps(article.ageMonths, band.from, band.to));
}

export function activitiesForBand(bandId: string): Activity[] {
  const band = AGE_BANDS.find((item) => item.id === bandId);
  if (!band) return ACTIVITIES;
  return ACTIVITIES.filter((activity) => overlaps(activity.ageMonths, band.from, band.to));
}

export function articleAgeLabel(article: Article): string {
  const [from, to] = article.ageMonths;
  return `${from}–${to} мес`;
}
