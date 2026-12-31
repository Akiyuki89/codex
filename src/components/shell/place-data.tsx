"use client";

import { useLayoutEffect } from "react";
import { publishPlace } from "#use-place";
import type { Place } from "@/lib/trail";
import { PLACE_ID } from "./place-id";

/** Conta ao menu e à trilha onde a página fica, antes de o navegador desenhar a tela. */
export function PlaceData({ place }: { place: Place }) {
  useLayoutEffect(() => publishPlace(place), [place]);
  return <span hidden id={PLACE_ID} data-place={JSON.stringify(place)} />;
}
