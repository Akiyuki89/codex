> [!definicao]
>
> Um **dicionário** é uma tabela usada para achar um valor a partir de uma **chave**, geralmente um texto. Você não procura item por item: vai direto.

> [!analogia] A agenda de telefone
>
> Para ligar para a Bia, você não lê a agenda inteira. Abre na letra B e acha. O **nome** é a chave, e o **telefone** é o valor. Dois telefones para o mesmo nome não cabem: o novo substitui o antigo.

```animacao
agenda-de-telefone-lua
```

## Consultar e guardar

```lua
local agenda = { ana = "9911", bia = "9922" }

agenda.caio = "9933"
agenda["ana"] = "9900"

print(agenda.ana, agenda.caio, agenda.duda)
```

```text
9900    9933    nil
```

Quando a chave não é um nome comum, use colchetes, também na criação:

```lua
local estados = { ["São Paulo"] = "SP", ["Pernambuco"] = "PE" }
print(estados["São Paulo"])
```

```text
SP
```

## A chave existe?

```lua
local config = { som = false }

if config.som then print("teste 1: tem som") end
if config.som ~= nil then print("teste 2: a chave existe") end
```

```text
teste 2: a chave existe
```

O primeiro teste falhou porque o valor é `false`. Se `false` pode ser um valor legítimo, pergunte por `nil`.

## Contar ocorrências

Esta é a receita mais útil do artigo:

```lua
local texto = "sol lua sol mar sol lua"
local vezes = {}

for palavra in texto:gmatch("%a+") do
  vezes[palavra] = (vezes[palavra] or 0) + 1
end

print(vezes.sol, vezes.lua, vezes.mar)
```

```text
3    2    1
```

Na primeira vez que `sol` aparece, `vezes.sol` é `nil`, e o `or 0` começa a conta do zero.

## Agrupar

A mesma ideia, com uma lista em cada chave:

```lua
local alunos = { { "Ana", "A" }, { "Bia", "B" }, { "Caio", "A" } }
local turmas = {}

for _, aluno in ipairs(alunos) do
  local nome, turma = aluno[1], aluno[2]
  turmas[turma] = turmas[turma] or {}
  table.insert(turmas[turma], nome)
end

print(table.concat(turmas.A, ", "))
```

```text
Ana, Caio
```

## Quantas chaves?

O `#` só entende listas. Num dicionário, ele costuma responder 0:

```lua
local agenda = { ana = "9911", bia = "9922" }

local n = 0
for _ in pairs(agenda) do n = n + 1 end
print(#agenda, n)
```

```text
0    2
```

> [!sim] Use dicionário quando
>
> Você vai **procurar por nome** muitas vezes. Percorrer uma lista de mil itens para achar um é lento. Ir direto pela chave leva o mesmo tempo com mil ou com um milhão.

> [!atencao] Texto ou número na chave
>
> O que chega do teclado ou de um arquivo é texto. `precos["10"]` e `precos[10]` são chaves diferentes. Se o valor “sumiu” e você jura que guardou, imprima `type(chave)` nos dois lugares.
