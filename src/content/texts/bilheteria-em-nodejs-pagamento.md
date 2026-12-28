> [!definicao]
>
> Uma **chave de idempotência** é um número de protocolo que vai junto com a cobrança. O banco que recebe a mesma chave duas vezes devolve a **mesma resposta** e cobra uma vez só.

> [!analogia] O pedido no balcão barulhento
>
> Você pede um café e não ouve resposta. Será que anotaram? Se pedir de novo, podem vir **dois cafés**. Com uma **senha** na mão, você repete sem medo: “é a senha 42”. O atendente confere e diz que o 42 já está saindo.

```animacao
senha-do-cafe-node
```

## Três respostas possíveis

| O que voltou | O que significa | O que fazemos |
| --- | --- | --- |
| Aprovado | O dinheiro entrou | Vendemos o assento |
| Recusado | O cartão não passou | Liberamos o assento |
| Nada, ou erro 5xx | **Não sabemos** | Perguntamos de novo com a mesma chave |

A terceira linha é a que causa prejuízo. Tratar silêncio como recusa entrega o assento a outra pessoa enquanto a primeira foi cobrada.

## O código

```ts src/infra/pagamento-http.ts
import { setTimeout as esperar } from 'node:timers/promises'
import type { Pagamentos } from '../aplicacao/portas.ts'

export class PagamentoForaDoAr extends Error {}

/** Tenta de novo com espera crescente e para de insistir quando o banco cai. */
export function pagamentoPorHttp(url: string, { tentativas = 3, limite = 1_000, falhasParaAbrir = 5, descanso = 10_000 } = {}): Pagamentos {
  let falhasSeguidas = 0
  let abertoAte = 0

  return {
    async cobrar({ chave, cliente, centavos }) {
      if (Date.now() < abertoAte) throw new PagamentoForaDoAr('Pagamento em pausa, tente daqui a pouco')

      for (let n = 1; ; n++) {
        try {
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'idempotency-key': chave },
            body: JSON.stringify({ cliente, centavos }),
            signal: AbortSignal.timeout(limite),
          })
          if (res.status >= 500) throw new Error(`O banco respondeu ${res.status}`)
          await res.body?.cancel()
          falhasSeguidas = 0
          return res.ok ? 'aprovado' : 'recusado'
        } catch (causa) {
          if (++falhasSeguidas >= falhasParaAbrir) abertoAte = Date.now() + descanso
          if (n === tentativas || Date.now() < abertoAte) throw new PagamentoForaDoAr('O pagamento não respondeu', { cause: causa })
          await esperar(100 * 2 ** n * Math.random())
        }
      }
    },
  }
}
```

São quatro proteções:

1. **Limite de tempo.** `AbortSignal.timeout` desiste depois de um segundo. Sem ele, um banco mudo seguraria a conexão por minutos.
2. **Nova tentativa.** Até três, sempre com a mesma chave.
3. **Espera sorteada.** Mil clientes que falharam juntos não podem voltar juntos. O `Math.random()` espalha o retorno.
4. **Disjuntor.** Cinco falhas seguidas desligam as cobranças por dez segundos. O banco ganha fôlego, e o cliente ouve “tente daqui a pouco” na hora.

## De onde vem a chave

No caso de uso, a chave é o assento mais o instante em que a reserva nasceu:

```ts src/aplicacao/bilheteria.ts
const chave = `${id}:${assento.desde}`
const resposta = await pagamentos.cobrar({ chave, cliente, centavos: PRECO })
```

| Situação | Chave | Efeito |
| --- | --- | --- |
| O cliente clica duas vezes | A mesma | Uma cobrança |
| O servidor cai depois de cobrar e o cliente repete | A mesma | O banco confirma, e o assento é vendido |
| Cartão recusado, assento reservado de novo | Outra | Uma tentativa nova, com outro cartão |

> [!nao] Chave sorteada a cada tentativa
>
> Um `randomUUID()` dentro do laço cria um protocolo novo por pedido. O banco enxerga três compras diferentes e cobra as três.

## O prazo que não vence no meio

Antes de cobrar, o caso de uso chama `segurar`, que garante pelo menos um minuto de reserva. As três tentativas levam no máximo alguns segundos, então o assento não vence enquanto o banco pensa.

> [!atencao] O caso que sobra
>
> Se o servidor cair depois da cobrança e o cliente **nunca mais** voltar, haverá dinheiro sem ingresso. Nenhuma linha deste código resolve isso. Sistemas reais têm uma tarefa de conciliação, que compara o extrato do banco com as vendas e devolve o que sobrou.
