> [!definicao]
>
> Um teste **ponta a ponta** (*end-to-end*, E2E) abre um **navegador de verdade**, entra no site e faz o que uma pessoa faria: clica, digita, lê a tela.

> [!analogia] O cliente misterioso
>
> A rede de lojas contrata alguém que **finge ser cliente**: entra, pede, paga e anota se deu certo. Ele não sabe nada da cozinha. Não dá para mandar mil deles por dia, mas **um por semana, no pedido mais vendido**, vale ouro.

```animacao
cliente-misterioso-js
```

## Um teste com Playwright

```html loja.html
<h1>Sorveteria da Bia</h1>
<label>Seu nome <input name="nome"></label>
<button>Pedir</button>
<p role="status"></p>
<script>
  document.querySelector('button').addEventListener('click', () => {
    setTimeout(() => {
      const nome = document.querySelector('input').value
      document.querySelector('[role=status]').textContent = `Pedido de ${nome} recebido`
    }, 200)
  })
</script>
```

```js pedir.spec.js
import { expect, test } from '@playwright/test'

test('a pessoa consegue pedir', async ({ page }) => {
  await page.goto('/loja.html')

  await page.getByLabel('Seu nome').fill('Ana')
  await page.getByRole('button', { name: 'Pedir' }).click()

  await expect(page.getByRole('status')).toHaveText('Pedido de Ana recebido')
})
```

```text npx playwright test
Running 1 test using 1 worker

  ✓  1 pedir.spec.js:3:1 › a pessoa consegue pedir

  1 passed
```

A resposta demorou 200 milésimos, e o teste não tem nenhuma pausa: o `expect` do Playwright **tenta de novo** até dar certo ou estourar o limite.

## Cypress ou Playwright?

| | Playwright | Cypress |
| --- | --- | --- |
| Navegadores | Chromium, Firefox e WebKit, o motor do Safari | Chrome, Edge, Firefox; WebKit em caráter experimental |
| Várias abas e sites | Sim | Limitado |
| Rodar em paralelo | Incluído | Pelo serviço pago, ou por conta própria |
| Linguagens | JavaScript, Python, Java, C# | JavaScript |
| Ponto forte | Velocidade e alcance | Janela interativa muito amigável |

## Facilidades que valem conhecer

- `npx playwright codegen site.exemplo`: você clica, ele **escreve o teste**.
- `npx playwright show-trace`: o filme do teste que falhou, passo a passo, com a rede e o console.
- Entrar uma vez e **guardar a sessão**, em vez de repetir o login em cada teste.

## Por que um teste passa às vezes

| Causa | Saída |
| --- | --- |
| Pausa fixa: `waitForTimeout(2000)` | Espere por algo **visível** |
| Testes dividem os mesmos dados | Cada um cria o seu cliente |
| Depende de um serviço de fora | Imite a resposta: `page.route(...)` |
| Seletor pela posição ou classe | `getByRole`, `getByLabel` |

> [!atencao] Teste instável é pior que nenhum
>
> Quando o time se acostuma a "roda de novo que passa", ninguém mais olha para o vermelho, e um dia ele era de verdade. Conserte na hora, ou **tire** o teste.
