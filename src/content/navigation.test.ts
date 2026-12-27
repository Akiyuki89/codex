import { expect, it } from "vitest";
import { navigation } from "./navigation";

it("a árvore gerada está em dia com o catálogo (senão, rode `npm run navegacao`)", async () => {
  await expect(`${JSON.stringify(navigation, null, 1)}\n`).toMatchFileSnapshot("./navigation.generated.json");
});
