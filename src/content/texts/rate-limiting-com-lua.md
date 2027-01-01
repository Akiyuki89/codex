> [!definicao]
>
> **Rate limiting** é **limitar quantos pedidos** alguém faz em um período: "5 tentativas de senha por minuto", "100 buscas por hora". Passou disso, o servidor responde `429 Too Many Requests` e não trabalha. Como todos os servidores do site precisam ver **a mesma conta**, ela mora no Redis.

> [!analogia] O barman e as fichas
>
> No dia da promoção, o Beto dá a cada cliente **5 fichas de refil**. Cada refil gasta uma. De minuto em minuto, **uma ficha volta** para o bolso, até o limite de cinco. Quem bebe com calma nunca percebe. Quem pede vinte de uma vez ouve: "**calma, espera um pouco**". E a fila dos outros anda.

```animacao
fichas-de-refil-redis
```

## Por que Lua

A conta tem passos: **ler** quanto já foi, **comparar**, **somar** e **pôr o prazo**. Se dois pedidos chegam juntos, os dois leem "4 de 5" e os dois passam. Dentro de um script, ninguém entra no meio.

## 1. Janela fixa

"Até 3 por janela de 1 segundo." Um contador com prazo:

```lua janela-fixa.lua
local usados = redis.call('INCR', KEYS[1])
if usados == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[2]) end
if usados > tonumber(ARGV[1]) then
  return { 0, redis.call('PTTL', KEYS[1]) }
end
return { 1, tonumber(ARGV[1]) - usados }
```

Devolve se pode e, se não pode, **em quantos milissegundos** tentar de novo.

O defeito está na **virada**: 3 pedidos no último instante de uma janela e 3 no primeiro da outra são **6 quase juntos**.

## 2. Janela deslizante

Guarda a **hora de cada pedido** e conta os do último período, a partir de agora:

```lua janela-deslizante.lua
local t = redis.call('TIME')
local agora = t[1] * 1000 + math.floor(t[2] / 1000)
local janela = tonumber(ARGV[2])
redis.call('ZREMRANGEBYSCORE', KEYS[1], 0, agora - janela)
if redis.call('ZCARD', KEYS[1]) >= tonumber(ARGV[1]) then
  local antigo = redis.call('ZRANGE', KEYS[1], 0, 0, 'WITHSCORES')
  return { 0, antigo[2] + janela - agora }
end
redis.call('ZADD', KEYS[1], agora, t[1] .. '-' .. t[2])
redis.call('PEXPIRE', KEYS[1], janela)
return { 1, tonumber(ARGV[1]) - redis.call('ZCARD', KEYS[1]) }
```

É exata. Em troca, guarda uma linha por pedido: bom para limites pequenos, como tentativas de senha.

Usamos `TIME`, o relógio **do Redis**. Assim, servidores com relógios diferentes fazem a mesma conta.

## 3. Balde de fichas

É a história do refil. Permite uma **rajada** e depois um **ritmo**:

```lua balde.lua
local t = redis.call('TIME')
local agora = t[1] + t[2] / 1000000
local maximo, por_segundo = tonumber(ARGV[1]), tonumber(ARGV[2])
local b = redis.call('HMGET', KEYS[1], 'fichas', 'hora')
local fichas = tonumber(b[1]) or maximo
fichas = math.min(maximo, fichas + (agora - (tonumber(b[2]) or agora)) * por_segundo)
local pode = fichas >= 1
if pode then fichas = fichas - 1 end
redis.call('HSET', KEYS[1], 'fichas', tostring(fichas), 'hora', string.format('%.6f', agora))
redis.call('EXPIRE', KEYS[1], math.ceil(maximo / por_segundo) + 1)
if pode then return { 1, math.floor(fichas) } end
return { 0, math.ceil((1 - fichas) / por_segundo * 1000) }
```

Ninguém precisa repor as fichas: a conta é feita **na hora do pedido**, pelo tempo que passou. Gasta só dois campos por cliente.

## Os três, lado a lado

Três pedidos no fim de um segundo e três no começo do seguinte:

```js comparar.js
import { createClient } from 'redis'
import { readFileSync } from 'node:fs'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
const lua = (nome) => readFileSync(`${nome}.lua`, 'utf8')

async function provar(nome, arquivo, segundoArgumento) {
  const script = lua(arquivo)
  const pedir = async () => {
    const [pode] = await redis.eval(script, { keys: [`limite:${arquivo}`], arguments: ['3', segundoArgumento] })
    return pode ? 'sim' : 'não'
  }
  const linha = [await pedir()]
  await esperar(850)
  linha.push(await pedir(), await pedir())
  await esperar(200)
  linha.push('|', await pedir(), await pedir(), await pedir())
  console.log(nome.padEnd(18), linha.join(' '))
}

await provar('janela fixa', 'janela-fixa', '1000')
await provar('janela deslizante', 'janela-deslizante', '1000')
await provar('balde de fichas', 'balde', '1')
redis.destroy()
```

O resultado:

```text saída
janela fixa        sim sim sim | sim sim sim
janela deslizante  sim sim sim | sim não não
balde de fichas    sim sim sim | sim não não
```

A barra marca a virada. Na janela fixa, passaram **cinco** em cerca de 200 milissegundos, com limite de três. A deslizante e o balde seguraram.

## Sem Lua: INCREX

O Redis **8.8** trouxe um comando que é a janela fixa inteira:

```text conversa
> INCREX limite:rosa UBOUND 3 EX 60 ENX
1) (integer) 1
2) (integer) 1
> INCREX limite:rosa UBOUND 3 EX 60 ENX
1) (integer) 2
2) (integer) 1
> INCREX limite:rosa UBOUND 3 EX 60 ENX
1) (integer) 3
2) (integer) 1
> INCREX limite:rosa UBOUND 3 EX 60 ENX
1) (integer) 3
2) (integer) 0
> TTL limite:rosa
(integer) 60
```

`UBOUND` é o teto. `EX 60 ENX` põe o prazo só na primeira vez. A resposta traz o total e **quanto foi somado**: quando o segundo número é `0`, não pode.

## Qual usar

| | Janela fixa | Deslizante | Balde |
| --- | --- | --- | --- |
| Exatidão | Até o dobro na virada | Exata | Exata no ritmo |
| Memória por cliente | Mínima | Uma linha por pedido | Mínima |
| Rajada permitida | Sem querer | Não | Sim, na medida que você quiser |
| Bom para | Limites largos | Senha, código por SMS | APIs |

## Por quem contar

- **Login**: pela **conta** e, com limite maior, pelo endereço de rede. Só pelo endereço, um escritório inteiro é barrado; só pela conta, alguém tranca a conta de outro de propósito.
- **API**: pela chave do cliente.
- **Página aberta**: pelo endereço, com limite folgado.

Na resposta `429`, mande o cabeçalho `Retry-After` com o tempo que o script devolveu. Programas educados o respeitam.

> [!atencao] E se o Redis cair?
>
> Decida antes. **Deixar passar** mantém o site no ar sem proteção; **barrar** protege e derruba o site junto. Para busca, costuma-se deixar passar. Para tentativa de senha, barrar ou usar um limite local em cada servidor. O que não pode é descobrir a resposta no dia.
