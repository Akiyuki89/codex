> [!definicao]
>
> Um **teste de carga** simula muita gente usando o sistema ao mesmo tempo, para medir quanto ele aguenta e como se comporta quando passa do limite.

> [!analogia] O elevador e os sacos de areia
>
> Na placa: “8 pessoas”. Ninguém descobriu isso enchendo o elevador de **gente** até o cabo arrebentar. Colocaram sacos de areia, aos poucos, com o prédio vazio e um técnico olhando. Viram com quanto ele fica lento, com quanto o alarme toca, e que ele **para** em vez de cair. A placa mostra um número menor que o limite, de propósito.

```animacao
sacos-de-areia-java
```

## A cantina

Fechar um pedido segura uma conexão por uns 50 ms. O pool tem 10. Pela conta da lei de Little, o teto é perto de `10 / 0,05 = 200` por segundo. Vamos conferir.

O **k6** é um programa que lê um roteiro em JavaScript:

```js carga.js
import http from "k6/http";
import { check } from "k6";

export const options = {
  scenarios: {
    festa: {
      executor: "constant-arrival-rate",
      rate: Number(__ENV.RITMO), timeUnit: "1s",      // chegam tantos por segundo, haja o que houver
      duration: "10s",
      preAllocatedVUs: 100, maxVUs: 3000,
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],                   // menos de 1% de falhas
    http_req_duration: ["p(95)<300"],                 // 95 em cada 100 em menos de 300 ms
  },
};

export default function () {
  const r = http.post("http://localhost:8080/pedidos/7/fechar");
  check(r, { "deu certo": (x) => x.status === 200 });
}
```

Os `thresholds` são a **meta**. Se ela não for cumprida, o k6 termina com erro, e o pipeline para.

## Aumentando aos poucos

```text saída
  50 por segundo: metade em   51 ms, p95   52 ms, falhas  0%  passou
 150 por segundo: metade em   51 ms, p95   51 ms, falhas  0%  passou
 190 por segundo: metade em   51 ms, p95   51 ms, falhas  0%  passou
 250 por segundo: metade em  905 ms, p95 1484 ms, falhas  0%  NÃO passou
 400 por segundo: metade em 2001 ms, p95 2048 ms, falhas 29%  NÃO passou
```

Leia de cima para baixo:

- **Até perto do teto**, quase nada muda. O tempo é o da consulta
- **Logo depois**, o tempo dispara. A cada segundo chegam mais do que saem, e a fila só cresce
- **Muito além**, o pool desiste de esperar (2 segundos, que configuramos), e vêm as falhas

Não há meio-termo suave. Um sistema a 70% da capacidade parece ótimo. A 105%, está quebrado. Por isso se trabalha com folga.

## Ritmo, e não número de pessoas

Há dois jeitos de mandar gente:

| | Número fixo de pessoas | Ritmo constante |
| --- | --- | --- |
| Como é | 50 pessoas; cada uma espera a resposta para pedir de novo | 200 pedidos por segundo, sempre |
| Se o servidor fica lento | Elas pedem **menos** | Continuam chegando |
| Parece com | Uma equipe interna | A internet |

No primeiro, o servidor lento **se protege**: o teste desacelera junto e o resultado sai bonito. A vida real não faz essa gentileza.

## Quatro testes diferentes

- **Carga**: o movimento esperado, por meia hora. A meta é cumprida?
- **Estresse**: suba até quebrar. Onde é o limite? E **como** quebra: recusa rápido, ou trava?
- **Pico**: de 50 para 500 em um segundo. Ele se recupera sozinho?
- **Longa duração**: horas em ritmo normal. A memória [sobe sem parar](/conceitos/vazamento-de-memoria-em-java)?

## Para valer

- [ ] O banco do teste tem o volume do real
- [ ] O k6 roda em **outra** máquina (aqui, dividiram a mesma, e isso atrapalha a medida)
- [ ] Os números e códigos variam, para o cache não ajudar demais
- [ ] Olhei o painel do servidor durante o teste, e não só o relatório
- [ ] Houve aquecimento antes de contar

> [!nao] Outras ferramentas
>
> Gatling (roteiros em Java, Kotlin ou Scala) e JMeter (com telas) fazem o mesmo papel. Escolha a que a equipe vai manter.

> [!atencao] Só no que é seu
>
> Mandar milhares de pedidos ao sistema dos outros é ataque, mesmo “só para testar”. Avise também a sua nuvem e troque por dublês os serviços de terceiros, como o de pagamento.
