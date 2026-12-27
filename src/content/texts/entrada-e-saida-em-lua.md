> [!definicao]
>
> `io` é a biblioteca de **entrada e saída** (*input/output*). Pelo terminal, ela lê o que a pessoa digita com `io.read` e escreve na tela com `io.write`.

> [!analogia] O balcão do correio
>
> Há três janelinhas. Numa **entram** as cartas. Em outra **saem** as encomendas. A terceira é só para **reclamações**. Se as reclamações saíssem junto com as encomendas, o cliente levaria para casa uma queixa embrulhada.

```animacao
balcao-do-correio-lua
```

## print ou io.write?

```lua
print("total", 10)
io.write("total ", 10, "\n")
io.write("carregando")
io.write("...", "\n")
```

```text
total    10
total 10
carregando...
```

| | `print` | `io.write` |
| --- | --- | --- |
| Pula linha no fim | Sim | Só com `\n` |
| Entre os valores | Tabulação | Nada |
| Aceita | Qualquer valor | Só texto e número |

`print` é para conferir rápido. `io.write` é para quando a **aparência** importa.

## Ler uma linha

```lua
io.write("Seu nome: ")
local nome = io.read()

io.write("Sua idade: ")
local idade = tonumber(io.read())

print("Olá, " .. nome .. "! Ano que vem você faz " .. idade + 1 .. ".")
```

```text
Seu nome: Ana
Sua idade: 9
Olá, Ana! Ano que vem você faz 10.
```

O que chega é **texto**. Para número, passe pelo `tonumber`, e lembre que ele devolve `nil` se a pessoa digitar letras.

## Os formatos do read

| Chamada | Lê |
| --- | --- |
| `io.read()` ou `io.read("l")` | Uma linha, sem a quebra |
| `io.read("L")` | Uma linha, com a quebra |
| `io.read("n")` | Um número, já convertido |
| `io.read("a")` | Tudo até o fim |
| `io.read(5)` | Cinco bytes |

Na 5.1, eles levam asterisco: `"*l"`, `"*n"`, `"*a"`. As versões novas aceitam as duas formas.

## Encaixar em outros programas

Um script que lê da entrada e escreve na saída pode ser ligado a qualquer comando, com o `|` do terminal:

```lua maiusculas.lua
for linha in io.lines() do
  print(linha:upper())
end
```

```bash
printf 'sol\nlua\n' | lua maiusculas.lua
```

```text
SOL
LUA
```

`io.lines()` sem nome de arquivo lê a **entrada padrão**, linha a linha, até acabar.

## A janela das reclamações

```lua soma.lua
local total = 0
for linha in io.lines() do
  local n = tonumber(linha)
  if n then
    total = total + n
  else
    io.stderr:write("ignorei: ", linha, "\n")
  end
end
print(total)
```

```bash
printf '10\nabc\n5\n' | lua soma.lua > resultado.txt
cat resultado.txt
```

```text
ignorei: abc
15
```

O aviso apareceu na tela, e o arquivo ficou só com o número. São saídas **separadas**: o `>` guardou apenas a normal.

> [!nao] Não esqueça que a entrada acaba
>
> Quando não há mais nada, `io.read()` devolve `nil`. Um `while true do` que não testa isso roda para sempre ou quebra com `attempt to index a nil value`.

> [!atencao] O texto que demora a aparecer
>
> A saída pode ficar guardada por um instante antes de ir para a tela, sobretudo quando vai para um arquivo ou outro programa. Para forçar, chame `io.flush()`. Numa barra de progresso, isso faz a diferença.
