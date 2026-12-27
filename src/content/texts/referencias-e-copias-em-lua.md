> [!definicao]
>
> Tabelas são guardadas por **referência**: a variável contém o **endereço** da tabela. `local b = a` cria um segundo caminho para o mesmo lugar, e **não** uma cópia.

> [!analogia] Duas chaves da mesma casa
>
> Você faz uma cópia da **chave** e dá para sua irmã. Agora há duas chaves e **uma casa só**. Se ela pinta a sala de verde, você chega e encontra a sala verde. Para ter duas salas, é preciso construir **outra casa**.

```animacao
duas-chaves-lua
```

## A surpresa

```lua
local a = { cor = "azul" }
local b = a

b.cor = "verde"
print(a.cor)
```

```text
verde
```

Você mexeu em `b`, e `a` “mudou”. São dois nomes para a mesma tabela.

Com números e textos isso não acontece, porque eles não podem ser alterados por dentro. Só trocados.

## Vale também para funções

Quando você passa uma tabela a uma função, ela recebe a chave da casa:

```lua
local function envelhecer(pessoa)
  pessoa.idade = pessoa.idade + 1
end

local ana = { idade = 9 }
envelhecer(ana)
print(ana.idade)
```

```text
10
```

Às vezes é o que se quer. Quando não for, a função deve criar uma tabela nova e devolvê-la.

## Iguais ou a mesma?

```lua
local x = { 1, 2 }
local y = { 1, 2 }
local z = x

print(x == y, x == z)
```

```text
false    true
```

`==` pergunta: “é a **mesma** casa?”. Duas casas idênticas são duas casas.

## Construir outra casa

A Lua não traz uma função de copiar. Esta é a **cópia rasa**, de um nível:

```lua
local function copiar(t)
  local nova = {}
  for k, v in pairs(t) do nova[k] = v end
  return nova
end

local original = { nome = "Ana", notas = { 7, 8 } }
local copia = copiar(original)

copia.nome = "Bia"
copia.notas[1] = 0

print(original.nome, original.notas[1])
```

```text
Ana    0
```

O nome ficou protegido, mas as `notas` não: a cópia levou a **chave** da mesma tabela de notas. Para duplicar todos os níveis, use [recursão](/conceitos/recursao-em-lua):

```lua
local function copiar_tudo(v)
  if type(v) ~= "table" then return v end
  local nova = {}
  for k, item in pairs(v) do nova[k] = copiar_tudo(item) end
  return nova
end

local original = { notas = { 7, 8 } }
local copia = copiar_tudo(original)
copia.notas[1] = 0

print(original.notas[1])
```

```text
7
```

| Cópia | Duplica | Use quando |
| --- | --- | --- |
| Nenhuma, `b = a` | Nada | Você quer a mesma tabela |
| Rasa | O primeiro nível | Só há números e textos dentro |
| Profunda | Tudo | Há tabelas dentro de tabelas |

> [!nao] Não copie por medo
>
> Copiar uma tabela grande a cada chamada custa tempo e memória. Copie quando alguém vai **mudar** o que não deveria.

> [!atencao] A cópia profunda simples tem dois limites
>
> Se a tabela contém a si mesma, como um filho que aponta para o pai, a recursão não acaba. E a [metatabela](/conceitos/metatabelas-em-lua) não vai junto. Uma versão completa guarda numa tabela auxiliar o que já copiou e chama `setmetatable` no fim.
