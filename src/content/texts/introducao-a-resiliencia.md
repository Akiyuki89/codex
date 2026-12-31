> [!definicao]
>
> **Resiliência** é a capacidade de um sistema continuar atendendo, mesmo que pior, quando uma parte dele falha. **Tolerância a falhas** é a mesma ideia levada ao limite: a falha acontece e quem usa nem percebe.

> [!analogia] O circo e a rede
>
> O trapezista treina anos para não cair. Mesmo assim, há uma **rede** embaixo. A rede não torna o trapezista melhor. Ela muda o **preço da queda**: em vez de um enterro, um susto e um aplauso.

```animacao
circo-e-a-rede-arq
```

## Por que não basta fazer tudo bem feito

Um site de marmitas precisa de sete peças para fechar um pedido: banco, pagamento, frete, estoque, e-mail, mapa e login. Cada uma funciona 99,5% do tempo, o que parece ótimo. E as sete juntas?

```js conta.mjs
const cada = 0.995;
for (const pecas of [1, 3, 7, 30]) {
  const juntas = cada ** pecas;
  const horasForaPorMes = (1 - juntas) * 30 * 24;
  console.log(`${pecas} peças: ${(juntas * 100).toFixed(1)}% do tempo no ar, ${horasForaPorMes.toFixed(0)} h por mês com problema`);
}
```

O resultado:

```text saída
1 peças: 99.5% do tempo no ar, 4 h por mês com problema
3 peças: 98.5% do tempo no ar, 11 h por mês com problema
7 peças: 96.6% do tempo no ar, 25 h por mês com problema
30 peças: 86.0% do tempo no ar, 101 h por mês com problema
```

Ninguém trabalhou mal. É só multiplicação: se **todas** são obrigatórias, os defeitos se somam. Por isso, a pergunta útil troca de lugar. Sai "como faço para nunca falhar?" e entra "o que acontece **quando** falhar?".

## Um caminho em seis perguntas

| Pergunta | Quem responde |
| --- | --- |
| Quanto tempo eu espero? | [Prazo](/conceitos/timeout-na-arquitetura) |
| Vale tentar de novo? | [Retry com backoff](/conceitos/retry-com-backoff) |
| Já não chega de insistir? | [Circuit breaker](/conceitos/circuit-breaker) |
| O estrago pode ficar em um canto só? | [Bulkhead](/conceitos/bulkhead-isolation) |
| O que eu mostro no lugar? | [Degradação elegante](/conceitos/graceful-degradation) |
| O que não pode se perder? | [Outbox](/conceitos/outbox-pattern) e [fila de cartas mortas](/conceitos/dead-letter-queues) |

O resto deste módulo é uma volta por essas perguntas, sempre com o mesmo site de marmitas.

## O que é obrigatório e o que é enfeite

Antes de qualquer código, faça uma lista com a equipe:

```ramos
Sem esta peça, dá para vender?
Pagamento -> Não: é obrigatória, merece cópia e plano B
Cálculo do frete -> Dá, com um valor fixo por bairro
Avaliações dos pratos -> Dá, escondendo o quadro
E-mail de confirmação -> Dá, mandando mais tarde
```

Boa parte das quedas grandes nasce aqui: uma peça de **enfeite** foi ligada como se fosse obrigatória, e derrubou a venda.

> [!sim] Escreva a frase do dia ruim
>
> Para cada peça, complete: "se ela cair, a pessoa vai ver ____". Se ninguém sabe completar, você achou o próximo trabalho.

> [!nao] Resiliência só depois
>
> Ligar proteção com o sistema no chão é trocar o pneu com o carro andando. O prazo e o plano B nascem junto com a chamada.

> [!atencao] Proteção também falha
>
> Um retry mal feito derruba mais que a falha original. Cada artigo daqui mostra a proteção **e** o jeito de ela virar problema.
