> [!definicao]
>
> Um teste **de ponta a ponta** (*end-to-end*, ou e2e) abre um **navegador real**, entra no site e percorre um caminho completo: marcar uma consulta, pagar, sair. Ele prova que as peças funcionam **juntas**.

> [!analogia] O test-drive
>
> O motor passou na bancada, o freio passou, o farol acende. Ainda assim, alguém senta, liga e **dá uma volta no quarteirão**. É lá que se descobre que o banco não alcança o pedal.

```animacao
test-drive-angular
```

## Escolher a ferramenta

```bash
ng e2e
```

O projeto novo não tem nenhuma. Na primeira vez, a CLI oferece uma lista e instala a escolhida. O **Playwright** e o **Cypress** são os mais usados. O antigo Protractor foi **encerrado**; se achar um, troque.

Os exemplos usam o Playwright, que também pode ser instalado direto:

```bash
npm init playwright@latest
```

## O caminho mais importante

```ts e2e/fila.spec.ts
import { expect, test } from '@playwright/test';

test('a tutora põe o pet na fila', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Nome do pet').fill('Pipoca');
  await page.getByRole('button', { name: 'Entrar na fila' }).click();
  await expect(page.getByRole('listitem')).toHaveText(['Pipoca']);
});
```

É o mesmo componente [Fila](/conceitos/testar-componentes-no-angular) do começo do módulo, agora num navegador.

Não há `whenStable` nem espera à mão. O `expect` do Playwright **tenta de novo** até dar certo ou estourar o tempo, 5 segundos por padrão.

## Ligar com o Angular

```ts playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://127.0.0.1:4200', trace: 'on-first-retry' },
  retries: process.env['CI'] ? 2 : 0,
  webServer: {
    command: 'npx ng serve --host 127.0.0.1',
    url: 'http://127.0.0.1:4200',
    reuseExistingServer: !process.env['CI'],
  },
});
```

O `webServer` sobe a aplicação antes e a derruba depois.

```bash
npx playwright test
```

```text Saída
Running 1 test using 1 worker

  1 passed (2.5s)
```

## Como achar os elementos

| Jeito | Opinião |
| --- | --- |
| `getByRole('button', { name: 'Salvar' })` | O melhor: é como a pessoa e o leitor de tela acham |
| `getByLabel('Nome do pet')` | Ótimo para campos |
| `getByTestId('total')` | Quando não há nome visível |
| `locator('.card > div:nth-child(2)')` | Quebra na primeira mudança de visual |

## O que escolher

> [!sim] Entrar, marcar consulta, pagar
>
> Se quebrar, a clínica para. Merece um teste.

> [!nao] Cada mensagem de erro de cada campo
>
> Trinta testes de meio minuto. Isso é trabalho de [teste de componente](/conceitos/testar-componentes-no-angular), que faz em milissegundos.

> [!nao] Testes que dependem um do outro
>
> O segundo só passa se o primeiro criou o pet. Um dia a ordem muda, e tudo cai. Cada teste prepara o próprio começo.

> [!nao] Repetir até passar
>
> Teste que falha “de vez em quando” costuma ser um defeito de verdade, só que raro. Abra o **registro** da falha com `npx playwright show-trace` e veja a tela em cada passo.

> [!atencao] E o servidor?
>
> Com a API de verdade, o teste prova mais e falha por mais motivos. Um meio-termo comum: a API de mentira na maioria, com `page.route`, e um caminho completo contra o ambiente de homologação, antes de publicar.
