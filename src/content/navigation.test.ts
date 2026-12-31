import { expect, it } from "vitest";
import { menu, navigation } from "./navigation";

it.each([
  ["navigation", navigation],
  ["menu", menu],
])("%s.generated.json está em dia com o catálogo (senão, rode `npm run navegacao`)", async (name, data) => {
  await expect(`${JSON.stringify(data, null, 1)}\n`).toMatchFileSnapshot(`./${name}.generated.json`);
});
