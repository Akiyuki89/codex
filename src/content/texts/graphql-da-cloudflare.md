> [!definicao]
>
> A **GraphQL Analytics API** entrega os mesmos números dos gráficos do painel, para o **seu programa** usar. Em GraphQL, você escreve uma pergunta com **exatamente os campos** que quer, e a resposta vem com a mesma forma.

> [!analogia] O restaurante por quilo
>
> No prato feito, vem o que a casa decidiu. No **por quilo**, você passa a bandeja e pega só arroz, feijão e salada. Ninguém põe o que você não pediu. O GraphQL é o por quilo dos dados.

```animacao
restaurante-por-quilo-cloudflare
```

## A pergunta

"Quantos pedidos por código de resposta, ontem?" fica assim:

```text pergunta.graphql
query ($zona: string, $de: Time, $ate: Time) {
  viewer {
    zones(filter: { zoneTag: $zona }) {
      httpRequestsAdaptiveGroups(
        limit: 100
        filter: { datetime_geq: $de, datetime_lt: $ate }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { edgeResponseStatus }
      }
    }
  }
}
```

Leia de fora para dentro:

- **viewer**: quem está perguntando;
- **zones**: qual domínio. O `zoneTag` é o ID da zona, que aparece na página inicial do domínio;
- **httpRequestsAdaptiveGroups**: o conjunto de dados, aqui pedidos HTTP agrupados;
- **count** e **dimensions**: o número e por onde dividir.

## Mandar

Existe **um** endereço para tudo. Vai um `POST` com a pergunta e os valores:

```bash
curl https://api.cloudflare.com/client/v4/graphql \
  -H "Authorization: Bearer $CF_TOKEN" \
  -H "Content-Type: application/json" \
  --data @corpo.json
```

O [token](/conceitos/tokens-de-api-da-cloudflare) precisa só de **leitura de Analytics**. Deixe-o numa variável de ambiente.

## Da resposta ao relatório

Sem conta, não dá para chamar a API daqui. Escrevi uma **resposta de mentira** com o formato da documentação, para mostrar o tratamento:

```js relatorio.mjs
import { readFileSync } from "node:fs";

const { data, errors } = JSON.parse(readFileSync("resposta.json", "utf8"));
if (errors?.length) throw new Error(errors.map((e) => e.message).join("; "));

const grupos = data.viewer.zones[0].httpRequestsAdaptiveGroups;
const total = grupos.reduce((s, g) => s + g.count, 0);

console.log("código  pedidos   parte");
for (const { count, dimensions } of grupos) {
  const parte = ((count / total) * 100).toFixed(1);
  console.log(`${dimensions.edgeResponseStatus}   ${String(count).padStart(8)}  ${parte.padStart(5)}%`);
}
const ruins = grupos.filter((g) => g.dimensions.edgeResponseStatus >= 500);
const taxa = ruins.reduce((s, g) => s + g.count, 0) / total;
console.log(taxa > 0.005 ? "ATENÇÃO: erros acima de 0,5%" : "erros dentro do normal");
```

```text relatório com dados inventados
código  pedidos   parte
200      48210   81.5%
304       9120   15.4%
404       1430    2.4%
522        310    0.5%
403         95    0.2%
ATENÇÃO: erros acima de 0,5%
```

> [!nao] Resposta 200 com erro dentro
>
> O GraphQL costuma responder **200** mesmo quando a pergunta está errada. O motivo vem no campo `errors`. Quem olha só o código HTTP acha que deu certo.

## Copie do painel

Não decore nomes. A tela de Analytics do painel **usa esta mesma API**. Abra as ferramentas do navegador na aba Rede, mexa no gráfico, procure o pedido `graphql` e veja a pergunta pronta. A documentação tem um guia só para isso.

## Os limites

Em dezembro de 2026:

- **300** perguntas a cada cinco minutos por usuário;
- até **10** domínios por pergunta, ou **uma** conta;
- conjuntos `Adaptive` guardam pelo menos **31 dias** em todos os planos;
- quanto dá para pedir de uma vez depende do plano.

Os números servem para acompanhar, e não para conferir fatura: a própria documentação separa os dois.

## Outras perguntas úteis

| Conjunto | Responde |
| --- | --- |
| `httpRequestsAdaptiveGroups` | pedidos por país, caminho, código, cache |
| `firewallEventsAdaptive` | o que o WAF barrou, um a um |
| `workersInvocationsAdaptive` | pedidos, erros e CPU de cada Worker |

Para medidas **do seu negócio** (pedidos vendidos, cupons usados), o lugar é o [Analytics Engine](/conceitos/analytics-engine).

> [!atencao] Peça só o que vai usar
>
> Copie a pergunta do painel, corte os campos, confira `errors` e agende o relatório num [cron](/conceitos/cron-em-workers).
