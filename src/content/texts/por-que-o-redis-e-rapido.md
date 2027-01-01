> [!definicao]
>
> A velocidade do Redis vem de **quatro escolhas somadas**: guardar na memória, usar a estrutura certa para cada tipo, executar sem trancas e falar pouco na rede. Nenhuma delas é mágica, e entender cada uma mostra como não estragá-la.

> [!analogia] Por que a Ana responde tão rápido
>
> O quadro está **ao lado dela** (memória). As mais pedidas já estão **em ordem** (estrutura certa). **Só ela** escreve (sem trancas). E os pedidos chegam em **frases curtas**: "mesa 4, calabresa" (protocolo). O que demora é o garçom **andar** da mesa ao balcão. Essa caminhada é a rede.

```animacao
caminhada-do-garcom-redis
```

## Medindo

O `redis-benchmark` vem junto com o Redis e faz milhares de pedidos para medir. Aqui, 100 mil `SET` e 100 mil `GET`, com 50 clientes:

```bash
redis-benchmark -t set,get -n 100000 --csv | cut -d, -f1,2,5,7
```

```text saída
"test","rps","p50_latency_ms","p99_latency_ms"
"SET","174520.06","0.135","0.487"
"GET","182815.36","0.135","0.479"
```

As colunas são: o teste, pedidos por segundo e, em milissegundos, a resposta do meio (p50) e a dos 1% mais lentos (p99). O número muda a cada máquina; o que importa é a ordem de grandeza.

## A caminhada domina

Agora a prova da rede. Mil pedidos, **um por viagem**, e depois os mesmos mil **em uma viagem só**:

```js viagens.js
import { createClient } from 'redis'

const redis = await createClient({ url: process.env.REDIS_URL }).connect()

async function medir(nome, tarefa) {
  const inicio = performance.now()
  await tarefa()
  console.log(nome, Math.round(performance.now() - inicio), 'ms')
}

await medir('Um por viagem:', async () => {
  for (let i = 0; i < 1000; i++) await redis.set(`mesa:${i}`, 'aberta')
})

await medir('Todos juntos: ', async () => {
  const pedidos = []
  for (let i = 0; i < 1000; i++) pedidos.push(redis.set(`mesa:${i}`, 'aberta'))
  await Promise.all(pedidos)
})

redis.close()
```

O resultado:

```text saída
Um por viagem: 136 ms
Todos juntos:  3 ms
```

O trabalho do Redis foi **o mesmo**. Mudou o número de caminhadas. Essa técnica se chama *pipelining*.

## As quatro escolhas

| Escolha | O que evita | Como você estraga |
| --- | --- | --- |
| Memória | Esperar o disco | Deixando a máquina sem memória livre |
| Estrutura certa | Procurar item por item | Guardando tudo como um texto gigante |
| Uma fila | Trancas | Mandando comandos que varrem tudo |
| Protocolo curto | Tradução demorada | Uma viagem para cada coisinha |

## A estrutura certa, na prática

Um ranking com 100 mil nomes. Pedir o primeiro lugar não exige ler os outros 99.999:

```text conversa
> EVAL "for i=1,100000 do redis.call('ZADD','placar',i,'jogador:'..i) end return 'pronto'" 0
"pronto"
> ZRANGE placar 0 0 REV WITHSCORES
1) "jogador:100000"
2) "100000"
```

```bash
redis-cli INFO commandstats | grep cmdstat_zrange
```

```text saída
cmdstat_zrange:calls=1,usec=8,usec_per_call=8.00,rejected_calls=0,failed_calls=0
```

Poucos microssegundos, porque a lista já está ordenada.

> [!atencao] Rápido não é infinito
>
> O Redis responde em microssegundos, mas o seu programa sente a rede: perto de 0,2 a 1 milissegundo na mesma região, dezenas de milissegundos entre países. Deixe o Redis perto de quem o usa.
