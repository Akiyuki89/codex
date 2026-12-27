import type { NavArea } from "./navigation";
import tree from "./navigation.generated.json";

/**
 * A árvore de `navigation.ts`, já pronta, para os componentes do navegador.
 * Assim ela fica em um arquivo só, que o navegador baixa uma vez, em vez de ir dentro de cada página.
 * `npm run navegacao` atualiza o JSON. Os comandos `dev` e `build` já fazem isso.
 */
export const navigationTree = tree as unknown as NavArea[];
