> [!definicao]
>
> Uma operação é **idempotente** quando repeti-la **não muda nada** além da primeira vez. Cobrar um cartão não é: duas cobranças tiram dinheiro duas vezes. A **chave de idempotência** é um código que acompanha o pedido e permite ao servidor dizer: "**este eu já fiz**".

> [!analogia] O número do talão
>
> O Ivo liga e pede uma pizza. A ligação cai. Será que anotaram? Ele liga de novo. Sem cuidado, chegam **duas pizzas**. Mas o Ivo tem um **talão numerado** e diz: "pedido **nº 812**". A Ana olha o quadro: o 812 já está lá. "**Já anotei, sai em 20 minutos**", a mesma resposta da primeira vez. Uma pizza só.

```animacao
numero-do-talao-redis
```

## Por que acontece

- A pessoa clica duas vezes no botão.
- A internet falha **na volta**: o servidor cobrou, e a resposta se perdeu.
- Um programa tem regra de tentar de novo.
- Uma fila entrega a mesma mensagem duas vezes.

Nenhum desses é defeito raro. Todos acontecem toda semana.

## Os três estados

```text conversa
> SET pedido:812 "em-andamento" NX EX 60
OK
> SET pedido:812 "em-andamento" NX EX 60
(nil)
> SET pedido:812 "pronto|pizza 4471" XX EX 86400
OK
> SET pedido:812 "em-andamento" NX EX 60 GET
"pronto|pizza 4471"
```

| Estado | O que o servidor faz |
| --- | --- |
| Nunca visto | Reserva o código e trabalha |
| Em andamento | Responde "aguarde": o primeiro ainda não terminou |
| Pronto | Devolve a **mesma resposta** guardada |

Na última linha, `NX` com `GET` responde tudo em uma ordem: se veio `(nil)`, é novo; se veio um texto, é o estado atual.

## O código inteiro

```js cobrar.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
await redis.flushAll()
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))

let cobrancas = 0
async function cobrarCartao(valor) { cobrancas++; await esperar(150); return { recibo: 4470 + cobrancas, valor } }

async function pagar(codigo, valor) {
  const chave = `pagamento:${codigo}`
  const anterior = await redis.set(chave, 'em-andamento', { NX: true, EX: 60, GET: true })

  if (anterior === 'em-andamento') return { status: 409, aviso: 'já estou processando' }
  if (anterior) return { status: 200, repetido: true, ...JSON.parse(anterior) }

  try {
    const resposta = await cobrarCartao(valor)
    await redis.set(chave, JSON.stringify(resposta), { EX: 86400 })
    return { status: 200, ...resposta }
  } catch (erro) {
    await redis.del(chave)
    throw erro
  }
}

const [a, b] = await Promise.all([pagar('812', 42), pagar('812', 42)])
console.log('Clique 1:', a)
console.log('Clique 2:', b)
console.log('Mais tarde:', await pagar('812', 42))
console.log('Cobranças feitas:', cobrancas)
redis.close()
```

O resultado:

```text saída
Clique 1: { status: 200, recibo: 4471, valor: 42 }
Clique 2: { status: 409, aviso: 'já estou processando' }
Mais tarde: { status: 200, repetido: true, recibo: 4471, valor: 42 }
Cobranças feitas: 1
```

Três tentativas, **uma** cobrança.

## Detalhes que importam

| Detalhe | Por quê |
| --- | --- |
| Quem **pede** cria o código, antes da primeira tentativa | Se o servidor criasse, cada tentativa teria um novo |
| Use um UUID | Ninguém adivinha nem repete por acaso |
| Junte o código com o usuário: `pagamento:rosa:812` | Para ninguém ver a resposta de outro |
| Guarde também um resumo do pedido | Mesmo código com **valor diferente** é erro: recuse |
| Prazo de 24 horas é comum | Cobre as novas tentativas sem encher a memória |

> [!nao] Para mensagens de fila
>
> A mesma ideia, mais curta: `SET visto:<id> 1 NX EX 86400`. Se respondeu `(nil)`, a mensagem é repetida: confirme e siga em frente.

> [!atencao] O Redis pode esquecer
>
> Uma queda logo depois do `SET` pode apagar o código, e a repetição passaria. Se o servidor cai **entre** cobrar e guardar a resposta, ninguém sabe se cobrou. Por isso, para dinheiro, grave o código também no banco, com **restrição única**, e use o código de idempotência do próprio serviço de pagamento.
