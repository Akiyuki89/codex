> [!definicao]
>
> Um **conjunto** é uma coleção sem repetição, feita para responder uma pergunta: “**isto está aqui?**”. Em Lua, é uma tabela em que o item é a **chave** e o valor é `true`.

> [!analogia] A lista na porta do prédio
>
> O porteiro tem um painel com os nomes e uma **luzinha** ao lado de cada um. Chegou a Bia? Ele olha a luz da Bia. Não lê os outros nomes. E apertar o botão da Bia duas vezes não acende duas luzes.

```animacao
painel-do-porteiro-lua
```

## Acender as luzes

```lua
local convidados = { Ana = true, Bia = true }

print(convidados["Bia"])
print(convidados["Caio"])

if convidados["Ana"] then print("pode subir") end
```

```text
true
nil
pode subir
```

Quem não está devolve `nil`, que conta como falso.

## De lista para conjunto

```lua
local function conjunto(lista)
  local c = {}
  for _, item in ipairs(lista) do c[item] = true end
  return c
end

local vogais = conjunto({ "a", "e", "i", "o", "u" })
local n = 0
for letra in ("lua cheia"):gmatch("%a") do
  if vogais[letra] then n = n + 1 end
end
print(n)
```

```text
5
```

Sem o conjunto, cada letra exigiria um laço pelas cinco vogais. Com mil palavras proibidas no lugar de cinco vogais, a diferença é enorme.

## Tirar repetidos mantendo a ordem

```lua
local function unicos(lista)
  local visto, nova = {}, {}
  for _, item in ipairs(lista) do
    if not visto[item] then
      visto[item] = true
      nova[#nova + 1] = item
    end
  end
  return nova
end

print(table.concat(unicos({ "sol", "lua", "sol", "mar", "lua" }), " "))
```

```text
sol lua mar
```

Duas tabelas trabalham juntas: `visto` lembra quem já passou, e `nova` guarda a ordem.

## Comparar grupos

```lua
local ana = { futebol = true, xadrez = true }
local bia = { xadrez = true, teatro = true }

local ambas = {}
for item in pairs(ana) do
  if bia[item] then ambas[#ambas + 1] = item end
end
print(table.concat(ambas, ", "))
```

```text
xadrez
```

| Operação | Como se faz |
| --- | --- |
| Está? | `c[item]` |
| Pôr | `c[item] = true` |
| Tirar | `c[item] = nil` |
| **União** | Copiar as chaves dos dois |
| **Interseção** | Percorrer um e testar no outro |

> [!nao] Não guarde false para tirar
>
> `c[item] = false` faz a pergunta dar certo, mas a chave continua lá e aparece no `pairs`. Para tirar de verdade, use `nil`.

> [!atencao] Tabelas como itens
>
> Uma tabela pode ser chave, e o conjunto a reconhece pelo **endereço**. `c[{ 1, 2 }]` nunca vai achar outra `{ 1, 2 }`, porque são tabelas diferentes. Para comparar pelo conteúdo, transforme em texto antes: `c["1,2"]`.
