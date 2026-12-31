import { useSyncExternalStore } from "react";
import type { Place } from "@/lib/trail";
import { PLACE_ID } from "./place-id";

/**
 * O lugar da página, no navegador. A árvore completa tem 500 KB, então não vem para cá:
 * a primeira página lê o que `<PagePlace>` escreveu no HTML, e as seguintes avisam por `publishPlace`.
 */
let current: Place | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function read(): Place {
  current ??= JSON.parse(document.getElementById(PLACE_ID)?.dataset.place ?? '{"crumbs":[]}') as Place;
  return current;
}

export const usePlace = (): Place => useSyncExternalStore(subscribe, read, read);

export function publishPlace(place: Place) {
  current = place;
  for (const listener of listeners) listener();
}
