> [!definicao]
>
> As três ferramentas cuidam de trabalho que não cabe num pedido só. A diferença está na pergunta que cada uma responde. **Fila**: "o que falta fazer?". **Workflow**: "em que passo esta história está?". **Durable Object**: "qual é a verdade agora, e quem pode mudá-la?".

> [!analogia] O hospital
>
> No **pronto-socorro** há uma pilha de fichas, e qualquer médico livre pega a próxima: é a fila. Cada internado tem um **prontuário** com as etapas, da cirurgia à alta: é o Workflow. E a **chefe da UTI** decide sozinha quem fica com o último leito: é o Durable Object.

```animacao
as-tres-mesas-do-hospital-cloudflare
```

## Lado a lado

| | Fila | Workflow | Durable Object |
| --- | --- | --- | --- |
| Unidade | Uma mensagem | Uma execução | Um objeto com nome |
| Lembra do que fez | Não | De cada passo | Do que você gravar |
| Espera longa | Até 24 horas de atraso | Até 5 anos | Alarme, sem prazo máximo prático |
| Junta vários num lote | **Sim** | Não | Você faz |
| Responde a uma pessoa na hora | Não | Não | **Sim** |
| Mantém conexão aberta | Não | Não | Sim, WebSocket |
| Repete o que falhou | A mensagem inteira | Só o passo | Só o alarme |

## A mesma tarefa, três vezes

"Mandar um lembrete um dia depois da compra."

| Com | Fica assim | Serve? |
| --- | --- | --- |
| Fila | `send(msg, { delaySeconds: 86400 })` | Sim, no limite exato |
| Workflow | `sleep("1 day")` e um passo | Sim, e dá para acompanhar |
| Durable Object | `setAlarm` no objeto do pedido | Sim, se o pedido já é um objeto |

Se o prazo fosse de dois dias, a fila sairia da lista. Se o lembrete pudesse ser **cancelado**, a fila também: não se tira uma mensagem do meio.

## O caminho da decisão

```ramos
Por onde começo?
Descreva o trabalho em voz alta
"Faça isto para cada um" -> fila
"Primeiro isto, depois aquilo, e se der errado..." -> Workflow
"Só um pode ficar com isto" -> Durable Object
"Todo dia, às 3h" -> Cron
"Depois de responder, anote" -> ctx.waitUntil
```

Um modelo da mesma decisão, para brincar com os casos:

```js decidir.mjs
export function escolher({ disputa, passos = 1, esperaDias = 0, volume = "baixo" }) {
  if (disputa) return "Durable Object";
  if (passos > 1 || esperaDias > 1) return "Workflow";
  return volume === "alto" ? "fila, em lotes grandes" : "fila";
}
const casos = {
  "último assento do avião": { disputa: true },
  "matrícula: pagar, criar conta, dar boas-vindas": { passos: 3 },
  "gravar 2 milhões de cliques por dia": { volume: "alto" },
  "fim do período de teste em 14 dias": { esperaDias: 14 },
  "avisar o sistema de estoque": {},
};
for (const [nome, c] of Object.entries(casos)) console.log(nome.padEnd(47), "->", escolher(c));
```

```text cinco casos
último assento do avião                         -> Durable Object
matrícula: pagar, criar conta, dar boas-vindas  -> Workflow
gravar 2 milhões de cliques por dia             -> fila, em lotes grandes
fim do período de teste em 14 dias              -> Workflow
avisar o sistema de estoque                     -> fila
```

## Juntos

Um sistema de verdade usa os três, cada um na sua parte:

**Uma venda de ingresso**

```fluxo
O Durable Object do show reserva o lugar, sem disputa
O Workflow do pedido cobra, espera o pagamento e confirma
A fila recebe "mande o e-mail" e entrega em lotes
```

Esse é o [projeto do fim da trilha](/conceitos/ingressos-na-borda).

## Trocas que custam caro

| Escolha ruim | O que acontece |
| --- | --- |
| Fila para um processo de cinco passos | Você acaba escrevendo um Workflow à mão, com pedaços de estado no banco |
| Workflow para cada clique | Conta de passos alta para um trabalho de um passo |
| Durable Object como fila | Um só gargalo, e você reinventa tentativas e fila de erros |

> [!nao] O preço também orienta
>
> Em dezembro de 2026, um milhão de mensagens na fila custa perto de US$ 1,20, por serem três operações cada. Um milhão de passos de Workflow, acima do incluído, custa US$ 8,00. Para tarefa solta e numerosa, a fila ganha com folga.

> [!atencao] Comece pela fila
>
> Na dúvida, a fila é a mais barata de abandonar. Quando a mensagem começar a levar um campo chamado `etapa`, é o sinal: a tarefa virou uma **história** e pede um Workflow.
