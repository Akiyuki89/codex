> [!definicao]
>
> **Chave quente** (*hot key*) é a que **todo mundo lê ou escreve** ao mesmo tempo. **Chave gigante** (*big key*) é a que guarda **coisa demais**. Uma cansa pela quantidade de pedidos; a outra, pelo tamanho de cada pedido.

> [!analogia] O preço da promoção e a comanda de festa
>
> Em dia de promoção, **mil pessoas por minuto** perguntam a mesma coisa: "quanto está a calabresa?". A resposta é curta, mas a Ana só faz isso: é a **chave quente**. Em outro dia, alguém pede a **comanda da festa**, com cinco mil itens, e pede que ela leia em voz alta. Uma pessoa só, e a fila para: é a **chave gigante**.

```animacao
quente-e-gigante-redis
```

## Achar as quentes

Desde a versão 8.6, o `HOTKEYS` mede por um tempo e mostra as campeãs. Aqui simulamos uma noite em que `promo` é a estrela:

```text conversa
> HOTKEYS START METRICS 2 CPU NET
OK
```

```bash
redis-cli HOTKEYS GET | grep -A4 'by-cpu-time-us'
redis-cli HOTKEYS STOP
```

```text saída
by-cpu-time-us
promo
404
visitas
34
OK
```

O número ao lado de cada chave é o tempo de processador gasto com ela, em microssegundos. Há outra lista, por bytes de rede.

Em versões anteriores, existe o `redis-cli --hotkeys`, que só funciona com uma política de memória LFU.

## Achar as gigantes

Um Redis com 50 mesas e uma comanda de festa com 5 mil itens:

```bash
redis-cli --bigkeys | grep -E '^Biggest|^[0-9]'
redis-cli --memkeys | grep -E 'Biggest'
```

```text saída
Biggest   list found "comanda:festa" has 5000 items
Biggest string found "mesa:15" has 4 bytes
1 lists with 5000 items (01.96% of keys, avg size 5000.00)
0 hashs with 0 fields (00.00% of keys, avg size 0.00)
0 streams with 0 entries (00.00% of keys, avg size 0.00)
50 strings with 200 bytes (98.04% of keys, avg size 4.00)
0 sets with 0 members (00.00% of keys, avg size 0.00)
0 zsets with 0 members (00.00% of keys, avg size 0.00)
[00.00%] Biggest string found so far "mesa:15" with 40 bytes
[41.18%] Biggest list   found so far "comanda:festa" with 89490 bytes
Biggest   list found "comanda:festa" has 89490 bytes
Biggest string found "mesa:15" has 40 bytes
```

`--bigkeys` conta **itens**; `--memkeys` conta **bytes**. Os dois percorrem com `SCAN`, sem travar.

## Curar a quente

| Saída | Como |
| --- | --- |
| Cópia no cliente | O programa guarda por alguns segundos, com [client tracking](/conceitos/client-tracking-no-redis) |
| Cópias com nomes diferentes | `promo:1` a `promo:5`; cada leitor sorteia uma |
| Ler das réplicas | Espalha a leitura em mais máquinas |
| Contador dividido | `visitas:0` a `visitas:9`; some tudo na hora de ler |

O contador dividido, na prática:

```js dividido.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
const PARTES = 10
const nomes = Array.from({ length: PARTES }, (_, i) => `visitas:${i}`)

for (let i = 0; i < 1000; i++) await redis.incr(nomes[Math.floor(Math.random() * PARTES)])

const partes = await redis.mGet(nomes)
console.log('Partes:', partes.join(' '))
console.log('Total: ', partes.reduce((soma, n) => soma + Number(n), 0))
redis.close()
```

O resultado:

```text saída
Partes: 107 93 95 102 85 77 111 118 104 108
Total:  1000
```

Em **um** servidor isso não muda nada, pois a fila é a mesma. Faz diferença no cluster, em que cada parte cai em um nó.

## Curar a gigante

| Problema | Saída |
| --- | --- |
| Hash com um milhão de campos | Dividir por faixa: `clientes:0`, `clientes:1`… |
| Lista que só cresce | `LTRIM`, ou stream com `MAXLEN` |
| Texto de 20 MB | Guardar em um serviço de arquivos, ou em pedaços |
| Precisa apagar | `UNLINK`, e não `DEL` |
| Precisa ler | `HSCAN`, `LRANGE` com página, nunca tudo |

> [!atencao] Qual é o limite?
>
> Não há número oficial. Como ponto de partida, desconfie de textos acima de **100 KB** e de coleções acima de **10 mil itens**. O que decide é o tempo do comando mais lento que alguém roda nela.
