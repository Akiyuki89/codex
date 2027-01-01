> [!definicao]
>
> O principal responde `OK` **antes** de a réplica receber a mudança. Se ele morrer nesse instante, a escrita some. **`WAIT`** diz: "antes de eu seguir, espere a mudança **chegar às réplicas**". **`WAITAOF`** vai além: "espere ela estar **no disco**".

> [!analogia] "Copiou aí?"
>
> A Ana anota um pedido grande no quadro. Em vez de dizer logo "anotado", ela grita para o salão dos fundos: "**copiou aí?**". Espera até ouvir "**copiei!**" e só então confirma ao cliente. Se ninguém responder em alguns segundos, ela não trava: avisa que **só o quadro dela** tem o pedido, e o cliente decide.

```animacao
copiou-ai-redis
```

## WAIT

Um principal (6380) e duas réplicas:

```text conversa
> SET pedido:812 "festa, 30 pizzas"
OK
> WAIT 2 1000
(integer) 2
> WAIT 3 200
(integer) 2
```

- `WAIT 2 1000`: "espere **2** réplicas, no máximo **1.000** milissegundos". Respondeu 2.
- `WAIT 3 200`: só há duas. Esperou o tempo todo e respondeu **2**. Não é um erro.

**Quem decide é você**: se voltou menos que o pedido, avise, tente de novo ou registre.

`WAIT` fala das escritas **desta conexão**. Em um pool de conexões, mande a escrita e o `WAIT` pela mesma.

## Quanto custa esperar

```js custo.js
import { createClient } from 'redis'
const r = await createClient({ url: 'redis://127.0.0.1:6380' }).connect()
async function medir(nome, tarefa) {
  const t = performance.now()
  for (let i = 0; i < 500; i++) await tarefa(i)
  console.log(nome.padEnd(14), ((performance.now() - t) / 500).toFixed(2), 'ms por escrita')
}
await medir('sem esperar', (i) => r.set('a:' + i, 'x'))
await medir('com WAIT 1', async (i) => { await r.set('b:' + i, 'x'); await r.wait(1, 1000) })
await medir('com WAIT 2', async (i) => { await r.set('c:' + i, 'x'); await r.wait(2, 1000) })
r.destroy()
```

O resultado:

```text saída
sem esperar    0.20 ms por escrita
com WAIT 1     0.35 ms por escrita
com WAIT 2     0.35 ms por escrita
```

Aqui tudo está na mesma máquina. Com réplicas em outro prédio, some o tempo de ir e voltar pela rede. Agrupe: dez escritas e **um** `WAIT` no fim valem para as dez.

## WAITAOF

Chegar à memória da réplica é uma coisa; estar no **disco** é outra. Desde a 7.2:

```text conversa
> CONFIG SET appendonly yes
OK
> SET pedido:813 "casamento"
OK
> WAITAOF 1 0 2000
1) (integer) 1
2) (integer) 0
> WAITAOF 1 2 200
1) (integer) 1
2) (integer) 0
```

`WAITAOF 1 0 2000`: "**1** disco daqui, **0** réplicas, até 2 segundos". A resposta são **dois números**: quantos discos locais e quantas réplicas confirmaram. Com `everysec`, pode levar até um segundo.

Na segunda, pedimos duas réplicas com a gravação no disco. Elas estão sem AOF, então a resposta traz zero no segundo número.

| Pergunta | Comando |
| --- | --- |
| Chegou à memória de outra máquina? | `WAIT 1 1000` |
| Está no meu disco? | `WAITAOF 1 0 1000` |
| Está no disco de outra máquina? | `WAITAOF 0 1 1000` |

## Recusar quando faltam réplicas

`WAIT` é pedido pelo cliente. Há também uma regra do **servidor**:

```text conversa
> CONFIG SET min-replicas-to-write 3
OK
> SET pedido:814 "aniversário"
(error) NOREPLICAS Not enough good replicas to write.
> CONFIG SET min-replicas-to-write 0
OK
```

"Se eu não enxergar ao menos 3 réplicas em dia, **não aceito escritas**." Serve para o principal que ficou **isolado** na rede: em vez de aceitar pedidos que vão se perder, ele recusa. `min-replicas-max-lag` (10 segundos) diz o que é "em dia".

## O que isso não garante

O Redis **não vira** um banco com cópia síncrona:

- Se o `WAIT` devolveu 0, a escrita **já valeu** no principal. Não há como desfazer.
- Numa troca de principal, pode ser escolhida justo a réplica que não confirmou.
- Uma partição de rede pode deixar dois principais por alguns segundos.

> [!atencao] Não espere em tudo
>
> Pôr `WAIT` em cada escrita joga fora a velocidade e dá uma sensação falsa de segurança. Use em poucas operações que doem se sumirem: uma trava, um pedido. Se a perda é inaceitável, o lugar do dado é um banco com transações.
