import type { MapGame } from "../content/season-map.ts";
export type Game = MapGame & {
  iso: string;
  cup: string;
  round: string;
  opponent: string;
  venue: string;
  city: string;
  gf: number;
  ga: number;
  position: number | null;
  x: number;
  y: number;
};
export type Source = {
  id: string;
  label: string;
  url: string;
  publication?: string;
  date?: string;
  archive?: string;
  correction?: string;
};
export type Media = {
  src: string;
  alt: string;
  credit: string;
  rights: string;
  view: string;
};
export type Entry = {
  id: string;
  kind:
    | "introduction"
    | "chapter"
    | "object"
    | "city"
    | "profile"
    | "event"
    | "fixture"
    | "perspective"
    | "press";
  title: string;
  body: string;
  intro?: string;
  byline?: string;
  published?: string;
  date?: string;
  games: number[];
  people: string[];
  related: string[];
  sources: string[];
  images: Media[];
  category?: string;
  creator?: string;
  institution?: string;
  provenance?: string;
  location?: string;
  position?: string;
  appearances?: number;
  goals?: number;
  canonical?: string;
  audio?: { src: string; credit: string; rights: string; transcript: string };
};
export type Pack = { entries: Entry[]; sources: Source[] };
export type Go = (view: string, id?: string) => void;
