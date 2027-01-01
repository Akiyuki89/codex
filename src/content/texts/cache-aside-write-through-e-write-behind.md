> [!definicao]
>
> Uma **estratégia de cache** responde a duas perguntas: **quem põe** o dado no Redis, e **em que ordem** se grava no Redis e no banco. As três mais comuns são **cache-aside**, **write-through** e **write-behind**.

> [!analogia] O quadro e o livro-caixa
>
> Há um quadro no balcão e um livro nos fundos. **Cache-aside**: a Ana olha o quadro; se não está lá, vai ao livro e **copia** para a próxima vez. **Write-through**: cada mudança é escrita **nos dois** antes de responder. **Write-behind**: ela escreve só no quadro e **passa a limpo no fim do turno**. Rápido, até o dia em que alguém apaga o quadro antes.

```animacao
tres-combinados-redis
```

## Cache-aside, na prática

Um banco de mentira, que demora 200 milissegundos, mostra a diferença:

```js aside.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()

const livro = { calabresa: 42, atum: 48 }
const lerDoLivro = (sabor) => new Promise((ok) => setTimeout(() => ok(livro[sabor]), 200))

async function preco(sabor) {
  const guardado = await redis.get(`preco:${sabor}`)
  if (guardado !== null) return { valor: Number(guardado), de: 'quadro' }

  const valor = await lerDoLivro(sabor)
  await redis.set(`preco:${sabor}`, valor, { EX: 300 })
  return { valor, de: 'livro' }
}

for (let i = 0; i < 3; i++) {
  const inicio = performance.now()
  const r = await preco('calabresa')
  console.log(r.valor, 'do', r.de, 'em', Math.round(performance.now() - inicio), 'ms')
}
redis.close()
```

O resultado:

```text saída
42 do livro em 203 ms
42 do quadro em 1 ms
42 do quadro em 0 ms
```

Só a primeira pessoa esperou. Três decisões importam ali:

1. **Olhar o Redis primeiro.**
2. **Guardar com prazo** (`EX: 300`). Se algo der errado, o engano dura cinco minutos, e não para sempre.
3. **Distinguir `null` de zero.** Um preço 0 é um valor; `null` é "não está lá".

E na hora de mudar o preço? Grave no **livro** e **apague** do quadro. A próxima leitura copia o novo.

## Write-through: nos dois, sempre

**Mudar um preço**

```fluxo
Gravar no livro | O banco confirma
Gravar no quadro | O Redis confirma
Responder | Os dois estão iguais
```

O quadro está sempre fresco, e até a primeira leitura é rápida. O preço: gravar demora mais, e o quadro se enche de coisas que talvez ninguém leia.

## Write-behind: depois eu passo a limpo

**Somar uma curtida**

```fluxo
Gravar no quadro | Responde na hora
Anotar na fila | O que falta passar
Um ajudante grava no livro | De tempos em tempos, em lote
```

Mil curtidas viram **uma** gravação no banco. É muito rápido. Mas, entre o quadro e o livro, o dado existe **só na memória**. Se o Redis cair, o que não foi passado a limpo pode sumir.

## Lado a lado

| | Cache-aside | Write-through | Write-behind |
| --- | --- | --- | --- |
| Ler a primeira vez | Lento | Rápido | Rápido |
| Gravar | Normal | Mais lento | Muito rápido |
| Dado velho no quadro | Possível, até o prazo | Raro | Não |
| Risco de perder | Nenhum | Nenhum | **Sim** |
| Se o Redis cair | O sistema fica lento | Precisa decidir o que fazer | Perde o que estava na fila |
| Bom para | Quase tudo | Dados lidos logo após gravar | Contadores, telemetria |

Há também o **read-through**: é o cache-aside feito por uma biblioteca, no lugar do seu código.

> [!atencao] O Redis caiu, e agora?
>
> No cache-aside, trate o erro do Redis como "não achei" e vá ao banco. Uma falha no **quadro** não pode fechar a pizzaria. Mas ponha um limite: se todos forem ao livro ao mesmo tempo, quem cai é o banco.
