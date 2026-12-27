> [!definicao]
>
> A sintaxe do dia a dia, sem explicação longa. Se algo aqui parecer estranho, siga o link da seção.

## Variáveis e tipos

```lua
local nome = "Ana"          -- sempre com local
local x, y = 1, 2
x, y = y, x                 -- troca
local PI <const> = 3.14     -- 5.4 em diante
local vazio                 -- nil

print(nome, x, y, PI, vazio)
print(type(nome), type(x), type(vazio), type({}), type(print))
print(tonumber("12") + 1, tostring(12) .. "!", math.type(1), math.type(1.0))
```

```text
Ana    2    1    3.14    nil
string    number    nil    table    function
13    12!    integer    float
```

| Vale como falso | Vale como verdadeiro |
| --- | --- |
| `false` e `nil` | **Todo o resto**, também `0`, `""` e `{}` |

Mais em [variáveis](/conceitos/variaveis-em-lua) e [tipos](/conceitos/tipos-em-lua).

## Operadores

```lua
print(7 / 2, 7 // 2, 7 % 2, 2 ^ 10)
print(1 == 1.0, 1 ~= 2, "a" < "b", not nil)
print(nil or "padrão", 5 and "sim" or "não")
print("a" .. "b" .. 1, #"casa", #{ 10, 20 })
print(6 & 3, 6 | 3, 6 ~ 3, 1 << 4)
```

```text
3.5    3    1    1024.0
true    true    true    true
padrão    sim
ab1    4    2
2    7    5    16
```

## Decisão e repetição

```lua
local nota = 6
if nota >= 7 then
  print("passou")
elseif nota >= 5 then
  print("recuperação")
else
  print("não passou")
end

for i = 1, 3 do io.write(i, " ") end
for i = 10, 1, -4 do io.write(i, " ") end
while nota < 8 do nota = nota + 1 end
repeat nota = nota - 1 until nota == 0
print(nota)

for i = 1, 4 do
  if i % 2 == 0 then goto continue end
  io.write(i, " ")
  ::continue::
end
print()
```

```text
recuperação
1 2 3 10 6 2 0
1 3
```

Mais em [if](/conceitos/condicionais-em-lua), [for](/conceitos/for-em-lua) e [goto](/conceitos/goto-em-lua).

## Funções

```lua
local function dividir(a, b)
  if b == 0 then return nil, "divisão por zero" end
  return a // b, a % b
end

local function somar(...)
  local total = 0
  for _, n in ipairs({ ... }) do total = total + n end
  return total, select("#", ...)
end

local function contador()
  local n = 0
  return function() n = n + 1 return n end
end

print(dividir(7, 2))
print(dividir(1, 0))
print((dividir(7, 2)))       -- parênteses: só o primeiro
print(somar(1, 2, 3))
local proximo = contador()
print(proximo(), proximo())
```

```text
3    1
nil    divisão por zero
3
6    3
1    2
```

Mais em [várias devoluções](/conceitos/varias-devolucoes-em-lua), [varargs](/conceitos/varargs-em-lua) e [closures](/conceitos/closures-em-lua).

## Tables

```lua
local lista = { "a", "b", "c" }        -- começa no 1
lista[#lista + 1] = "d"
table.insert(lista, 1, "zero")
print(table.remove(lista), #lista, table.concat(lista, ","))

local pessoa = { nome = "Ana", ["cor favorita"] = "azul" }
pessoa.idade = 30
pessoa.nome = nil                      -- apaga o campo
print(pessoa.nome, pessoa.idade, pessoa["cor favorita"])

for i, v in ipairs({ 10, 20 }) do io.write(i, "=", v, " ") end   -- em ordem
for k, v in pairs({ x = 1 }) do io.write(k, "=", v, "\n") end    -- sem ordem certa
```

```text
d    4    zero,a,b,c
nil    30    azul
1=10 2=20 x=1
```

Mais em [tables](/conceitos/tabelas-em-lua) e [percorrer](/conceitos/percorrer-tabelas-em-lua).

## Classe com metatable

