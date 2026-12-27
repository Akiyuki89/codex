> [!definicao]
>
> Um teste **de ponta a ponta** (*end-to-end*, ou *e2e*) abre **um navegador de verdade**, entra na sua aplicação e percorre um caminho inteiro, com rotas, CSS e servidor.

> [!analogia] A compra antes da inauguração
>
> Na véspera de abrir a loja, a dona entra pela porta da frente, pega uma camisa, prova, paga e sai com a nota. A luz, o caixa, a etiqueta e o provador já foram testados um por um. Só esse passeio mostra que **o provador abre para dentro do estoque**.

```animacao
compra-antes-da-inauguracao-react
```

## O que ele vê e os outros não

| Problema | Vitest com jsdom | Playwright |
| --- | --- | --- |
| Botão coberto por outro elemento | Não percebe | Percebe |
| Rota que não abre pelo link direto | Não percebe | Percebe |
| CSS que esconde o menu no celular | Não percebe | Percebe |
| Conta de frete errada | **Percebe, em milissegundos** | Percebe, em segundos |

O jsdom não desenha nada: para ele, não há posição nem tamanho. Por isso os dois se completam.

## Preparar

```bash
npm init playwright@latest
```

```ts playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: "http://localhost:4173",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run build && npm run preview",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "computador", use: { ...devices["Desktop Chrome"] } },
    { name: "celular", use: { ...devices["Pixel 7"] } },
  ],
});
```

O `webServer` liga a aplicação antes dos testes e desliga depois. Repare que ele usa o **build**, e não o modo de desenvolvimento: é o que os usuários recebem.

## O caminho

```ts e2e/compra.spec.ts
import { expect, test } from "@playwright/test";

test("compra um caderno", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Caderno" }).click();
  await expect(page).toHaveURL(/produtos\/caderno/);

  await page.getByRole("button", { name: "Comprar" }).click();
  await page.getByLabel("Nome").fill("Ana");
  await page.getByRole("button", { name: "Finalizar" }).click();

  await expect(page.getByRole("heading", { name: "Obrigada, Ana!" })).toBeVisible();
});
```

```bash
npx playwright test
```

```text
Running 2 tests using 2 workers

  ✓  2 [computador] › e2e/compra.spec.ts:3:1 › compra um caderno (269ms)
  ✓  1 [celular] › e2e/compra.spec.ts:3:1 › compra um caderno (284ms)

  2 passed (1.5s)
```

O mesmo teste rodou duas vezes: na tela do computador e na do celular.

As buscas são irmãs das da [Testing Library](/conceitos/testing-library-no-react). A diferença é que aqui não há `findBy`: **tudo espera**. O `click` espera o botão existir, estar visível e parar de se mexer. O `expect(...).toBeVisible()` tenta de novo por até 5 segundos.

## O teste que falha às vezes

Um teste instável (*flaky*) ensina o time a ignorar o vermelho. As causas mais comuns:

- **Espera fixa.** `waitForTimeout(3000)` é curto no dia ruim e desperdício no dia bom. Espere por algo que aparece.
- **Dado dividido.** Dois testes mexendo no mesmo usuário se atropelam. Crie um para cada teste.
- **Ordem.** Um teste que depende do anterior. Cada um deve rodar sozinho.
- **Conferir sem esperar.** `expect(await botao.isVisible()).toBe(true)` olha uma vez só. Escreva `await expect(botao).toBeVisible()`.

## Descobrir por que falhou

- **`npx playwright test --ui`** abre um painel com cada passo e a tela daquele instante.
- **`npx playwright codegen localhost:4173`** grava os seus cliques e escreve o teste.
- **O trace** é a gravação completa da falha no servidor de integração. Abra com `npx playwright show-trace`.

> [!sim] Poucos e importantes
>
> Entrar, comprar, cadastrar, recuperar a senha. Cinco caminhos que rodam sempre valem mais do que oitenta em que ninguém confia.

> [!nao] Um por mensagem de erro
>
> Testar as doze validações do formulário abrindo o navegador doze vezes é lento. Isso cabe nos [testes de componente](/conceitos/testar-hooks-e-formularios-no-react).

> [!atencao] Não faça login em todo teste
>
> Entre uma vez, guarde a sessão com `page.context().storageState({ path: "sessao.json" })` e comece os outros já dentro. E deixe esse arquivo **fora do Git**: ele contém uma sessão de verdade.
