> [!definicao]
>
> Com o **GitHub Actions**, um robô publica o Worker quando o código chega à `main`. Ele instala, testa e envia, sempre do mesmo jeito. Ninguém publica do próprio computador, com uma versão que só ele tem.

> [!analogia] A lista antes da decolagem
>
> O piloto voa há vinte anos e mesmo assim lê a **lista em voz alta** antes de cada voo: flapes, combustível, portas. Se um item falha, o avião não sai. O arquivo do Actions é essa lista, e o robô nunca pula um item por pressa.

```animacao
lista-antes-da-decolagem-cloudflare
```

## Precisa mesmo?

A Cloudflare tem o próprio serviço ligado ao Git, o Workers Builds, visto em [Deploy pelo Git](/conceitos/deploy-pelo-git-na-cloudflare). Com ele, não há token para guardar.

```ramos
Qual usar?
Quero publicar a cada envio, e só -> Workers Builds
Já tenho testes e outras etapas no Actions -> GitHub Actions
O repositório publica também em outros lugares -> GitHub Actions
```

## O arquivo

```yaml .github/workflows/publicar.yml
name: Publicar

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: publicar-${{ github.ref }}

jobs:
  testar:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npx wrangler deploy --dry-run

  publicar:
    needs: testar
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    timeout-minutes: 10
    environment: producao
    steps:
      - uses: actions/checkout@v6
      - run: npm ci
      - uses: cloudflare/wrangler-action@v4
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

O que cada parte protege:

- **permissions**: o robô só lê o repositório;
- **concurrency**: dois envios seguidos entram em fila, e o antigo não chega por último;
- **needs: testar**: teste vermelho, nada vai ao ar;
- **if ... push**: pull request testa, mas não publica;
- **environment**: no GitHub, dá para exigir que alguém aprove.

## O que o robô faz, passo a passo

Rodei os comandos do trabalho `testar` neste computador, num projeto pequeno:

```js index.js
export const frete = (gramas) => (gramas <= 1000 ? 12.5 : 12.5 + Math.ceil((gramas - 1000) / 500) * 3);

export default {
  async fetch(pedido) {
    const gramas = Number(new URL(pedido.url).searchParams.get("gramas"));
    if (!(gramas > 0)) return Response.json({ erro: "peso inválido" }, { status: 400 });
    return Response.json({ preco: frete(gramas) });
  },
};
```

```js frete.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import app, { frete } from "./index.js";

test("até um quilo, preço base", () => assert.equal(frete(800), 12.5));
test("cada meio quilo a mais soma 3", () => assert.equal(frete(1600), 18.5));
test("peso inválido dá 400", async () => {
  const r = await app.fetch(new Request("https://frete.exemplo.com.br/?gramas=abc"));
  assert.equal(r.status, 400);
});
```

```text npm test
ok 1 - até um quilo, preço base
ok 2 - cada meio quilo a mais soma 3
ok 3 - peso inválido dá 400
# pass 3
# fail 0
```

```text wrangler deploy --dry-run
Total Upload: 0.61 KiB / gzip: 0.39 KiB
No bindings found.
--dry-run: exiting now.
```

O `--dry-run` pega erro de configuração e importação quebrada **sem precisar de token**. Por isso ele cabe no pull request, inclusive no de um estranho.

## O token

Crie um só para isso, com o modelo **Edit Cloudflare Workers**, e restrinja à conta e ao domínio certos. Depois, no repositório: **Settings**, **Secrets and variables**, **Actions**. Guarde `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.

> [!nao] Não use pull_request_target
>
> Esse gatilho roda com os segredos do seu repositório. Combinado com código vindo de um estranho, entrega o token. Fique com `pull_request`, que não recebe segredos de cópias de fora.

## Banco de dados na mesma esteira

Se o deploy inclui [migração do D1](/conceitos/migracoes-no-d1), aplique **antes** de publicar, e só migração que o código antigo tolera. Veja o motivo em [voltar atrás](/conceitos/voltar-atras-em-workers).

## Projetos com `cf`

Quem usa a [linha de comando nova](/conceitos/cli-da-cloudflare) separa montar e enviar, segundo a documentação: `npx cf build` uma vez, `npx cf deploy --prebuilt --dry-run` no teste e `npx cf deploy --prebuilt` na `main`. O que foi testado é **exatamente** o que vai ao ar.

> [!atencao] Vermelho não decola
>
> Teste em todo pull request, publicação só na `main`, token mínimo e fila. O resto é detalhe.