```lua
local Animal = {}
Animal.__index = Animal

function Animal.novo(nome)
  return setmetatable({ nome = nome }, Animal)
end

function Animal:falar()                -- dois-pontos: recebe self
  return self.nome .. " faz barulho"
end

local Gato = setmetatable({}, { __index = Animal })
Gato.__index = Gato

function Gato.novo(nome)
  return setmetatable(Animal.novo(nome), Gato)
end

print(Animal.novo("Rex"):falar(), Gato.novo("Mia"):falar())
```

```text
Rex faz barulho    Mia faz barulho
```

| Metamétodo | Chamado em |
| --- | --- |
| `__index`, `__newindex` | Ler ou gravar um campo que **não existe** |
| `__add`, `__sub`, `__mul`, `__div`, `__mod`, `__pow`, `__unm`, `__idiv` | `+ - * / % ^`, o menos na frente, `//` |
| `__band`, `__bor`, `__bxor`, `__shl`, `__shr`, `__bnot` | `&`, `\|`, `~`, `<<`, `>>`, `~` na frente |
| `__eq`, `__lt`, `__le` | `==`, `<`, `<=` |
| `__concat`, `__len`, `__call` | `..`, `#`, usar como função |
| `__tostring`, `__name`, `__pairs` | `tostring`, nome nos erros, `pairs` |
| `__close`, `__gc`, `__mode`, `__metatable` | Fim do bloco, coleta, tabela fraca, proteger |

Mais em [classes](/conceitos/classes-em-lua) e [herança](/conceitos/heranca-em-lua).

## Erros

```lua
print(pcall(error, "falhou"))
local _, erro = pcall(function() error({ codigo = 404 }) end)
print(erro.codigo)
print(select(2, pcall(error, "sem lugar", 0)))
print(xpcall(function() return 1 + 1 end, debug.traceback))

local arquivo, motivo = io.open("nada.txt")
print(arquivo, motivo)
```

```text
false    falhou
404
sem lugar
true    2
nil    nada.txt: No such file or directory
```

Use `assert(valor, "mensagem")` para parar já. Mais em [pcall](/conceitos/pcall-em-lua) e [assert](/conceitos/assert-em-lua).

## Corrotinas

```lua
local gerar = coroutine.wrap(function()
  for i = 1, 3 do coroutine.yield(i * i) end
end)
print(gerar(), gerar(), gerar())

local co = coroutine.create(function(a)
  local b = coroutine.yield(a + 1)
  return a + b
end)
print(coroutine.resume(co, 10))
print(coroutine.resume(co, 5))
print(coroutine.status(co))
```

```text
1    4    9
true    11
true    15
dead
```

## Módulos

```lua saudacao.lua
local M = {}
function M.oi(nome) return "oi, " .. nome end
return M
```

```lua main.lua
local saudacao = require("saudacao")   -- sem .lua; ponto separa pastas
print(saudacao.oi("Ana"))
```

```bash
lua main.lua
```

```text
oi, Ana
```

## No terminal

| Quero | Digite |
| --- | --- |
| Rodar um arquivo | `lua programa.lua arg1 arg2` |
| Rodar uma linha | `lua -e 'print(1)'` |
| Rodar e continuar na conversa | `lua -i programa.lua` |
| Conferir a sintaxe | `luac -p programa.lua` |
| Instalar um pacote | `luarocks install nome` |

## O que muda entre as versões

| | 5.1 e LuaJIT | 5.4 | 5.5 |
| --- | --- | --- | --- |
| Números inteiros | Não há subtipo | Sim | Sim |
| `//`, `&`, `<<` | Não | Sim | Sim |
| `goto` | Só no LuaJIT | Sim | Sim |
| `<const>`, `<close>` | Não | Sim | Sim |
| Palavra `global` | Não | Não | Sim |
| Mudar a variável do `for` | Pode | Pode | **Erro** |
| `table.unpack` | `unpack` | Sim | Sim |
| Trocar o ambiente | `setfenv` | `_ENV` | `_ENV` |
| `utf8`, `table.move` | `move` só no LuaJIT | Sim | Sim |

Mais em [versões](/conceitos/versoes-da-lua).
