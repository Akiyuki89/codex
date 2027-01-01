> [!definicao]
>
> Folha **completa** dos comandos que juntam vários passos em um só: as **transações**, os **scripts** em Lua e as **funções**. No fim, as ferramentas que existem **dentro** de um script.

> [!analogia] Três formas de pedir em bloco
>
> Com `MULTI`, você entrega a Ana uma **lista de tarefas**. Com `EVAL`, um **recado com regras**: "se tiver, faça; se não, avise". Com `FCALL`, você cita o **manual** preso na parede: "faça o *vender*".

## Transações

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `WATCH` | Vigiar chaves; se mudarem, o `EXEC` não roda | `WATCH estoque` |
| `UNWATCH` | Parar de vigiar | `UNWATCH` |
| `MULTI` | Abrir o bloco; daí em diante, os comandos entram na fila | `MULTI` |
| `EXEC` | Rodar a fila inteira, sem ninguém no meio | `EXEC` |
| `DISCARD` | Esvaziar a fila e sair do bloco | `DISCARD` |

| O `EXEC` respondeu | Quer dizer |
| --- | --- |
| Uma lista | Rodou; veja cada item, pode haver um erro no meio |
| `(nil)` | Uma chave vigiada mudou; nada foi gravado |
| `EXECABORT` | Um comando estava mal escrito; nada foi gravado |

## Scripts

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `EVAL` | Rodar um script pelo texto | `EVAL "return redis.call('INCR', KEYS[1])" 1 massa` |
| `EVAL_RO` | O mesmo, proibido de gravar | `EVAL_RO "return redis.call('GET', KEYS[1])" 1 massa` |
| `EVALSHA` | Rodar um já guardado, pela impressão digital | `EVALSHA e0e1f9fabfc9d4800c877a703b823ac0578ff8db 0` |
| `EVALSHA_RO` | O mesmo, proibido de gravar | `EVALSHA_RO e0e1f9fabfc9d4800c877a703b823ac0578ff8db 0` |
| `SCRIPT LOAD` | Guardar sem rodar; devolve a impressão digital | `SCRIPT LOAD "return 1"` |
| `SCRIPT EXISTS` | Ver se está guardado | `SCRIPT EXISTS e0e1f9fabfc9d4800c877a703b823ac0578ff8db` |
| `SCRIPT FLUSH` | Esquecer todos | `SCRIPT FLUSH ASYNC` |
| `SCRIPT KILL` | Parar um que não termina, se ainda não gravou | `SCRIPT KILL` |
| `SCRIPT DEBUG` | Ligar o depurador; quem usa é o `redis-cli --ldb` | `SCRIPT DEBUG YES` |

A ordem é sempre: texto, **quantas** chaves, as chaves, os argumentos. Lá dentro, viram `KEYS[1]` e `ARGV[1]`.

## Funções

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `FUNCTION LOAD` | Guardar uma biblioteca; `REPLACE` troca a atual | `FUNCTION LOAD REPLACE "#!lua name=oi\nredis.register_function{function_name='ola', callback=function(k, a) return 'oi, ' .. a[1] end, flags={'no-writes'}}"` |
| `FCALL` | Chamar uma função | `FCALL ola 0 Ana` |
| `FCALL_RO` | Chamar uma que só lê; serve em réplica | `FCALL_RO ola 0 Ana` |
| `FUNCTION LIST` | Ver as bibliotecas; `WITHCODE` mostra o código | `FUNCTION LIST LIBRARYNAME oi WITHCODE` |
| `FUNCTION STATS` | Ver se há uma rodando, e quantas existem | `FUNCTION STATS` |
| `FUNCTION DUMP` | Empacotar todas | `FUNCTION DUMP` |
| `FUNCTION RESTORE` | Desempacotar em outro servidor | `FUNCTION RESTORE "…" REPLACE` |
| `FUNCTION DELETE` | Apagar uma biblioteca | `FUNCTION DELETE oi` |
| `FUNCTION FLUSH` | Apagar todas | `FUNCTION FLUSH` |
| `FUNCTION KILL` | Parar uma que não termina, se ainda não gravou | `FUNCTION KILL` |

`SCRIPT KILL` e `FUNCTION KILL` respondem `NOTBUSY` quando não há nada rodando.

## Dentro do script

| Ferramenta | Para que serve |
| --- | --- |
| `redis.call(…)` | Rodar um comando; se falhar, o script para |
| `redis.pcall(…)` | Rodar; se falhar, devolve uma tabela com `err` |
| `redis.error_reply("X")` | Montar um erro para devolver |
| `redis.status_reply("OK")` | Montar uma resposta curta, sem aspas |
| `redis.log(redis.LOG_WARNING, "x")` | Escrever no diário do servidor |
| `redis.sha1hex("x")` | Calcular o SHA1 de um texto |
| `redis.setresp(3)` | Receber respostas no formato RESP3 |
| `redis.register_function(…)` | Registrar uma função; só dentro de `FUNCTION LOAD` |
| `redis.acl_check_cmd("DEL", "x")` | Perguntar se o usuário pode rodar o comando |
| `redis.REDIS_VERSION` | Versão do servidor |
| `cjson.encode(t)` e `cjson.decode(s)` | Tabela para JSON, e a volta |
| `cmsgpack.pack(t)` e `cmsgpack.unpack(s)` | O mesmo, em formato binário curto |
| `struct.pack(…)` | Montar bytes na mão |
| `bit.band(a, b)` | Contas com bits |

Não há acesso a arquivos, internet ou programas. Variáveis precisam de `local`.

## Marcas no alto do script

A primeira linha pode declarar o comportamento. Sem ela, valem as regras antigas, mais frouxas:

```text conversa
> EVAL "#!lua flags=no-writes\nreturn redis.call('GET', KEYS[1])" 1 massa
(nil)
> EVAL "#!lua flags=no-writes\nreturn redis.call('SET', KEYS[1], 1)" 1 massa
(error) ERR Write commands are not allowed from read-only scripts. script: cd3408738f776ceaef3ab0a08d7f6e4547e4ad4e, on @user_script:2.
> EVAL "return cjson.encode({nome = 'atum', ativa = true, n = 1})" 0
"{\"nome\":\"atum\",\"ativa\":true,\"n\":1}"
```

| Marca | O que diz |
| --- | --- |
| `no-writes` | Só lê; pode rodar em réplica |
| `allow-oom` | Pode rodar mesmo com a memória cheia |
| `allow-stale` | Pode rodar em réplica desligada do principal |
| `no-cluster` | Recusa rodar em cluster |
| `allow-cross-slot-keys` | Pode tocar em chaves de gavetas diferentes |

> [!atencao] EXEC que devolveu lista não é EXEC que deu certo
>
> Um erro dentro do bloco vem **no meio** da lista, e os outros comandos valeram. Percorra a resposta item por item, ou use uma biblioteca que levante o erro.
