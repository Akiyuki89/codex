> [!definicao]
>
> No cluster, você pode bater em **qualquer** nó. Se a gaveta não for dele, ele responde com um endereço, e **você** vai até lá. Há dois recados: **`MOVED`**, "mudou de vez", e **`ASK`**, "pergunte lá **só desta vez**".

> [!analogia] Placa na porta ou bilhete
>
> Você vai à loja do João, e há uma **placa**: "**mudamos para a rua de cima**". Você anota na agenda e nunca mais vem aqui. Isso é `MOVED`. Outro dia, a loja está **no meio da mudança**: metade das caixas já foi. O João diz: "**este item está lá em cima; os outros ainda estão aqui**". Você vai buscar aquele e **não muda a agenda**. Isso é `ASK`.

```animacao
placa-na-porta-redis
```

## MOVED

```text conversa
> GET cliente:8
(error) MOVED 16079 127.0.0.1:7003
```

Lendo: a gaveta **calculada** e o **endereço** de quem cuida dela. Não é uma falha; é uma informação.

O `redis-cli -c` segue o recado e mostra:

```bash
printf 'SET cliente:8 Rosa\nGET cliente:8\n' | redis-cli -c -p 7001
```

```text saída
-> Redirected to slot [16079] located at 127.0.0.1:7003
OK
Rosa
```

## O cliente que aprende

Se o cliente fosse redirecionado sempre, cada ordem custaria **duas viagens**. Por isso, ao conectar, ele pede o mapa inteiro com `CLUSTER SLOTS` ou `CLUSTER SHARDS`, faz a conta da gaveta **do lado dele** e vai direto. Um `MOVED` só aparece quando o mapa mudou, e aí ele pede de novo.

```js contar.js
import { createCluster } from 'redis'
const cluster = await createCluster({ rootNodes: [{ url: 'redis://127.0.0.1:7001' }] }).connect()
for (let i = 0; i < 1000; i++) await cluster.set(`mesa:${i}`, 'x')
let desvios = 0
for (const no of cluster.masters) {
  const erros = await (await cluster.nodeClient(no)).info('errorstats')
  desvios += Number(erros.match(/errorstat_MOVED:count=(\d+)/)?.[1] ?? 0)
}
console.log('Mil escritas, desvios:', desvios)
cluster.destroy()
```

O resultado:

```text saída
Mil escritas, desvios: 0
```

`INFO errorstats` conta cada tipo de erro que o servidor devolveu. Muitos `MOVED` ali denunciam um programa usando um **cliente comum** em vez do de cluster.

## ASK

Quando uma gaveta está **mudando de dono**, parte das chaves já foi. Vamos preparar essa situação à mão, com a gaveta da `mesa:4`:

```bash
slot=$(redis-cli -p 7001 CLUSTER KEYSLOT mesa:4)
echo "gaveta $slot"
```

```text saída
gaveta 683
```

O dono atual é avisado de que ela está **saindo** (`MIGRATING`), e o novo, de que está **chegando** (`IMPORTING`). Agora perguntamos ao **dono atual**:

```bash
redis-cli -p $DE GET mesa:4
redis-cli -p $DE GET '{mesa:4}:bebida'
```

```text saída
x
ASK 683 127.0.0.1:7002
```

- A `mesa:4` **ainda está aqui**: ele responde.
- A outra, da mesma gaveta, **não está**: talvez já tenha ido. "Pergunte lá."

Chegando ao novo dono, não adianta pedir direto. Primeiro vem `ASKING`, "**sei que estou de passagem**":

```bash
printf "GET {mesa:4}:bebida\nASKING\nSET {mesa:4}:bebida refri\n" | redis-cli -p $PARA
```

```text saída
MOVED 683 127.0.0.1:7001
OK
OK
```

Sem `ASKING`, o novo dono responde `MOVED` de volta, porque a mudança não acabou. O seu cliente faz tudo isso sozinho.

## Lado a lado

| | `MOVED` | `ASK` |
| --- | --- | --- |
| Quer dizer | A gaveta é de outro nó | Esta chave pode já ter ido |
| Vale por | De agora em diante | Uma pergunta |
| O cliente | Corrige o mapa | Não mexe no mapa |
| Manda `ASKING` antes | Não | Sim |

> [!nao] E o TRYAGAIN?
>
> Durante a mudança, um comando com duas chaves pode achar uma em cada lado. A resposta é `TRYAGAIN`: espere um pouco e repita. Desde o Redis 8.4, a mudança pode ser feita [de uma vez só](/conceitos/mover-slots-no-redis-cluster), sem esse meio-termo.

> [!atencao] O endereço do recado precisa ser alcançável
>
> O cluster responde com o endereço **que ele conhece**. Em Docker ou atrás de um roteador, pode ser um número interno que o seu programa não alcança, e ele fica tentando até desistir. Se o primeiro comando funciona e outros dão tempo esgotado, a causa quase sempre é essa.
