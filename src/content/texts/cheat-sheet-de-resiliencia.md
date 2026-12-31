> [!definicao]
>
> Esta página é para **consultar**, e não para ler de uma vez. Cada linha leva ao artigo que explica.

> [!analogia] O cartão de emergência do avião
>
> Ninguém aprende a voar com ele. Mas, na hora, ninguém quer um livro: quer a figura da porta, a seta e três passos.

```animacao
cartao-do-aviao-arq
```

## Do sintoma ao remédio

```ramos
O que está acontecendo?
Telas girando sem fim -> Prazo
Um erro solto de vez em quando -> Retry com backoff
O serviço caiu e continuo batendo nele -> Circuit breaker
Um serviço lento parou o site todo -> Bulkhead
Um cliente usa tudo sozinho -> Rate limiting
Gente demais, todos comportados -> Load shedding
A página inteira some por um enfeite -> Graceful degradation
Uma mensagem trava a fila -> Dead Letter Queue
O pedido existe, e a cozinha não soube -> Outbox
O estoque baixou duas vezes -> Inbox
```

## Números para começar

| Proteção | Comece com | Ajuste olhando |
| --- | --- | --- |
| [Prazo](/conceitos/timeout-na-arquitetura) | 2 × p99 da operação | Prazos estourados |
| [Retry](/conceitos/retry-com-backoff) | 2 a 3 tentativas, com sorteio | Repetições por segundo |
| [Orçamento](/conceitos/orcamento-de-retentativas) | 10% do tráfego | Pico em dia ruim |
| [Circuit breaker](/conceitos/circuit-breaker) | 50% de falha em 100 chamadas | Vezes que abriu |
| [Bulkhead](/conceitos/bulkhead-isolation) | 2 × chamadas/s × segundos | Recusas por falta de vaga |
| [Fila](/conceitos/fila-com-limite) | Espera aceitável × ritmo | Idade do mais antigo |
| [DLQ](/conceitos/dead-letter-queues) | 3 a 5 tentativas | Alarme na primeira |

## Pares que andam juntos

| Um | Precisa do outro | Senão |
| --- | --- | --- |
| Circuit breaker | Prazo | Nunca abre |
| Retry | Idempotência | Faz duas vezes |
| Outbox | Inbox | O recado repetido estraga |
| Redundância | Teste da troca | A reserva falha no dia |
| Réplica | Backup | O erro humano se espalha |
| Fallback | Medida de uso | O provisório vira eterno |

## A ordem das camadas

**De fora para dentro**

```fluxo
Plano B
Repetição
Disjuntor
Vagas
Prazo
A chamada
```

## Dez perguntas antes de publicar

1. Toda chamada para fora tem prazo?
2. O prazo de dentro é menor que o de fora?
3. Só um andar repete?
4. O que se repete pode ser feito duas vezes sem estrago?
5. Cada enfeite pode sumir sem levar a página?
6. A fila tem tamanho máximo?
7. A DLQ tem alarme e dono?
8. O serviço termina o que começou ao ser desligado?
9. O backup foi restaurado neste mês?
10. Alguém já desligou cada peça de propósito?

> [!sim] Use em revisão de código
>
> Em toda chamada nova para fora, pergunte só as quatro primeiras. Leva um minuto.

> [!nao] Marcar tudo de uma vez
>
> Escolha a peça que mais derruba e resolva nela. Dez itens pela metade protegem menos que dois inteiros.

> [!atencao] E o próximo módulo
>
> Com o sistema de pé, dá para mudá-lo sem parar. É o assunto de [Migração e modernização](/conceitos/introducao-a-migracao-de-sistemas).
