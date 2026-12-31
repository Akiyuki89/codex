import { usePathname } from "next/navigation";
import type { NavArea } from "@/content/navigation";
import tree from "@/content/navigation.generated.json";
import { placeAt, type Place } from "@/lib/trail";

/**
 * O lugar da página, no build: procura na árvore completa, que só existe aqui.
 * No navegador entra `use-place.browser.ts`. O `imports` do package.json escolhe o arquivo.
 */
export const usePlace = (): Place => placeAt(tree as unknown as NavArea[], usePathname());

/** Só faz sentido no navegador. */
export const publishPlace: (place: Place) => void = () => {};
