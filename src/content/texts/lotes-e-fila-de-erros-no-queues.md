> [!definicao]
>
> O consumidor recebe mensagens em **lote**. Cada uma pode ser confirmada (`ack`) ou devolvida (`retry`). Depois de algumas devoluções, a mensagem vai para a **fila de erros**, a *dead letter queue*, onde espera um olhar humano sem atrapalhar as outras.

> [!analogia] O carrinho do carteiro
>
> O carteiro sai com vinte cartas, e não com uma. Se a casa 12 não atende, ele entrega as outras e **traz só aquela de volta**. Amanhã tenta de novo. Na terceira vez, a carta vai para o armário de "não entregues", e alguém olha se o endereço está errado.

```animacao
carrinho-do-carteiro-cloudflare
```

## Uma mensagem estragada no meio

```js index.js
export default {
  async fetch(request, env) {
    await env.NOTAS.sendBatch([{ body: { nota: 1 } }, { body: { nota: 2, defeito: "passageiro" } }, { body: { nota: 3, defeito: "para sempre" } }]);
    return new Response("três notas na fila\n");
  },

  async queue(lote) {
    if (lote.queue === "notas-com-erro") {
      for (const m of lote.messages) { console.log("  AVISO: olhar à mão a nota", m.body.nota); m.ack(); }
      return;
    }
    console.log("lote com as notas", lote.messages.map((m) => m.body.nota).join(", "));
    for (const m of lote.messages) {
      const falha = m.body.defeito === "para sempre" || (m.body.defeito === "passageiro" && m.attempts === 1);
      if (falha) m.retry({ delaySeconds: 2 ** (m.attempts - 1) });       // 1, 2, 4 segundos
      else { console.log("  gravada a nota", m.body.nota, "na tentativa", m.attempts); m.ack(); }
    }
  },
};
```

```json wrangler.jsonc
{
  "name": "notas",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "queues": {
    "producers": [{ "binding": "NOTAS", "queue": "notas" }],
    "consumers": [
      { "queue": "notas", "max_batch_size": 10, "max_batch_timeout": 1, "max_retries": 2, "dead_letter_queue": "notas-com-erro" },
      { "queue": "notas-com-erro", "max_batch_timeout": 1 }
    ]
  }
}
```

```text o caminho das três notas
três notas na fila
lote com as notas 1, 2, 3
  gravada a nota 1 na tentativa 1
lote com as notas 2, 3
  gravada a nota 2 na tentativa 2
lote com as notas 3
  AVISO: olhar à mão a nota 3
```

A nota 1 passou de primeira. A 2 passou na segunda. A 3 tentou três vezes ao todo e foi para o armário.

## Se você não confirmar nada

| O que o código faz | O que a fila entende |
| --- | --- |
| Termina sem erro | Confirma **todas** as que você não marcou |
| Lança um erro | Devolve **todas** as que você não confirmou |
| `m.ack()` | Aquela está feita, mesmo que outra falhe depois |
| `m.retry()` | Só aquela volta |

Por isso, marque uma a uma. Sem isso, um erro na décima repete as nove primeiras.

## Tamanho do lote

O lote fecha **no que vier primeiro**: a quantidade ou o tempo.

| Configuração | Padrão | Máximo |
| --- | --- | --- |
| `max_batch_size` | 10 mensagens | 100 |
| `max_batch_timeout` | 5 segundos | 60 segundos |
| `max_retries` | 3 | 100 |

Lote grande combina com gravar tudo de uma vez: cem linhas num `batch` do D1 em vez de cem viagens. Lote pequeno combina com trabalho demorado, porque cada chamada do consumidor tem até **15 minutos**.

## Esperar entre as tentativas

Se o serviço do outro lado caiu, tentar de novo no mesmo segundo só atrapalha. Dobre a espera. O máximo de atraso é de 24 horas.

```ramos
Que tipo de erro é?
Pergunte se tentar de novo muda algo
O serviço está fora do ar -> retry com espera crescente
Ele pediu calma, com 429 -> retry com o tempo que ele mandou
A mensagem está malformada -> ack, e registre: não vai melhorar
O pedido já foi feito antes -> ack: está pronto
```

## Cuidar da fila de erros

Uma fila de erros que ninguém olha é um lixo com nome bonito. O mínimo é:

1. Um consumidor que **grava a mensagem** numa tabela e avisa alguém.
2. Uma tela ou um script que manda de volta depois do conserto.
3. Um prazo: a mensagem parada lá some em **quatro dias** se ninguém a consome.

## Muitos consumidores ao mesmo tempo

A Cloudflare liga mais cópias do consumidor quando a fila cresce, até 250. Se do outro lado há um sistema frágil, segure:

```json trecho do consumidor
{ "queue": "notas", "max_concurrency": 2 }
```

> [!nao] Valores conferidos na documentação
>
> Os limites desta página são os de dezembro de 2026. A fila que você viu rodar é a do computador: ela imita lotes e tentativas, e não o crescimento automático.

> [!atencao] O retry também custa
>
> Cada nova tentativa conta uma leitura. Com `max_retries` em 100 e uma mensagem que nunca vai funcionar, você paga cem vezes para errar. Entre 3 e 10 atende quase todo mundo.
