> [!definicao]
>
> Um teste **de ponta a ponta** (*end-to-end*, ou **E2E**) abre o site em um **navegador de verdade** e segue o caminho de uma pessoa: entra, clica, preenche, confere. O **Playwright** é a ferramenta mais usada para isso com o Next.js.

> [!analogia] O cliente oculto
>
> A rede de lanchonetes contrata alguém que ninguém conhece. Ele entra, pede, paga, come e anota tudo. Não olha a receita nem o estoque. Ele só responde: **quem vem aqui consegue o que quer?**

```animacao
cliente-oculto-nextjs
```

## Instale

```bash
npm init playwright@latest
```

O assistente cria a pasta dos testes e baixa os navegadores.

## Configure

```ts playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry", // grava um filme quando um teste falha e é repetido
  },
  projects: [
    { name: "computador", use: { ...devices["Desktop Chrome"] } },
    { name: "celular", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "npm run build && npm start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
```

O `webServer` constrói e liga o site antes dos testes. Use o build de produção: em `next dev`, o [prefetch](/conceitos/prefetching-no-nextjs) não existe, e a compilação na hora deixa tudo lento.

## O caminho que não pode quebrar

```ts e2e/reserva.spec.ts
import { expect, test } from "@playwright/test";

test("a pessoa reserva uma mesa", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Reservar" }).click();

  await page.getByLabel("Nome").fill("Ana");
  await page.getByLabel("Pessoas").fill("4");
  await page.getByRole("button", { name: "Confirmar" }).click();

  await expect(page).toHaveURL(/\/reservas\/\d+/);
  await expect(page.getByRole("heading")).toHaveText("Mesa reservada para Ana");
});

test("mostra o erro sem apagar o que foi digitado", async ({ page }) => {
  await page.goto("/reservar");
  await page.getByLabel("Nome").fill("Ana");
  await page.getByLabel("Pessoas").fill("40");
  await page.getByRole("button", { name: "Confirmar" }).click();

  await expect(page.getByRole("alert")).toHaveText("De 1 a 12 pessoas");
  await expect(page.getByLabel("Nome")).toHaveValue("Ana");
});
```

Repare: o teste não cita classe nem `id`. Ele procura como uma pessoa, pelo **papel** (botão, link) e pelo **nome** visível. De quebra, só passa se os campos tiverem rótulo.

O `expect` com `await` **espera** a tela chegar lá, por até cinco segundos. Você não precisa de pausas.

```bash
npx playwright test          # todos, sem abrir janela
npx playwright test --ui     # com uma tela para ver cada passo
```

## O que vai para cada tipo

| Pergunta | Teste |
| --- | --- |
| A conta soma certo? | [Unitário](/conceitos/testes-unitarios-no-nextjs) |
| A action recusa dado ruim? | Unitário |
| A pessoa consegue comprar? | Navegador |
| Quem não entrou é mandado ao login? | Navegador |
| A página mostra o dado novo depois de salvar? | Navegador |

Um teste desses leva segundos. Dez bons valem mais que duzentos.

## O que aparece logo depois do clique

O pacote `@next/playwright`, experimental, congela a página no primeiro instante. Com ele, você garante que a navegação continua [instantânea](/conceitos/instant-no-nextjs):

```ts e2e/instantaneo.spec.ts
import { instant } from "@next/playwright";
import { expect, test } from "@playwright/test";

test("o título aparece antes dos dados", async ({ page }) => {
  await page.goto("/");
  await instant(page, async () => {
    await page.getByRole("link", { name: "Pedidos" }).click();
    await page.waitForURL("/pedidos");
    await expect(page.getByRole("heading", { name: "Pedidos" })).toBeVisible();
  });
});
```

Em um build de produção, ele exige `experimental: { exposeTestingApiInProductionBuild: true }`. Ligue só no ambiente de teste.

## Erro comum: um teste que depende do outro

O teste B só passa se o A criou a Ana antes. No dia em que rodarem em paralelo, os dois falham sem motivo claro. Cada teste cria o que precisa, com nomes próprios, e não conta com a ordem.

> [!atencao] Dois elementos iguais na página
>
> Com o Cache Components, a página anterior fica [escondida no documento](/conceitos/activity-no-nextjs). Um `page.locator("h1")` pode achar dois títulos. O `getByRole` ignora o que está escondido, e é mais um motivo para preferi-lo.
