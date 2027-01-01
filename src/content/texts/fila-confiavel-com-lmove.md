> [!definicao]
>
> `LMOVE` tira um item de uma lista e coloca em outra **em uma ordem só**. Com ele, uma tarefa nunca fica "no ar": ou está na **fila**, ou está em **andamento**. Se o programa cair, ela ainda está anotada em algum lugar.

> [!analogia] A comanda vai para o varal
>
> Quando o Caio **arranca** a comanda do espeto e a põe no bolso, e o bolso vai embora com ele, o pedido sumiu. Então a regra mudou: a comanda sai do espeto e vai para o **varal em cima do forno**, à vista de todos. Pizza pronta? Aí sim, rasga. No fim da noite, o que sobrou no varal é pizza que alguém não terminou.

```animacao
comanda-no-varal-redis
```

## Os três passos

```text conversa
> RPUSH forno "mesa 4" "mesa 7"
(integer) 2
> LMOVE forno varal LEFT RIGHT
"mesa 4"
> LRANGE forno 0 -1
1) "mesa 7"
> LRANGE varal 0 -1
1) "mesa 4"
> LREM varal 1 "mesa 4"
(integer) 1
> LRANGE varal 0 -1
(empty array)
```

1. `LMOVE forno varal LEFT RIGHT`: tire da **esquerda** do forno e ponha à **direita** do varal. Ele devolve o item.
2. Faça o trabalho.
3. `LREM varal 1 "mesa 4"`: terminou, tire do varal.

## Esperar por uma tarefa

`BLMOVE` é igual, mas **dorme** até chegar algo. O último número são os segundos de espera:

```text conversa
Caio> BLMOVE forno varal LEFT RIGHT 5
(esperando…)
Ana> RPUSH forno "mesa 9"
(integer) 1
(Caio recebe)
"mesa 9"
Ana> LRANGE varal 0 -1
1) "mesa 9"
```

Entre sair do forno e chegar ao varal **não existe instante** em que a tarefa não está em lugar nenhum.

## O vigia do varal

E se o Caio cair com uma comanda no varal? Alguém precisa devolver. Para saber **há quanto tempo** ela está lá, anotamos o horário em um sorted set:

```js vigia.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
await redis.flushAll()
const LIMITE = 300

async function pegar() {
  const tarefa = await redis.lMove('forno', 'varal', 'LEFT', 'RIGHT')
  if (tarefa) await redis.zAdd('desde', { score: Date.now(), value: tarefa })
  return tarefa
}
async function terminar(tarefa) {
  await redis.multi().lRem('varal', 1, tarefa).zRem('desde', tarefa).exec()
}
async function vigiar() {
  for (const tarefa of await redis.lRange('varal', 0, -1)) {
    const desde = await redis.zScore('desde', tarefa)
    if (desde === null) await redis.zAdd('desde', { score: Date.now(), value: tarefa })
    else if (Date.now() - desde > LIMITE) {
      await redis.multi().lRem('varal', 1, tarefa).zRem('desde', tarefa).rPush('forno', tarefa).exec()
      console.log('Devolvida ao forno:', tarefa)
    }
  }
}

await redis.rPush('forno', ['mesa 4', 'mesa 7'])
await terminar(await pegar())
await pegar()
console.log('No varal:', await redis.lRange('varal', 0, -1))
await new Promise((ok) => setTimeout(ok, 400))
await vigiar()
console.log('No forno:', await redis.lRange('forno', 0, -1))
redis.close()
```

O resultado:

```text saída
No varal: [ 'mesa 7' ]
Devolvida ao forno: mesa 7
No forno: [ 'mesa 7' ]
```

A mesa 4 foi concluída. A mesa 7 foi pega e esquecida, e o vigia a devolveu.

Repare no detalhe: se o programa cair **entre** o `LMOVE` e a anotação do horário, o vigia encontra a tarefa sem horário e começa a contar dali.

## Várias de uma vez

Desde a versão 8.10, `LMOVEM` move um lote:

```text conversa
> LMOVEM forno varal LEFT RIGHT COUNT 3 BULK
1) "a"
2) "b"
3) "c"
> LRANGE forno 0 -1
1) "d"
2) "e"
> LRANGE varal 0 -1
1) "a"
2) "b"
3) "c"
```

`BULK` mantém a ordem do lote. Com `OBO` (*one by one*), é como se cada um fosse movido separadamente.

## Lista ou stream?

| | Lista com `LMOVE` | Stream com grupo |
| --- | --- | --- |
| Quem pegou o quê | Você controla | O Redis controla |
| Devolver o que ficou parado | Você escreve o vigia | `XAUTOCLAIM` |
| Contar tentativas | Você conta | Já vem pronto |
| Reler o passado | Não | Sim |
| Funciona em versão antiga | `RPOPLPUSH`, desde a 1.2 | Desde a 5 |

Para um sistema novo, o stream dá menos trabalho. Para Node.js, uma biblioteca como o BullMQ traz tentativas, atrasos e painel prontos.

> [!atencao] Duas tarefas iguais se confundem
>
> `LREM varal 1 "mesa 4"` tira a **primeira** igual. Se existem duas comandas idênticas, pode sair a errada. Dê a cada tarefa um código único: `{"id":"8f3a","mesa":4}`.
