> [!definicao]
>
> O **Redis** é um banco de dados que vive na memória. Com o comando `EVAL`, você envia um **script em Lua**, e ele roda **dentro do banco**, do começo ao fim, sem ninguém no meio.

> [!analogia] O último pedaço de bolo
>
> Você pergunta “ainda tem bolo?”. Dizem que sim. Você vai buscar o prato, e **outra pessoa** pega o pedaço. Agora imagine entrar na cozinha e fechar a porta: olha, pega e sai. Com a porta fechada, ninguém passa na sua frente. O script é essa ida à cozinha.

```animacao
ultimo-pedaco-de-bolo-lua
```

## O primeiro script

```bash
redis-cli EVAL 'return "oi, banco"' 0
redis-cli EVAL 'return "oi, " .. ARGV[1]' 0 Ana
```

```text
oi, banco
oi, Ana
```

O número depois do script diz **quantas chaves** vêm em seguida. Aqui, nenhuma.

Para falar com o banco, o script usa `redis.call`, com o nome do comando e os argumentos:

```bash
redis-cli SET estoque:camiseta 5
redis-cli EVAL 'return redis.call("GET", KEYS[1])' 1 estoque:camiseta
```

```text
OK
5
```

| Tabela | O que traz |
| --- | --- |
| `KEYS` | Os **nomes das chaves** que o script vai tocar |
| `ARGV` | Todo o **resto**: quantidades, limites, textos |

As duas começam no 1, e tudo nelas é **texto**. Para fazer conta, use `tonumber`.

## Vender sem vender demais

Dois clientes compram a última camiseta no mesmo segundo. Se o programa lê o estoque, decide e só depois grava, os dois leem `1`, e você vende duas. No script, ler e gravar são um passo só:

```lua vender.lua
local quero = tonumber(ARGV[1])
local tenho = tonumber(redis.call("GET", KEYS[1]) or "0")

if tenho < quero then
  return { "faltou", tenho }
end

return { "vendido", redis.call("DECRBY", KEYS[1], quero) }
```

Com `--eval`, o `redis-cli` lê o arquivo. A **vírgula**, com espaço dos dois lados, separa as chaves dos argumentos:

```bash
redis-cli --eval vender.lua estoque:camiseta , 3
redis-cli --eval vender.lua estoque:camiseta , 3
```

```text
vendido
2
faltou
2
```

A segunda venda foi recusada, e o estoque ficou em 2.

## Limitar tentativas

Este é o uso mais comum: no máximo 3 tentativas por minuto.

```lua limite.lua
local usadas = redis.call("INCR", KEYS[1])
if usadas == 1 then
  redis.call("EXPIRE", KEYS[1], ARGV[2])
end
return usadas <= tonumber(ARGV[1]) and "pode" or "espere"
```

```bash
for i in 1 2 3 4; do
  redis-cli --eval limite.lua login:ana , 3 60
done
```

```text
pode
pode
pode
espere
```

O `INCR` cria a chave com 1 se ela não existir. O `EXPIRE` faz o contador sumir sozinho depois de 60 segundos.

## O que a volta perde

O Redis converte o valor devolvido, e duas conversões surpreendem:

```bash
redis-cli EVAL 'return 3.7' 0
redis-cli EVAL 'return {1, nil, 3}' 0
redis-cli EVAL 'return tostring(3.7)' 0
```

```text
3
1
3.7
```

O decimal perdeu a parte depois da vírgula, e a lista parou no primeiro `nil`. Devolva **texto** quando a casa decimal importar.

E uma chave que não existe chega ao script como `false`, e não como `nil`. O `or "0"` do exemplo serve para os dois.

## O cercado

A Lua daqui é a **5.1**, dentro de um [cercado](/conceitos/sandbox-em-lua): sem arquivos, sem `require`, sem rodar programas. Criar uma global também é proibido:

```bash
redis-cli EVAL 'total = 1' 0
```

```text
ERR user_script:1: Attempt to modify a readonly table script: dde5a25bff1ee6edf6462a42f958aff264a24093, on @user_script:1.
```

Em troca, há o `cjson` para [JSON](/conceitos/json-em-lua) já carregado, além de `cmsgpack`, `struct` e `bit`.

## Não mandar o texto toda vez

O `SCRIPT LOAD` guarda o script e devolve um código, o **SHA1**. Depois, basta o código:

```bash
redis-cli SCRIPT LOAD "$(cat vender.lua)"
redis-cli EVALSHA $(redis-cli SCRIPT LOAD "$(cat vender.lua)") 1 estoque:camiseta 2
```

```text
22225f1da798e13847178f42e221ce32bcef9ff9
vendido
0
```

Se o servidor reiniciar, ele esquece, e a resposta é `NOSCRIPT`. As bibliotecas dos programas já tratam isso: tentam o código e, se faltar, mandam o texto.

> [!sim] Uma decisão por script
>
> Os bons scripts leem uma ou duas chaves, decidem e gravam. O resto do trabalho fica no seu programa, onde é possível testar e depurar com calma.

> [!nao] Script lento para tudo
>
> Ninguém é atendido enquanto ele roda. Depois de 5 segundos o Redis passa a responder `BUSY` aos outros, mas **não** interrompe o script. Evite `KEYS *` e laços sobre milhares de itens.

> [!atencao] Atômico não desfaz
>
> Se o script falhar no meio, o que ele já gravou **continua gravado**. Não há volta, como numa [transação](/conceitos/transacoes) de banco relacional. Faça todas as conferências primeiro e só escreva no fim.
