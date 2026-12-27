> [!definicao]
>
> Com metamétodos de **operador**, sinais como `+`, `==` e `<` passam a funcionar entre as suas tabelas, com o significado que você definir.

> [!analogia] A regra da casa no baralho
>
> O baralho é o mesmo no mundo todo, mas **quanto vale um ás** depende da casa. Aqui vale 11, ali vale 1. Antes de jogar, combina-se a regra. O metamétodo é a regra da casa para os seus sinais.

```animacao
regra-do-baralho-lua
```

## Somar dois vetores

Em jogos, uma posição e uma velocidade são pares `x` e `y`. Somar as duas dá a próxima posição:

```lua vetor.lua
local mt = {}

local function vetor(x, y)
  return setmetatable({ x = x, y = y }, mt)
end

mt.__add = function(a, b)
  return vetor(a.x + b.x, a.y + b.y)
end

mt.__mul = function(v, n)
  return vetor(v.x * n, v.y * n)
end

local posicao = vetor(10, 20)
local velocidade = vetor(3, -1)

local nova = posicao + velocidade * 2
print(nova.x, nova.y)
```

```text
16    18
```

A função devolve um vetor **novo**. Somar não deve estragar as parcelas: depois de `a + b`, `a` continua `a`.

## Comparar

Sem ajuda, `==` só diz se é a [mesma tabela](/conceitos/referencias-e-copias-em-lua). Ensine o que é ser igual:

```lua
local mt = {}
mt.__eq = function(a, b) return a.reais == b.reais end
mt.__lt = function(a, b) return a.reais < b.reais end
mt.__le = function(a, b) return a.reais <= b.reais end

local function preco(reais) return setmetatable({ reais = reais }, mt) end

print(preco(10) == preco(10))
print(preco(5) < preco(8), preco(9) >= preco(9))
```

```text
true
true    true
```

Não existe `__gt`. Para `a > b`, a Lua troca os lados e usa o `__lt`. Com o `__lt` definido, até o `table.sort` funciona sem função de comparação.

## A lista dos sinais

| Sinal | Metamétodo | Sinal | Metamétodo |
| --- | --- | --- | --- |
| `+` | `__add` | `==` | `__eq` |
| `-` | `__sub` | `<` | `__lt` |
| `*` | `__mul` | `<=` | `__le` |
| `/` | `__div` | `..` | `__concat` |
| `//` | `__idiv` | `#` | `__len` |
| `%` | `__mod` | `-x` | `__unm` |
| `^` | `__pow` | `&`, `\|`, `~` | `__band`, `__bor`, `__bxor` |

Se os dois lados tiverem o metamétodo, vale o do lado **esquerdo**.

## Quando um dos lados é um número

`vetor * 2` funcionou. E `2 * vetor`? A Lua também chama o `__mul`, só que agora o número vem **primeiro**. Quem quer aceitar os dois precisa testar:

```lua
local mt = {}
mt.__mul = function(a, b)
  if type(a) == "number" then a, b = b, a end
  return a.valor * b
end

local caixa = setmetatable({ valor = 7 }, mt)
print(caixa * 2, 2 * caixa)
```

```text
14    14
```

> [!nao] Não invente significados
>
> `usuario + usuario` quer dizer o quê? Se for preciso explicar, crie uma função com nome: `juntar_contas(a, b)`. O sinal só ajuda quando todos já sabem o que ele faz.

> [!atencao] Igualdade entre tipos diferentes
>
> `preco(10) == 10` é sempre `false`, sem nem chamar o `__eq`. O metamétodo só entra quando os **dois** lados são tabelas, ou os dois são *userdata*. E o resultado vira sempre `true` ou `false`.
