> [!definicao]
>
> **LPeg** é uma biblioteca, feita por um dos criadores da Lua, para **reconhecer formatos complexos**. Você define pequenas regras e as combina, como peças, até descrever uma linguagem inteira.

> [!analogia] Os blocos de montar
>
> Um padrão comum é uma **figura recortada**: serve para uma forma. Os blocos de montar são poucos e pequenos, mas se encaixam. Com três tipos de peça, sai uma casa. E uma casa pode ter, dentro dela, **outra casinha igual**.

```animacao
blocos-de-montar-lua
```

## As peças

Instale com `luarocks install lpeg`.

| Peça | Encaixa em |
| --- | --- |
| `P("oi")` | O texto exato |
| `P(1)` | Um caractere qualquer |
| `R("09")` | Um caractere da faixa |
| `S("+-")` | Um dos caracteres |

| Combinação | Significa |
| --- | --- |
| `a * b` | `a` **seguido de** `b` |
| `a + b` | `a` **ou então** `b` |
| `a ^ 1` | Uma ou mais vezes |
| `a ^ 0` | Zero ou mais |
| `a ^ -1` | No máximo uma |
| `a - b` | `a`, desde que não seja `b` |

## A alternativa que faltava

Padrões da Lua não têm “isto **ou** aquilo” entre palavras. Aqui tem:

```lua
local lpeg = require("lpeg")
local P, R, C = lpeg.P, lpeg.R, lpeg.C

local numero = R("09") ^ 1
local moeda = P("R$") + P("US$")
local preco = C(moeda) * P(" ") ^ 0 * C(numero)

print(preco:match("R$ 50"))
print(preco:match("US$99"))
print(preco:match("50 reais"))
```

```text
R$    50
US$    99
nil
```

O `C` é a [captura](/conceitos/capturas-em-lua). Repare que cada regra é uma **variável com nome**. `moeda` e `numero` podem ser usados em outras regras.

## Uma lista separada por vírgula

```lua
local lpeg = require("lpeg")
local P, C, Ct = lpeg.P, lpeg.C, lpeg.Ct

local campo = C((P(1) - ",") ^ 0)
local linha = Ct(campo * (P(",") * campo) ^ 0)

local t = linha:match("uva,,pera")
print(#t, t[1], t[2] == "", t[3])
```

```text
3    uva    true    pera
```

O `Ct` junta as capturas numa **tabela**. O campo vazio do meio foi preservado, coisa que a receita com `gmatch` perdia.

## Uma conta com parênteses

Parênteses podem conter outros parênteses, sem limite. Isso pede uma regra que **chama a si mesma**, uma [recursão](/conceitos/recursao-em-lua). O `V` é a referência a uma regra pelo nome:

```lua calculadora.lua
local lpeg = require("lpeg")
local P, R, S, C, V = lpeg.P, lpeg.R, lpeg.S, lpeg.C, lpeg.V

local esp = P(" ") ^ 0
local numero = R("09") ^ 1 / tonumber * esp

local function operar(a, op, b)
  if op == "+" then return a + b end
  if op == "-" then return a - b end
  if op == "*" then return a * b end
  return a / b
end

local conta = P({
  "Soma",
  Soma = V("Termo") * (C(S("+-")) * esp * V("Termo") % operar) ^ 0,
  Termo = V("Fator") * (C(S("*/")) * esp * V("Fator") % operar) ^ 0,
  Fator = numero + P("(") * esp * V("Soma") * P(")") * esp,
})

local tudo = esp * conta * -P(1)

print(tudo:match("2 + 3 * 4"))
print(tudo:match("(2 + 3) * 4"))
print(tudo:match("2 + * 4"))
```

```text
14
20
nil
```

Leia de baixo para cima: um **fator** é um número ou uma soma entre parênteses. Um **termo** são fatores multiplicados. Uma **soma** são termos somados. A ordem das regras já dá a prioridade da multiplicação.

O `-P(1)` exige que não sobre nada no fim. O `/ tonumber` transforma a captura em número, e o `% operar` vai acumulando o resultado, um recurso da LPeg 1.1.

> [!sim] Use LPeg para
>
> Linguagens de configuração, modelos de texto, expressões digitadas pelo usuário, formatos com aninhamento.

> [!nao] Não troque tudo por ela
>
> Achar um número ou validar um CEP é trabalho para os [padrões](/conceitos/padroes-em-lua) que já vêm na Lua, sem instalar nada.

> [!atencao] A escolha é em ordem
>
> Em `P("a") + P("ab")`, a segunda opção **nunca** será usada: a primeira já serviu. Ponha a alternativa mais longa antes. É a regra que mais pega quem vem das expressões regulares.
