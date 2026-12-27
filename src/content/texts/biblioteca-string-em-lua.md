> [!definicao]
>
> `string` é a **biblioteca de textos** que vem com a Lua. Ela tem as ferramentas para cortar, medir, procurar e transformar strings.

> [!analogia] A tesoura e a régua
>
> Sobre a mesa de artes há uma **régua**, uma **tesoura**, uma lupa e um carimbo. Para cortar a palavra do meio de uma faixa, você mede onde ela começa, onde termina, e corta. É assim que se trabalha com texto: descobrir **posições** e recortar.

```animacao
tesoura-e-regua-lua
```

## Dois jeitos de chamar

```lua
local s = "Lua cheia"

print(string.upper(s))
print(s:upper())
```

```text
LUA CHEIA
LUA CHEIA
```

São a mesma coisa. O `:` passa o próprio texto como primeiro argumento. O segundo jeito é o mais usado. Para um texto escrito na hora, ponha parênteses: `("lua"):upper()`.

## Cortar com sub

```lua
local s = "Lua cheia"

print(s:sub(1, 3))
print(s:sub(5))
print(s:sub(-5, -1))
```

```text
Lua
cheia
cheia
```

- A primeira posição é **1**, e os dois números entram no corte.
- Sem o segundo número, vai até o fim.
- Números negativos contam de trás para a frente: `-1` é a última posição.

## Procurar com find

```lua
local s = "a lua e a rua"

print(s:find("lua"))
print(s:find("sol"))

local i, f = s:find("rua")
print(s:sub(i, f))
```

```text
3    5
nil
rua
```

Achou: devolve o começo e o fim. Não achou: `nil`. Por isso `if s:find("lua") then` funciona como pergunta.

Alguns sinais, como `.` e `%`, têm significado especial na busca. Para procurar **ao pé da letra**, passe `true` no fim:

```lua
print(("3.14"):find(".", 1, true))
print(("3.14"):find("."))
```

```text
2    2
1    1
```

No segundo caso, o ponto quer dizer “qualquer caractere”, e achou logo o primeiro. Isso é um [padrão](/conceitos/padroes-em-lua).

## As outras ferramentas

| Função | Faz | Exemplo | Resultado |
| --- | --- | --- | --- |
| `s:lower()` | Minúsculas | `("LUA"):lower()` | `lua` |
| `s:rep(n, sep)` | Repete | `("ha"):rep(3, " ")` | `ha ha ha` |
| `s:reverse()` | Inverte | `("lua"):reverse()` | `aul` |
| `s:len()` | Tamanho em bytes | `("lua"):len()` | `3` |
| `s:byte(i)` | Número do caractere | `("A"):byte()` | `65` |
| `string.char(n)` | Caractere do número | `string.char(65)` | `A` |

## Separar por vírgula

A Lua não tem `split`. Com `gmatch`, são três linhas:

```lua
local frutas = {}
for fruta in ("uva,pera,maçã"):gmatch("[^,]+") do
  frutas[#frutas + 1] = fruta
end
print(#frutas, frutas[2])
```

```text
3    pera
```

O `[^,]+` quer dizer “um ou mais caracteres que não sejam vírgula”. Note que campos vazios, como em `a,,b`, são pulados por essa receita.

> [!nao] Não corte texto com acento por posição
>
> `sub` conta bytes. Em `("ação"):sub(1, 2)`, o corte cai no **meio** do `ç` e sai um símbolo quebrado. Para isso existe a biblioteca [utf8](/conceitos/utf8-em-lua).

> [!atencao] O upper não conhece acentos
>
> `("ação"):upper()` devolve `AçãO`. As funções `upper` e `lower` só tratam as letras de A a Z na configuração padrão. Para português correto, é preciso uma biblioteca de fora ou uma tabela de trocas sua.
