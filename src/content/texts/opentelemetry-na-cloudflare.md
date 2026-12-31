> [!definicao]
>
> O **OpenTelemetry**, ou OTel, é um **formato aberto** para logs, traces e medidas. A Cloudflare sabe exportar nesse formato. Você aponta um destino, e os dados dos seus Workers aparecem na ferramenta que a equipe já usa.

> [!analogia] O contêiner de navio
>
> Antes dele, cada porto carregava a carga de um jeito. Aí combinaram **uma caixa do mesmo tamanho para todos**. Hoje a mesma caixa sai do navio, sobe no trem e desce no caminhão. O OTel é a caixa: quem envia e quem recebe não precisam se conhecer.

```animacao
conteiner-de-navio-cloudflare
```

## Quando vale a pena

```ramos
Onde está o resto do seu sistema?
Só na Cloudflare -> o painel dela costuma dar conta
Em vários lugares -> exporte e veja tudo num canto só
Preciso guardar por meses -> exporte; lá são 7 dias
```

## Configurar

Primeiro, no painel, crie o **destino**: um nome, o endereço e o cabeçalho com a chave da ferramenta. A chave fica no painel, e não no código. Depois, o Worker cita o nome:

```json trecho do wrangler.jsonc
{
  "observability": {
    "traces": {
      "enabled": true,
      "destinations": ["grafana-traces"],
      "head_sampling_rate": 0.05,
      "persist": false
    },
    "logs": {
      "enabled": true,
      "destinations": ["grafana-logs"],
      "head_sampling_rate": 0.6,
      "persist": false
    }
  }
}
```

São **dois destinos**, porque logs e traces têm endereços diferentes. Pela documentação, os finais são `/v1/logs` e `/v1/traces`. Honeycomb, Grafana Cloud, Axiom, Sentry e PostHog têm guia próprio.

> [!nao] O persist custa dinheiro
>
> De fábrica, `persist` é verdadeiro: os dados são exportados **e** guardados na Cloudflare. Desde 1º de dezembro de 2026, o que fica guardado conta na franquia. Se você só olha na outra ferramenta, ponha `false`.

## A mensagem por dentro

Não há mágica: é um `POST` com JSON. Montei um **coletor de brinquedo** que recebe um trace no formato OTLP e desenha:

```js coletor.mjs
import http from "node:http";

http.createServer(async (pedido, resposta) => {
  let texto = "";
  for await (const parte of pedido) texto += parte;
  if (pedido.headers["x-chave"] !== "chave-de-mentira") {
    console.log(pedido.url, "-> 401, chave errada");
    return resposta.writeHead(401).end();
  }
  for (const r of JSON.parse(texto).resourceSpans) {
    const nome = r.resource.attributes.find((a) => a.key === "service.name").value.stringValue;
    const spans = r.scopeSpans.flatMap((s) => s.spans);
    console.log(`${pedido.url}  serviço: ${nome}  trace: ${spans[0].traceId.slice(0, 8)}...`);
    for (const s of spans) {
      const ms = Number(BigInt(s.endTimeUnixNano) - BigInt(s.startTimeUnixNano)) / 1e6;
      console.log(`${s.parentSpanId ? "   └ " : " "}${s.name}  ${ms} ms`);
    }
  }
  resposta.end("{}");
}).listen(4417, "127.0.0.1");
```

```js envia.mjs
const inicio = 1_800_000_000_000_000_000n;
const span = (spanId, parentSpanId, name, de, ate) => ({
  traceId: "5b8efff798038103d269b633813fc60c", spanId, parentSpanId, name, kind: 2,
  startTimeUnixNano: String(inicio + BigInt(de) * 1_000_000n),
  endTimeUnixNano: String(inicio + BigInt(ate) * 1_000_000n),
});
const corpo = {
  resourceSpans: [{
    resource: { attributes: [{ key: "service.name", value: { stringValue: "produto" } }] },
    scopeSpans: [{ spans: [
      span("eee19b7ec3c1b174", "", "GET /produto/7", 0, 142),
      span("aaa19b7ec3c1b175", "eee19b7ec3c1b174", "kv_get", 1, 4),
      span("bbb19b7ec3c1b176", "eee19b7ec3c1b174", "fetch estoque", 5, 140),
    ] }],
  }],
};
for (const chave of ["errada", "chave-de-mentira"]) {
  await fetch("http://127.0.0.1:4417/v1/traces", {
    method: "POST",
    headers: { "content-type": "application/json", "x-chave": chave },
    body: JSON.stringify(corpo),
  });
}
```

```text imitação de um destino OTel
/v1/traces -> 401, chave errada
/v1/traces  serviço: produto  trace: 5b8efff7...
 GET /produto/7  142 ms
   └ kv_get  3 ms
   └ fetch estoque  135 ms
```

Três campos fazem a árvore: `traceId` é o pedido, `spanId` é a etapa, e `parentSpanId` diz dentro de qual etapa ela está. Qualquer ferramenta que entende esses nomes desenha o mesmo trace.

## O que ainda não faz

Pela documentação de dezembro de 2026, os traces estavam em beta, e:

- o código do trace **não viaja sozinho** até serviços fora da Cloudflare, então o seu servidor aparece como outro trace;
- os nomes das etapas podem mudar, e um alerta preso ao nome exato quebra.

Para ligar os dois lados à mão, mande o seu próprio código de pedido num cabeçalho e registre nos dois.

## Amostra com juízo

Exportar tudo de um site grande pode custar mais que o site. Comece com 5% dos traces. Para erros, deixe os **logs** em porcentagem maior: eles ocupam menos e contam o motivo.

> [!atencao] Uma caixa para todos
>
> Configure o destino no painel, cite no Worker, escolha a amostra e decida o `persist`. Trocar de ferramenta depois vira trocar um endereço.
