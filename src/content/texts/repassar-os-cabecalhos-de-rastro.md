> [!definicao]
>
> Cada rastro tem um número, que viaja no cabeçalho **traceparent**. Quando um serviço recebe um pedido e faz outros, precisa **copiar** esse cabeçalho para os novos. O Istio cria e lê o número, e só o programa pode levar de um lado para o outro.

> [!analogia] A comanda do restaurante
>
> A mesa 7 pede o jantar. O garçom leva a comanda à cozinha: "mesa 7". A cozinha pede a sobremesa ao confeiteiro e **esquece de escrever a mesa**. O pudim fica pronto, bonito, e ninguém sabe de quem é. Bastava copiar um número de um papel para o outro.

```animacao
comanda-da-mesa-istio
```

## Por que o proxy não resolve?

A `caixa` pode receber cinquenta pedidos ao mesmo tempo e fazer cem chamadas. O proxy vê cinquenta entrando e cem saindo. Qual saída nasceu de qual entrada? **Só o programa sabe.**

**Um pedido na caixa**

```fluxo
Entra um pedido com traceparent 4bf9...
O programa trabalha
O programa faz uma chamada nova ao frete
Ela leva traceparent 4bf9...? O proxy a pendura na mesma árvore
Não leva? O proxy começa uma árvore nova
```

## Quebrado

A `caixa` sem repassar nada. **Um** pedido do `site`:

```text o que o coletor recebeu
rastro 1 (33d68eee...), 2 trechos
  site chama caixa                232 ms  200
    caixa atende                  227 ms  200
rastro 2 (13de1dbd...), 2 trechos
  caixa chama frete               5 ms  200
    frete atende                  1 ms  200
rastro 3 (f4c99bd6...), 2 trechos
  caixa chama pedidos             205 ms  200
    pedidos atende                201 ms  200
```

São três rastros para um pedido só. A informação está toda aí, e ninguém consegue juntar.

## O conserto

```js caixa.js
const LEVAR = ["traceparent", "tracestate", "baggage", "x-request-id"];

http.createServer(async (pedido, resposta) => {
  const cabecalhos = {};
  for (const nome of LEVAR)
    if (pedido.headers[nome]) cabecalhos[nome] = pedido.headers[nome];

  const frete = await pega("http://frete/", cabecalhos);        // leva junto
  await pega("http://pedidos/delay/0.2", cabecalhos);
  resposta.end("caixa fechado, " + frete);
}).listen(8080);
```

```text o mesmo pedido, depois
rastro 1 (737eb9f4...), 6 trechos
  site chama caixa                230 ms  200
    caixa atende                  226 ms  200
      caixa chama frete           3 ms  200
        frete atende              0 ms  200
      caixa chama pedidos         206 ms  200
        pedidos atende            202 ms  200
```

Uma árvore só. Não foi preciso criar número, medir tempo nem falar com o coletor: só **copiar quatro cabeçalhos**.

## Que cabeçalhos?

| Cabeçalho | Para quê |
| --- | --- |
| `traceparent`, `tracestate` | O padrão do W3C, usado pelo OpenTelemetry |
| `baggage` | Dados que viajam junto, como o plano do cliente |
| `x-request-id` | O número do Envoy: liga o rastro ao log de acesso |
| `b3` ou `x-b3-*` | O formato antigo do Zipkin |

O formato é do **provedor** escolhido no Istio. Com OpenTelemetry, `traceparent`. Se convivem sistemas novos e antigos, copie os dois grupos.

Como é um `traceparent` por dentro?

```bash
kubectl exec deploy/site -- curl -s pedidos/headers | jq -r '.headers.Traceparent[0]'
```

```text saída
00-bd2232d773b34899129673873955dc9e-64244da88393e11b-01
```

Versão, número do rastro, número do trecho e, no fim, `01` para "este rastro está sendo gravado" ou `00` para "não".

## Sem escrever isso à mão

```ramos
Como fazer no meu programa?
Já usa OpenTelemetry -> pronto: o SDK propaga sozinho
Não usa nada -> instale a instrumentação automática da sua linguagem
Serviço pequeno, sem dependências -> copie os cabeçalhos, como acima
Fila no meio do caminho -> o cabeçalho vai DENTRO da mensagem
```

O último galho é onde os rastros mais se perdem. O proxy não abre a mensagem da fila: quem publica grava o `traceparent` nela, e quem consome lê.

> [!nao] Criar um traceparent novo em cada serviço
>
> Parece que "todo pedido tem rastro", e na prática cada serviço começa a própria árvore. Copie o que **chegou**. Só invente um quando não chegou nenhum.

> [!atencao] Copie o número da mesa
>
> O proxy cria os trechos; o programa leva o `traceparent` da entrada para cada saída. Sem isso, um pedido vira vários rastros soltos.
