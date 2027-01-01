> [!definicao]
>
> Um **carrinho de compras** é uma lista de produtos com quantidades, que muda o tempo todo e que a maioria das pessoas **abandona**. Isso combina com a memória: é rápido, fica pouco tempo e some sozinho. No Redis, a forma natural é um **hash por cliente**.

> [!analogia] A ficha presa na bandeja
>
> Cada cliente que entra pega uma **bandeja com uma ficha**. A ficha diz: "calabresa: 2, refrigerante: 1". Quer mais uma calabresa? Muda-se **só aquela linha**. Bandeja largada na mesa por dois dias é recolhida. E a ficha **não traz preço**: quem diz o preço é o **caixa**, olhando a tabela do dia.

```animacao
ficha-na-bandeja-redis
```

## As ordens do carrinho

```text conversa
> HINCRBY carrinho:rosa calabresa 2
(integer) 2
> HINCRBY carrinho:rosa refri 1
(integer) 1
> HINCRBY carrinho:rosa calabresa 1
(integer) 3
> HGETALL carrinho:rosa
1) "calabresa"
2) "3"
3) "refri"
4) "1"
> HLEN carrinho:rosa
(integer) 2
> HDEL carrinho:rosa refri
(integer) 1
> EXPIRE carrinho:rosa 172800
(integer) 1
```

| Ação na tela | Ordem |
| --- | --- |
| Adicionar ou aumentar | `HINCRBY carrinho:rosa produto 1` |
| Diminuir | `HINCRBY carrinho:rosa produto -1` |
| Escrever a quantidade | `HSET carrinho:rosa produto 5` |
| Tirar | `HDEL carrinho:rosa produto` |
| Número na bolinha do ícone | `HLEN` (produtos diferentes) |
| Mostrar tudo | `HGETALL` |

O `HINCRBY` é uma ordem inteira. Duas abas abertas somando ao mesmo tempo não perdem item.

## Cuidado: a quantidade pode ficar negativa

```text conversa
> HINCRBY carrinho:rosa refri -1
(integer) 0
> HINCRBY carrinho:rosa refri -1
(integer) -1
> HGETALL carrinho:rosa
1) "refri"
2) "-1"
```

O Redis não sabe que "menos um refrigerante" não existe. Um script confere e apaga a linha quando chega a zero:

```js carrinho.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
await redis.flushAll()

const MUDAR = `
local nova = redis.call('HINCRBY', KEYS[1], ARGV[1], ARGV[2])
if nova <= 0 then redis.call('HDEL', KEYS[1], ARGV[1]) nova = 0 end
redis.call('EXPIRE', KEYS[1], ARGV[3])
return nova`

const mudar = (quem, produto, quanto) =>
  redis.eval(MUDAR, { keys: [`carrinho:${quem}`], arguments: [produto, String(quanto), '172800'] })

console.log('refri +1 →', await mudar('rosa', 'refri', 1))
console.log('refri -1 →', await mudar('rosa', 'refri', -1))
console.log('refri -1 →', await mudar('rosa', 'refri', -1))
console.log('existe?', await redis.exists('carrinho:rosa'))
redis.close()
```

O resultado:

```text saída
refri +1 → 1
refri -1 → 0
refri -1 → 0
existe? 0
```

Quando a última linha sai, o hash vazio some sozinho.

## O visitante que entra na conta

Antes de entrar, a pessoa já pôs coisas em um carrinho de visitante. Ao entrar, os dois precisam virar **um**:

```js juntar.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
await redis.flushAll()
await redis.hSet('carrinho:visitante-9f2', { calabresa: 1, agua: 2 })
await redis.hSet('carrinho:rosa', { calabresa: 1 })

const JUNTAR = `
local itens = redis.call('HGETALL', KEYS[1])
for i = 1, #itens, 2 do redis.call('HINCRBY', KEYS[2], itens[i], itens[i + 1]) end
redis.call('DEL', KEYS[1])
return #itens / 2`

const opcoes = { keys: ['carrinho:visitante-9f2', 'carrinho:rosa'] }
console.log('Linhas juntadas:', await redis.eval(JUNTAR, opcoes))
console.log('Se repetir:', await redis.eval(JUNTAR, opcoes))
console.log({ ...(await redis.hGetAll('carrinho:rosa')) })
redis.close()
```

O resultado:

```text saída
Linhas juntadas: 2
Se repetir: 0
{ calabresa: '2', agua: '2' }
```

O carrinho do visitante é apagado **na mesma ordem**. Se a pessoa clicar duas vezes em "entrar", nada é somado de novo.

## Fechar o pedido

**Ao clicar em comprar**

```fluxo
Ler o carrinho | HGETALL
Buscar os preços no banco | Nunca usar preço vindo da tela
Conferir o estoque | No banco, dentro da transação
Gravar o pedido no banco | Aqui ele passa a ser para valer
Apagar o carrinho | DEL, só depois de gravar
```

Apagar **antes** de gravar perderia o carrinho se o banco falhasse. E para o clique duplo em "comprar" não virar dois pedidos, use uma [chave de idempotência](/conceitos/chave-de-idempotencia-no-redis).

## Quanto tempo guardar

Renove o prazo a cada mexida, como no script: quem volta encontra tudo. Dois dias servem para visitante; para quem tem conta, trinta dias é comum.

> [!nao] O carrinho pode sumir?
>
> Pode: uma queda do servidor, sem gravação em disco, leva os carrinhos. Muitas lojas aceitam. Se para a sua um carrinho perdido é venda perdida, ligue o AOF, ou guarde o carrinho de quem tem conta também no banco.

> [!atencao] O preço não mora no carrinho
>
> Se você guardar o preço junto, a pessoa pode fechar hoje pelo valor da semana passada, ou alguém pode mandar um valor inventado. No carrinho ficam **produto e quantidade**. O preço vem do banco, na hora de cobrar.
