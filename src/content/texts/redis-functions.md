> [!definicao]
>
> **Redis Functions** são scripts com **nome**, guardados **dentro do Redis** em pequenas bibliotecas. Com `EVAL`, o script é do programa, e o servidor pode esquecê-lo. Com funções, ele é **do banco**: é salvo em disco, vai para as réplicas e qualquer programa chama pelo nome.

> [!analogia] O manual preso na parede
>
> Com `EVAL`, cada atendente traz a própria **folhinha de instruções** e a mostra a Ana. Se Ana sair, a folhinha some. Beto então prende um **manual na parede** do balcão. Agora qualquer um diz só: "Ana, faça o **vender**". O segundo balcão tem uma **cópia** do manual, e ele continua lá no dia seguinte.

```animacao
manual-na-parede-redis
```

## Uma biblioteca

A primeira linha diz a linguagem e o nome da biblioteca. No fim, cada função é registrada:

```lua balcao.lua
#!lua name=balcao

local function vender(keys, args)
  local tem = tonumber(redis.call('GET', keys[1]) or '0')
  local quer = tonumber(args[1])
  if tem < quer then return { 'faltou', tem } end
  return { 'vendido', redis.call('DECRBY', keys[1], quer) }
end

local function quanto(keys)
  return tonumber(redis.call('GET', keys[1]) or '0')
end

redis.register_function('vender', vender)
redis.register_function{
  function_name = 'quanto',
  callback = quanto,
  flags = { 'no-writes' }
}
```

Em vez de `KEYS` e `ARGV`, a função **recebe** as chaves e os argumentos entre parênteses. O `-x` manda o conteúdo do arquivo como último argumento:

```bash
redis-cli -x FUNCTION LOAD < balcao.lua
redis-cli SET estoque:massa 5
redis-cli FCALL vender 1 estoque:massa 2
redis-cli FCALL_RO quanto 1 estoque:massa
redis-cli FCALL_RO vender 1 estoque:massa 1
```

```text saída
balcao
OK
vendido
3
3
ERR Can not execute a script with write flag using *_ro command.
```

`FCALL` segue a mesma ordem do `EVAL`: nome, quantas chaves, as chaves, os argumentos. O último foi recusado: `FCALL_RO` só aceita funções com a marca `no-writes`. São elas que podem rodar em uma [réplica](/conceitos/redis-em-alta-disponibilidade).

## Ela sobrevive

Reiniciamos o servidor, com o AOF ligado, e guardamos também um script comum para comparar:

```text saída
# depois de reiniciar
script:  0
função:  2
```

O script sumiu (0). As duas funções continuam lá. Isso depende de a [gravação em disco](/conceitos/persistencia-do-redis-para-filas) estar ligada: em um Redis só de cache, sem disco, as funções também somem.

## Mudar uma função

Troca-se a **biblioteca inteira**, de uma vez. Sem `REPLACE`, o Redis protege a que existe:

```bash
redis-cli -x FUNCTION LOAD < balcao.lua
redis-cli -x FUNCTION LOAD REPLACE < balcao.lua
```

```text saída
ERR Library 'balcao' already exists
balcao
```

| Comando | Para quê |
| --- | --- |
| `FUNCTION LIST WITHCODE` | Ver as bibliotecas e o código delas |
| `FUNCTION DELETE balcao` | Apagar uma biblioteca |
| `FUNCTION FLUSH` | Apagar todas |
| `FUNCTION DUMP` e `FUNCTION RESTORE` | Copiar tudo para outro servidor |
| `FUNCTION STATS` | Ver se há uma rodando agora, e quantas existem |
| `FUNCTION KILL` | Parar uma que não termina e ainda não gravou |

## Pela linguagem

```js chama.js
import { createClient } from 'redis'
const r = await createClient({ url: 'redis://127.0.0.1:6390' }).connect()
await r.set('estoque:massa', 5)
console.log(await r.fCall('vender', { keys: ['estoque:massa'], arguments: ['2'] }))
console.log(await r.fCallRo('quanto', { keys: ['estoque:massa'] }))
console.log(await r.fCall('vender', { keys: ['estoque:massa'], arguments: ['9'] }))
r.destroy()
```

O resultado:

```text saída
[ 'vendido', 3 ]
3
[ 'faltou', 3 ]
```

## EVAL ou função?

| | `EVAL` e `EVALSHA` | Funções |
| --- | --- | --- |
| Desde | 2.6 | 7.0 |
| De quem é o código | Do programa, junto dele no Git | Do banco; alguém precisa carregar |
| Sobrevive a reinício | Não | Sim, se grava em disco |
| Nome nos registros | 40 letras sem sentido | `vender` |
| Aproveitar código | Cada script é sozinho | Funções da biblioteca se chamam |
| Depurador `--ldb` | Sim | Não |
| No cluster | Vai com o pedido | Carregar em cada principal |
| Dragonfly | Sim | Não |

Um programa só, com dois ou três scripts: `EVAL` dá menos trabalho. Vários programas usando as mesmas regras: funções evitam cópias diferentes.

No cluster, o `redis-cli` manda para todos os principais de uma vez:

```bash
redis-cli --cluster call 127.0.0.1:7001 --cluster-only-masters \
  -x FUNCTION LOAD REPLACE < balcao.lua
```

Essa última linha segue a documentação; neste artigo não subimos um cluster.

## Guardar a versão

Código dentro do banco é fácil de esquecer. Mantenha o arquivo `.lua` no Git e carregue-o na publicação, com `REPLACE`. Ninguém edita direto no servidor.

> [!atencao] Mudar os argumentos de uma função em uso
>
> Durante a publicação, programas velhos e novos convivem. Se `vender` passa a pedir mais um argumento, os velhos quebram. Registre `vender_v2`, migre os programas e só então apague a antiga.
