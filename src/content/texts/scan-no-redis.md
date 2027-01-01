> [!definicao]
>
> `SCAN` percorre as chaves do Redis **em pedaços**. Cada chamada traz algumas e um **cursor**, um número que diz de onde continuar. Entre um pedaço e outro, o Redis atende os outros clientes.

> [!analogia] Conferir o estoque sem fechar a loja
>
> O Beto quer contar os potes da despensa. Com `KEYS`, ele **fecha a pizzaria** e conta tudo de uma vez. Com `SCAN`, ele conta **uma prateleira**, põe um **marcador**, volta ao balcão, atende dois clientes e continua do marcador. Demora um pouco mais. Ninguém foi embora com fome.

```animacao
uma-prateleira-por-vez-redis
```

## Passo a passo

```text conversa
> SCAN 0
1) "10"
2)  1) "pote:18"
    2) "pote:15"
    3) "pote:25"
    4) "pote:5"
    5) "pote:12"
    6) "pote:10"
    7) "pote:9"
    8) "pote:6"
    9) "pote:20"
   10) "pote:1"
```

A resposta tem duas partes:

1. O **cursor**: o número para usar na próxima chamada.
2. As chaves deste punhado.

Comece com `0`. Chame de novo com o cursor recebido. Quando ele voltar a ser `0`, **acabou**.

```js percorrer.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()

let cursor = '0'
let voltas = 0
const potes = new Set()

do {
  const punhado = await redis.scan(cursor, { MATCH: 'pote:*', COUNT: 10 })
  cursor = punhado.cursor
  voltas++
  for (const chave of punhado.keys) potes.add(chave)
} while (cursor !== '0')

console.log(potes.size, 'potes em', voltas, 'voltas')
redis.close()
```

O resultado:

```text saída
25 potes em 3 voltas
```

Usamos um `Set` porque a mesma chave **pode aparecer duas vezes**, quando o Redis reorganiza a memória no meio do caminho.

Os clientes trazem isso pronto. No Node.js:

```js iterador.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()

let total = 0
for await (const punhado of redis.scanIterator({ MATCH: 'pote:*' })) total += punhado.length
console.log('Achei', total)
redis.close()
```

O resultado:

```text saída
Achei 25
```

## As opções

| Opção | O que faz |
| --- | --- |
| `MATCH pote:*` | Mostra só os nomes que combinam |
| `COUNT 100` | Olha por volta de 100 por vez; o padrão é 10 |
| `TYPE hash` | Só chaves desse tipo |

Os sinais do `MATCH`: `*` é qualquer coisa, `?` é uma letra, `[ab]` é uma ou outra.

## O punhado vazio

O filtro é aplicado **depois** de olhar. Se, das dez olhadas, nenhuma combina, vem uma lista vazia, e **ainda não acabou**:

```text conversa
> SCAN 0 MATCH tampa:* COUNT 10
1) "768"
2) (empty array)
```

Só o cursor `0` diz que terminou. Parar na primeira lista vazia é o erro mais comum.

## Direto no terminal

```bash
redis-cli --scan --pattern 'tampa:*'
redis-cli --scan --pattern 'pote:*' | wc -l
```

```text saída
tampa:1
2000
```

O `redis-cli` cuida do cursor para você.

## Dentro de uma coleção

`HSCAN`, `SSCAN` e `ZSCAN` percorrem **uma** chave grande, em vez de pedir tudo:

```text conversa
> HSCAN cliente:7 0 MATCH b*
1) "0"
2) 1) "bairro"
   2) "Lapa"
> HSCAN cliente:7 0 NOVALUES
1) "0"
2) 1) "nome"
   2) "bairro"
   3) "pontos"
```

Coleções pequenas voltam inteiras na primeira vez, com cursor `0`, seja qual for o `COUNT`.

## O que é garantido

- Uma chave que existia **do começo ao fim** aparece com certeza.
- Uma chave criada ou apagada **no meio** pode aparecer ou não.

> [!atencao] SCAN não é busca
>
> Ele continua olhando **todas** as chaves, só que em parcelas. Se o seu programa usa `SCAN … MATCH` para atender cada usuário, falta um índice: guarde os nomes em um set ou use a [busca](/conceitos/ft-search-no-redis). Deixe o `SCAN` para manutenção.
