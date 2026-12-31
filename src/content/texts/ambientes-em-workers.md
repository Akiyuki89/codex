> [!definicao]
>
> Um **ambiente** é uma segunda versão da **configuração** do seu Worker: outro nome, outro banco, outra chave, com o mesmo código. Você testa em `loja-teste` e só depois publica em `loja`. Errou no teste? Nenhum cliente viu.

> [!analogia] A cozinha de testes
>
> A rede de lanchonetes não estreia sanduíche direto no balcão. Existe uma **cozinha de testes**, com o mesmo fogão e a mesma receita, e **outra despensa**. Queimou? Ninguém pagou por ele. O erro grave seria a cozinha de testes gastar o estoque da loja.

```animacao
cozinha-de-testes-cloudflare
```

## Escrever

```json wrangler.jsonc
{
  "name": "loja",
  "main": "index.js",
  "compatibility_date": "2026-12-15",
  "vars": { "AMBIENTE": "producao" },
  "kv_namespaces": [{ "binding": "CACHE", "id": "cache-de-producao" }],
  "env": {
    "teste": {
      "vars": { "AMBIENTE": "teste" }
    }
  }
}
```

```js index.js
export default {
  async fetch(pedido, env) {
    return Response.json({ ambiente: env.AMBIENTE, temCache: "CACHE" in env });
  },
};
```

O que está no alto é a **produção**. Dentro de `env.teste`, o que muda. Publicar com `--env teste` cria outro Worker, chamado **`loja-teste`**.

## A armadilha da herança

O arquivo acima tem um erro. Rode os dois ambientes:

```text simulação local: produção
{"ambiente":"producao","temCache":true}
```

```text simulação local: teste
{"ambiente":"teste","temCache":false}
```

No teste, o cache **sumiu**. O Wrangler avisa ao montar:

```text wrangler deploy --dry-run --env teste
    - "env.teste" environment configuration
      - "kv_namespaces" exists at the top level, but not on "env.teste".
        This is not what you probably want, since "kv_namespaces" is not inherited by environments.
        Please add "kv_namespaces" to "env.teste".
```

Traduzindo: `kv_namespaces` existe no alto e **não é herdado**. Bancos, filas, segredos e variáveis precisam ser repetidos em cada ambiente. Já `main` e `compatibility_date` passam sozinhos.

Parece chato, e é uma **proteção**. Se o banco fosse herdado, o teste apagaria dados de clientes.

## O conserto

```json corrigido
{
  "env": {
    "teste": {
      "vars": { "AMBIENTE": "teste" },
      "kv_namespaces": [{ "binding": "CACHE", "id": "cache-de-teste" }],
      "routes": [{ "pattern": "teste.exemplo.com.br", "custom_domain": true }]
    }
  }
}
```

O **nome do binding** é igual (`CACHE`), e o `id` é outro. O código não sabe em qual ambiente está, e isso é bom: o que você testou é o que vai ao ar.

## Segredos

Cada ambiente tem os seus:

```bash
npx wrangler secret put CHAVE_PAGAMENTO --env teste
npx wrangler secret put CHAVE_PAGAMENTO
```

No computador, use `.dev.vars` e `.dev.vars.teste`. Os dois ficam **fora do Git**. No teste, ponha a chave de testes do meio de pagamento.

## Ambiente ou Preview?

| | Ambiente | [Preview](/conceitos/preview-por-branch-na-cloudflare) |
| --- | --- | --- |
| Quantos | um ou dois, fixos | um por branch |
| Vida | permanente | some com a branch |
| Bom para | homologação, demonstração | revisar um pull request |
| Comando | `wrangler deploy --env teste` | `wrangler preview` |

> [!nao] O teste também é público
>
> `teste.exemplo.com.br` está na internet. Ponha o [Access](/conceitos/cloudflare-access) na frente. Sem isso, o buscador acha, o cliente compra no lugar errado, e a promoção da semana que vem vaza.

## Hábitos que evitam desastre

- Dê nome ao comando no `package.json`: `"deploy:teste": "wrangler deploy --env teste"`.
- Mostre o ambiente na tela, com uma faixa colorida, quando não for produção.
- Nunca copie dados reais de clientes para o teste. Invente.

Em projetos com a CLI nova, a ideia é a mesma, com outro nome: **modos**, escolhidos com `--mode`.

> [!atencao] Mesmo fogão, outra despensa
>
> O código é um só. Banco, chave e endereço são de cada ambiente, escritos um por um.
