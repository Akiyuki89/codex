> [!definicao]
>
> Quando um Worker falha no ar, a pessoa vê uma página da Cloudflare com um **número**. O número aponta a família do problema. A mensagem de verdade, com a linha do código, está nos **registros**, que só você vê.

> [!analogia] A luz no painel do carro
>
> A luz amarela não diz qual peça quebrou. Ela diz **se dá para continuar dirigindo** e em que parte olhar. O mecânico liga o aparelho e lê o código completo. Trocar peça só pela cor da luz sai caro.

```animacao
luz-do-painel-cloudflare
```

## Os números

Da documentação de dezembro de 2026:

| Número | Quer dizer | Primeiro passo |
| --- | --- | --- |
| **1101** | O seu código lançou um erro | Abra os registros |
| **1102** | Passou do tempo de processamento ou da memória | Meça e alivie |
| **1027** | Acabaram os pedidos do dia no Free | Espere a virada ou mude de plano |
| **1103** | Bloqueado, muitas vezes por um teto de gasto | Veja o limite que você definiu |
| **1019** | Um Worker chamou o outro em laço | Procure um `fetch` para si mesmo |
| **1042** | Um Worker chamou outro do mesmo domínio pelo endereço | Use [service binding](/conceitos/service-bindings) |
| **1105** | O motor não conseguiu atender agora | Tente de novo; se persistir, veja o topo do arquivo |

Os 520 a 526 são de outra família: o problema está no **servidor de trás**. Veja [erros 520 a 526](/conceitos/erros-520-a-526).

## Provocando cinco erros

```js index.js
const casos = {
  "/campo": async () => { const pedido = {}; return new Response(pedido.cliente.nome); },
  "/esqueci": async () => { Response.json({ ok: true }); },                 // faltou o return
  "/pendurado": () => new Promise(() => {}),                                // promessa que nunca resolve
  "/duas": async (r) => { await r.text(); return new Response(await r.text()); },
  "/solto": async () => { const gerar = crypto.randomUUID; return new Response(gerar()); },
};
export default {
  fetch: (request) => casos[new URL(request.url).pathname](request),
};
```

```text o que cada um diz, na simulação local
/campo: TypeError: Cannot read properties of undefined (reading 'nome')
/esqueci: TypeError: Incorrect type for Promise: the Promise did not resolve to 'Response'.
/pendurado: Error: The Workers runtime canceled this request because it detected that your Worker's code had hung and would never generate a response.
/duas: TypeError: Body has already been used. It can only be used once. Use tee() first if you need to read it twice.
/solto: TypeError: Illegal invocation: function called with incorrect `this` reference.
```

| Mensagem | Conserto |
| --- | --- |
| `Cannot read properties of undefined` | Confira se o dado existe: `pedido.cliente?.nome` |
| `did not resolve to 'Response'` | Faltou um `return` em algum caminho |
| `would never generate a response` | Uma promessa ficou sem fim |
| `Body has already been used` | Leia uma vez, ou use `clone()` antes |
| `Illegal invocation` | Não solte a função do objeto: `crypto.randomUUID()` |

## Um erro com nome e educação

Em vez da página da Cloudflare, responda você, e guarde o detalhe:

```js trecho
export default {
  async fetch(request, env, ctx) {
    try {
      return await atender(request, env, ctx);            // o await é obrigatório aqui
    } catch (e) {
      console.error(JSON.stringify({ erro: e.message, onde: e.stack?.split("\n")[1]?.trim(), url: request.url }));
      return Response.json({ erro: "Algo deu errado do nosso lado" }, { status: 500 });
    }
  },
};
```

Sem o `await`, a promessa sai do `try` antes de falhar, e o `catch` **não pega nada**.

## Investigar

**Do susto à causa**

```fluxo
Anote a hora e o Ray ID que a pessoa mandou
Começou depois de uma publicação? Volte a versão anterior
Abra os registros do Worker e filtre pelos erros
Ache a linha: ligue upload_source_maps para ver o arquivo original
Repita no wrangler dev
Escreva um teste que falha e só então conserte
```

```ramos
O erro só acontece no ar
Compare os dois lugares
O segredo existe lá? -> wrangler secret list
Os dados são maiores ou diferentes? -> teste com uma cópia parecida
Várias pessoas ao mesmo tempo? -> procure variável global
A demora do banco é outra? -> meça com registros de tempo
```

## Ver os registros

`npx wrangler tail` mostra ao vivo. Para olhar o que já passou, ligue a observabilidade no arquivo de configuração. Pela documentação, os registros ficam por até **7 dias**, e o Free aceita 0,5 GB por dia. Os dois assuntos continuam em [logs de Workers](/conceitos/logs-de-workers) e [wrangler tail](/conceitos/wrangler-tail).

> [!nao] Funciona e, mesmo assim, está quebrado
>
> Um Worker que responde 200 com a mensagem "erro" dentro engana os gráficos: tudo aparece verde. Use os códigos certos, 4xx para erro de quem pede e 5xx para erro seu.

> [!atencao] Não mostre a mensagem crua
>
> `e.message` pode trazer o nome da tabela, o endereço interno ou um pedaço do dado. Para a pessoa, uma frase curta e um código para o suporte. Para você, o registro completo, **sem senhas e sem cookies** dentro.
