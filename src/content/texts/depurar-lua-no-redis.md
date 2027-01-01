> [!definicao]
>
> **Depurar** é procurar o erro olhando o programa andar. O `redis-cli` traz um depurador para scripts, o **LDB**: você roda o script **linha por linha**, vê o valor de cada variável e, no fim, tudo o que ele gravou é **desfeito**.

> [!analogia] O ensaio com a receita
>
> Lia não entende por que a receita sai salgada. Em vez de assar outra, ela **ensaia**: lê um passo, **para**, prova, lê o próximo. Na hora do sal, vê que a colher era grande demais. Era **ensaio**: no fim, os potes **voltam ao que eram**.

```animacao
ensaio-da-receita-redis
```

## Um script com defeito

Ele deveria recusar quando falta massa:

```lua vende.lua
local estoque = redis.call('GET', KEYS[1])
local pedido = ARGV[1]
if estoque < pedido then
  return 'faltou'
end
redis.call('DECRBY', KEYS[1], pedido)
return 'vendido'
```

```bash
redis-cli SET estoque:massa 10
redis-cli --eval vende.lua estoque:massa , 9
```

```text saída
OK
faltou
```

Há dez massas, pediram nove, e a resposta foi `faltou`. Por quê?

## Dentro do depurador

Troque nada no script. Acrescente `--ldb`. Ele para **antes** de cada linha e espera a sua ordem:

```bash
redis-cli --ldb --eval vende.lua estoque:massa , 9
```

Aqui, damos as ordens `next`, `next`, `print` e `continue`, nessa sequência:

```text saída
Lua debugging session started, please use:
quit    -- End the session.
restart -- Restart the script in debug mode again.
help    -- Show Lua script debugging commands.
* Stopped at 1, stop reason = step over
-> 1   local estoque = redis.call('GET', KEYS[1])
<redis> GET estoque:massa
<reply> "10"
* Stopped at 2, stop reason = step over
-> 2   local pedido = ARGV[1]
* Stopped at 3, stop reason = step over
-> 3   if estoque < pedido then
<value> estoque = "10"
<value> pedido = "9"
"faltou"
(Lua debugging session ended -- dataset changes rolled back)
```

As aspas entregam o culpado: `estoque = "10"` e `pedido = "9"` são **textos**. Comparando letra por letra, "1" vem antes de "9", então "10" é menor que "9". Tudo o que sai do Redis ou de `ARGV` é texto. A correção é `tonumber` nos dois:

```lua vende2.lua
local estoque = tonumber(redis.call('GET', KEYS[1]))
local pedido = tonumber(ARGV[1])
if estoque < pedido then
  return 'faltou'
end
redis.call('DECRBY', KEYS[1], pedido)
return 'vendido'
```

```bash
redis-cli --eval vende2.lua estoque:massa , 9
```

```text saída
vendido
```

## As ordens

| Ordem | Curta | O que faz |
| --- | --- | --- |
| `next` ou `step` | `n`, `s` | Roda esta linha e para na próxima |
| `continue` | `c` | Segue até a próxima parada marcada |
| `print` | `p` | Mostra todas as variáveis locais |
| `print estoque` | | Mostra uma só; vale para `KEYS` e `ARGV` |
| `break 6` | `b 6` | Marca uma parada na linha 6 |
| `break -6` | | Tira a marca |
| `break 0` | | Tira todas |
| `list` | `l` | Mostra o código em volta |
| `whole` | `w` | Mostra o código inteiro |
| `eval 1+1` | `e` | Roda um pedaço de Lua à parte; não enxerga as variáveis locais |
| `redis GET x` | `r` | Roda um comando do Redis ali |
| `trace` | `t` | Mostra quem chamou quem |
| `maxlen 0` | `m 0` | Não corta valores compridos |
| `abort` | `a` | Interrompe o script |
| `restart` | | Recomeça do início, relendo o arquivo |
| `quit` | | Sai |

Dentro do próprio script, `redis.breakpoint()` para ali, e `redis.debug(x)` escreve no depurador. Fora do modo de depuração, os dois não fazem nada.

## Ensaio ou de verdade

| | `--ldb` | `--ldb-sync-mode` |
| --- | --- | --- |
| Onde roda | Em uma cópia do processo | No servidor mesmo |
| Os outros clientes | Seguem atendidos | **Ficam parados** |
| O que gravou | É desfeito | **Fica** |
| Onde usar | No dia a dia | Só no seu computador |

Mesmo o `--ldb` é coisa de ambiente de testes: a cópia do processo gasta memória.

## Escrever no diário

`redis.log` deixa uma linha no registro do servidor:

```bash
redis-cli EVAL "redis.log(redis.LOG_WARNING, 'estoque baixo: ' .. ARGV[1])" 0 massa
docker logs redis --tail 1
```

```text saída

18620:M 01 Jan 2027 15:15:17.374 # estoque baixo: massa
```

A primeira linha em branco é a resposta do `EVAL`, que não devolveu nada. Os níveis são `LOG_DEBUG`, `LOG_VERBOSE`, `LOG_NOTICE` e `LOG_WARNING`; só aparece o que o `loglevel` permite.

## O script que não termina

Depois de **5 segundos** (`busy-reply-threshold`), o Redis volta a responder, mas só para dizer que está ocupado. Nada é interrompido sozinho:

```text saída
$ redis-cli PING
BUSY Redis is busy running a script. You can only call SCRIPT KILL or SHUTDOWN NOSAVE.
$ redis-cli SCRIPT KILL
OK
$ redis-cli PING
PONG
```

`SCRIPT KILL` só funciona se o script **ainda não gravou** nada. Se gravou, a resposta é `UNKILLABLE`, e sobra `SHUTDOWN NOSAVE`, que derruba o servidor sem salvar. Para funções, o par é `FUNCTION KILL`.

## As mensagens mais comuns

| Mensagem | Causa |
| --- | --- |
| `attempt to compare nil with number` | Faltou `tonumber`, ou o argumento não veio |
| `attempt to compare boolean with number` | A chave não existe: o `GET` devolveu `false` |
| `Attempt to modify a readonly table` | Variável sem `local` |
| `NOSCRIPT` | O servidor não conhece esse `EVALSHA` |
| `BUSY` | Há um script rodando há mais de 5 segundos |
| `Write commands are not allowed from read-only scripts` | Gravou dentro de `EVAL_RO` |

> [!atencao] Depurar em produção
>
> O modo `--ldb-sync-mode` para o servidor inteiro enquanto você pensa. Copie o caso para um Redis no seu computador, com as mesmas chaves, e depure ali.
