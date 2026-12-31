> [!definicao]
>
> O **Logpush** pega os registros da rede (um por pedido ao seu site) e **entrega num lugar seu**: um bucket do R2, do S3, ou uma ferramenta de segurança. Ele é o transporte. Guardar por anos e pesquisar fica por conta de quem recebe.

> [!analogia] O caminhão do leite
>
> O caminhão passa nas fazendas, enche o tanque e leva para o laticínio. Ele não faz queijo e não guarda leite. Se a porteira do laticínio está trancada, o leite daquele dia **se perde**. Ninguém tira o leite de ontem de novo.

```animacao
caminhao-do-leite-cloudflare
```

## Quando você precisa dele

- Uma regra ou contrato pede registros guardados por **meses ou anos**.
- A equipe de segurança quer cruzar os dados com outros sistemas.
- Você precisa do pedido exato, e não de um gráfico com amostra.

Se só quer ver erros do seu código na última semana, os [logs de Workers](/conceitos/logs-de-workers) já resolvem.

## A cara de um registro

Cada linha é um JSON completo. O formato se chama **NDJSON**, "um JSON por linha". Gerei mil linhas de mentira com nomes de campos da documentação:

```js gera.mjs
import { createWriteStream } from "node:fs";

const caminhos = ["/", "/bolos", "/carrinho", "/api/frete"];
const saida = createWriteStream("pedidos.ndjson");
for (let i = 0; i < 1000; i++) {
  const falhou = i % 125 === 7;
  saida.write(JSON.stringify({
    EdgeStartTimestamp: new Date(1_800_000_000_000 + i * 700).toISOString(),
    RayID: (0x8f3c1a2b0000 + i * 97).toString(16).padEnd(16, "0"),
    ClientRequestHost: "loja.exemplo.com.br",
    ClientRequestMethod: "GET",
    ClientRequestPath: falhou ? "/api/frete" : caminhos[i % 3],
    EdgeResponseStatus: falhou ? 522 : 200,
    CacheCacheStatus: i % 3 === 0 ? "hit" : "dynamic",
    OriginResponseStatus: falhou ? 0 : 200,
  }) + "\n");
}
saida.end();
```

```text a primeira linha, dobrada para caber
{
  EdgeStartTimestamp: '2027-01-15T08:00:00.000Z',
  RayID: '8f3c1a2b00000000',
  ClientRequestHost: 'loja.exemplo.com.br',
  ClientRequestMethod: 'GET',
  ClientRequestPath: '/',
  EdgeResponseStatus: 200,
  CacheCacheStatus: 'hit',
  OriginResponseStatus: 200
}
```

O arquivo chega **compactado**. Linhas parecidas encolhem muito:

```text tamanho antes e depois
255018 bytes pedidos.ndjson
9041 bytes pedidos.ndjson.gz
```

E a pergunta de sempre, "quais pedidos falharam?", vira um filtro de uma linha:

```js erros.mjs
import { readFileSync } from "node:fs";
const linhas = readFileSync("pedidos.ndjson", "utf8").trim().split("\n").map(JSON.parse);
const ruins = linhas.filter((l) => l.EdgeResponseStatus >= 500);
console.log(ruins.length, "falhas em", linhas.length);
const soma = Object.groupBy(ruins, (l) => `${l.EdgeResponseStatus} ${l.ClientRequestPath}`);
for (const [chave, v] of Object.entries(soma)) console.log(v.length, chave);
```

```text achar as falhas
8 falhas em 1000
8 522 /api/frete
```

## Criar a entrega

No painel, em **Logpush**, escolha o destino e o conjunto de dados. Para o R2 existe um caminho **automático**, que cria o bucket e a permissão. Pela API, o pedido tem esta forma, segundo a documentação:

```json trecho do pedido
{
  "name": "pedidos-para-r2",
  "dataset": "http_requests",
  "destination_conf": "ENDERECO_DO_DESTINO",
  "output_options": {
    "field_names": ["EdgeStartTimestamp", "RayID", "ClientRequestPath", "EdgeResponseStatus"],
    "sample_rate": 1,
    "timestamp_format": "rfc3339"
  },
  "enabled": true
}
```

Ao atualizar, mande `output_options` **inteiro**. O que faltar some da configuração.

> [!nao] O que falhou não volta
>
> O Logpush entrega cada registro **uma vez**. Se o destino ficou fora do ar ou a chave venceu, aquele período está perdido. Crie o aviso de saúde do Logpush no mesmo dia em que criar a entrega.

## Quanto custa

Em dezembro de 2026, o Logpush estava em todos os planos, cobrado pelo tamanho **antes** de compactar:

| Destino | Incluído no mês | Depois |
| --- | --- | --- |
| R2 e Pipelines | 25 GB | US$ 0,03 por GB |
| Fora da Cloudflare | 25 GB | US$ 0,10 por GB |

A documentação estima de 1,5 a 3 kB por pedido. Um site com um milhão de pedidos por dia:

```js conta.mjs
const gb = (1_000_000 * 2 * 30) / 1e6; // 2 kB cada, 30 dias
const paga = Math.max(0, gb - 25);
console.log(gb, "GB no mês");
console.log("para o R2    US$", (paga * 0.03).toFixed(2));
console.log("para fora    US$", (paga * 0.1).toFixed(2));
```

```text um milhão de pedidos por dia
60 GB no mês
para o R2    US$ 1.05
para fora    US$ 3.50
```

O espaço no destino é cobrado à parte. Os registros de **Workers** têm preço próprio, por pedido, e exigem o plano pago.

## Privacidade

`ClientIP`, `ClientRequestURI` e `Cookies` são campos disponíveis e quase sempre dispensáveis. Peça só o que tem uso, restrinja quem lê o bucket e apague por prazo com o [ciclo de vida](/conceitos/ciclo-de-vida-no-r2). Veja [LGPD na Cloudflare](/conceitos/lgpd-na-cloudflare).

> [!atencao] Transporte, e só
>
> Escolha poucos campos, um destino vigiado e um prazo para apagar. E ligue o aviso: leite derramado não volta.
