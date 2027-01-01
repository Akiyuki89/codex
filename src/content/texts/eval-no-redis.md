> [!definicao]
>
> `EVAL` manda um **pequeno programa** em Lua para rodar **dentro do Redis**. Do primeiro ao último comando do script, **ninguém mais é atendido**. Assim dá para ler, decidir e gravar em um passo só.

> [!analogia] O recado com instruções
>
> Duda poderia perguntar "tem massa?", esperar, e só então pedir "tira duas". No meio do caminho, alguém leva a massa. Então ela entrega um **recado com instruções**: "olhe a massa; **se** tiver duas, tire e anote; **se não**, escreva faltou". Ana lê e cumpre **sem parar para atender** ninguém.

```animacao
recado-com-instrucoes-redis
```

## A forma do comando

```text
EVAL  "texto do script"  2   estoque:massa entregas:duda   2 pedido:88
                         |   |--------- KEYS ----------|   |-- ARGV -|
                         quantas chaves vêm a seguir
```

```text conversa
> EVAL "return 'oi, ' .. ARGV[1]" 0 Ana
"oi, Ana"
> EVAL "return redis.call('DECRBY', KEYS[1], ARGV[1])" 1 estoque:massa 2
(integer) 3
```

`..` junta textos em Lua. As listas começam no **1**, não no zero. Se Lua é novidade, comece por [Scripts no Redis em Lua](/conceitos/scripts-no-redis-em-lua), que explica a linguagem junto.

## Por que separar KEYS de ARGV

O Redis olha `KEYS` **antes** de rodar: confere se o usuário pode mexer naquelas chaves e, no cluster, descobre para qual nó mandar. Um nome de chave montado no meio do texto escapa dessa conferência: funciona no seu computador e falha no cluster.

Separar também evita o pior erro: montar o script **colando** o que o cliente digitou.

```js colar.js
import { createClient } from 'redis'
const r = await createClient({ url: 'redis://127.0.0.1:6390' }).connect()
const nome = `Ana' .. ' e mais um comando escondido`

console.log('colado :', await r.eval(`return 'oi, ${nome}'`))
console.log('ARGV   :', await r.eval(`return 'oi, ' .. ARGV[1]`, { arguments: [nome] }))
console.log((await r.info('memory')).match(/number_of_cached_scripts:\d+/)[0])
r.destroy()
```

O resultado:

```text saída
colado : oi, Ana e mais um comando escondido
ARGV   : oi, Ana' .. ' e mais um comando escondido
number_of_cached_scripts:3
```

No primeiro, o pedaço digitado **virou código**. No segundo, continuou sendo texto. A última linha conta os scripts guardados, já com um da seção anterior. Esse é o outro custo: cada texto diferente vira um script novo guardado na memória. O texto do script deve ser sempre igual; o que muda vai em `ARGV`.

## EVALSHA: chamar pelo apelido

Mandar o texto inteiro toda vez gasta rede. O Redis guarda cada script que já viu e dá a ele uma impressão digital de 40 letras, o **SHA1**:

```text conversa
> SCRIPT LOAD "return redis.call('DECRBY', KEYS[1], ARGV[1])"
"ab0b568ef6433e28dfca6c3ee6109a94e4cf9f33"
> EVALSHA ab0b568ef6433e28dfca6c3ee6109a94e4cf9f33 1 estoque:massa 2
(integer) 3
> SCRIPT EXISTS ab0b568ef6433e28dfca6c3ee6109a94e4cf9f33
1) (integer) 1
> SCRIPT FLUSH
OK
> EVALSHA ab0b568ef6433e28dfca6c3ee6109a94e4cf9f33 1 estoque:massa 2
(error) NOSCRIPT No matching script. Please use EVAL.
```

O estoque de scripts mora **só na memória**. Some ao reiniciar, com `SCRIPT FLUSH` e em uma réplica recém-promovida. Por isso o programa precisa estar pronto para o erro `NOSCRIPT`. As bibliotecas cuidam disso:

```js apelido.js
import { createClient, defineScript } from 'redis'
const vender = defineScript({
  NUMBER_OF_KEYS: 1,
  SCRIPT: `
    local tem = tonumber(redis.call('GET', KEYS[1]) or '0')
    if tem < tonumber(ARGV[1]) then return -1 end
    return redis.call('DECRBY', KEYS[1], ARGV[1])`,
  parseCommand(pedido, chave, quantos) { pedido.pushKey(chave); pedido.push(String(quantos)) },
  transformReply: (resposta) => resposta,
})
const r = await createClient({ url: 'redis://127.0.0.1:6390', scripts: { vender } }).connect()
await r.set('estoque:massa', 5)
console.log(await r.vender('estoque:massa', 2))
await r.scriptFlush()
console.log(await r.vender('estoque:massa', 2), 'depois de o servidor esquecer')
console.log(await r.vender('estoque:massa', 2), 'porque faltou')
r.destroy()
```

O resultado:

```text saída
3
1 depois de o servidor esquecer
-1 porque faltou
```

O `node-redis` tenta o `EVALSHA`; se vier `NOSCRIPT`, manda o texto com `EVAL`. Você não percebe. Dentro de um **pipeline** é mais delicado: garanta o `SCRIPT LOAD` antes.

## O que vai e o que volta

| Em Lua | Chega como |
| --- | --- |
| `"texto"` | Texto |
| `3` | Número inteiro 3 |
| `3.99` | **3**: a parte quebrada é cortada |
| `tostring(3.99)` | Texto `3.99` |
| `true` | 1 |
| `false` ou `nil` | Vazio |
| `{1, 2, nil, 4}` | Só `1, 2`: para no primeiro `nil` |
| `{ok = "PRONTO"}` | Situação `PRONTO`, sem aspas |
| `redis.error_reply("FALTOU massa")` | Erro |

No caminho contrário, uma chave que não existe chega ao script como `false`, **não** como `nil`. Por isso o `or '0'` no exemplo.

## Os comandos da família

| Comando | Para quê |
| --- | --- |
| `EVAL` e `EVALSHA` | Rodar pelo texto ou pela impressão digital |
| `EVAL_RO` e `EVALSHA_RO` | O mesmo, proibido de escrever; pode rodar em réplica |
| `SCRIPT LOAD` | Guardar sem rodar; devolve a impressão digital |
| `SCRIPT EXISTS` | Perguntar quais estão guardados |
| `SCRIPT FLUSH` | Esquecer todos |
| `SCRIPT KILL` | Parar um que não termina e ainda não escreveu |

```text conversa
> EVAL_RO "return redis.call('SET', KEYS[1], 'x')" 1 mesa:4
(error) ERR Write commands are not allowed from read-only scripts. script: bd6f3018b28bbdb36260f19d3c44afed740db987, on @user_script:1.
```

## Duas formas de chamar

`redis.call` **para** o script quando o comando falha. `redis.pcall` devolve o erro para você tratar:

```lua tenta.lua
local r = redis.pcall('INCR', KEYS[1])
if type(r) == 'table' and r.err then
  redis.call('SET', KEYS[1], 1)
  return 'não era número; recomecei do 1'
end
return r
```

```bash
redis-cli SET visitas ontem
redis-cli --eval tenta.lua visitas
```

```text saída
OK
não era número; recomecei do 1
```

Parar no meio **não desfaz** o que o script já gravou, igual à [transação](/conceitos/multi-e-exec-no-redis).

> [!atencao] O script comprido demais
>
> Enquanto o script roda, o balcão está fechado para todos. Passar por cem mil chaves em um laço trava o site inteiro. Mantenha o script curto: poucas chaves, poucas linhas, nenhum laço sem limite.
