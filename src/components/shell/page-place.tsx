import { navigation } from "@/content/navigation";
import { placeAt } from "@/lib/trail";
import { PlaceData } from "./place-data";

/** Toda página leva um, com o próprio endereço: é o que marca o menu e escreve a trilha. */
export function PagePlace({ path }: { path: string }) {
  return <PlaceData place={placeAt(navigation, path)} />;
}
