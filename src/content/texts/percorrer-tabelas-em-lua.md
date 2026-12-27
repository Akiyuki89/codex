> [!definicao]
>
> `ipairs` percorre a parte de **lista** de uma tabela, na ordem. `pairs` percorre **todas** as chaves, em **qualquer** ordem.

> [!analogia] O carteiro e o faxineiro
>
> O **carteiro** segue a numeração da rua: 1, 2, 3. Se o número 4 não existe, ele acha que a rua acabou. O **faxineiro** do prédio entra em todas as salas, mas na ordem que quiser. Um segue números. O outro não deixa ninguém de fora.

```animacao
carteiro-e-faxineiro-lua
```

## Os dois lado a lado

```lua
local t = { "sol", "lua", cor = "azul" }

print("ipairs:")
for i, v in ipairs(t) do print(i, v) end

print("pairs:")
for k, v in pairs(t) do print(k, v) end
```

```text
ipairs:
1    sol
2    lua
pairs:
1    sol
2    lua
cor    azul
```

O `ipairs` não viu a `cor`. O `pairs` viu tudo.

| | `ipairs` | `pairs` |
| --- | --- | --- |
| Visita | 1, 2, 3… até o primeiro `nil` | Todas as chaves |
| Ordem | Garantida | **Não** garantida |
| Use para | Listas | Dicionários |

## A ordem do pairs engana

Com poucas chaves, a ordem pode parecer certa. Rode de novo e ela pode mudar. O manual diz que ela **não é especificada**. Nunca conte com ela.

Se a ordem importa, junte as chaves e ordene:

```lua
local precos = { uva = 9, caju = 4, pera = 7 }

local nomes = {}
for nome in pairs(precos) do nomes[#nomes + 1] = nome end
table.sort(nomes)

for _, nome in ipairs(nomes) do
  print(nome, precos[nome])
end
```

```text
caju    4
pera    7
uva    9
```

Agora a saída é sempre a mesma.

## Mexer durante o passeio

Dentro de um `pairs`, você pode **trocar** o valor de uma chave que existe e pode **apagar** com `nil`:

```lua
local estoque = { uva = 0, caju = 4, pera = 0 }

for fruta, quantidade in pairs(estoque) do
  if quantidade == 0 then estoque[fruta] = nil end
end

print(estoque.uva, estoque.caju, estoque.pera)
```

```text
nil    4    nil
```

O que **não** pode é criar uma chave nova no meio. O resultado fica imprevisível: itens pulados ou repetidos. Guarde as novidades noutra tabela e junte depois.

## next, a peça por baixo

O `pairs` usa a função `next`, que recebe uma chave e devolve a seguinte. Sozinha, ela responde bem a uma pergunta comum:

```lua
print(next({}))
print(next({ "algo" }))
```

```text
nil
1    algo
```

Se `next(t)` é `nil`, a tabela está **vazia**. Isso vale para qualquer tabela, e `#t == 0` só vale para listas.

> [!nao] Não use pairs numa lista cuja ordem importa
>
> Muitas vezes sai na ordem, e você acredita. Um dia não sai. Lista é com `ipairs` ou com `for i = 1, #t`.

> [!atencao] Nem ipairs, nem pairs
>
> `for i = 1, #t do` é a terceira opção. Use quando precisar andar de trás para a frente, de dois em dois, ou comparar um item com o vizinho `t[i + 1]`.
