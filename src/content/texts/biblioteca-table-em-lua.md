> [!definicao]
>
> `table` é a biblioteca de **funções para listas**. Ela é curta: oito funções na 5.5. Todas esperam uma sequência com chaves 1, 2, 3, sem buracos.

> [!analogia] A caixa de costura
>
> Dentro dela há **linha** para juntar retalhos num pano só, **tesoura** para separar, **alfinetes** para levar um pedaço de um lugar a outro. Cada ferramenta faz uma coisa, e todas trabalham com pano.

```animacao
caixa-de-costura-lua
```

## concat: juntar num texto

```lua
local dias = { "seg", "ter", "qua", "qui" }

print(table.concat(dias))
print(table.concat(dias, ", "))
print(table.concat(dias, " > ", 2, 3))
```

```text
segterquaqui
seg, ter, qua, qui
ter > qua
```

O segundo argumento é o separador. O terceiro e o quarto escolhem de onde até onde.

Só entram textos e números. Um `true` no meio dá erro, e a mensagem diz a posição:

```lua
print(table.concat({ "a", true, "c" }))
```

```text
lua: main.lua:1: invalid value (boolean) at index 2 in table for 'concat'
…
```

## unpack e pack

```lua
local ponto = { 10, 20 }

local function mover(x, y)
  return "indo para " .. x .. "," .. y
end

print(mover(table.unpack(ponto)))
```

```text
indo para 10,20
```

O `unpack` serve quando a função quer argumentos separados e você tem uma lista. Ele aceita de onde até onde: `table.unpack(t, 2, 4)`. Os detalhes estão em [várias devoluções](/conceitos/varias-devolucoes-em-lua).

## move: levar um trecho

`table.move(origem, de, ate, destino, para)` copia de `de` até `ate` da origem para a posição `destino`. Serve para juntar duas listas:

```lua
local a = { "sol", "lua" }
local b = { "mar", "rio" }

table.move(b, 1, #b, #a + 1, a)
print(table.concat(a, " "))
```

```text
sol lua mar rio
```

Leia: “leve de `b`, do 1 ao fim, para `a`, a partir da posição seguinte à última”. Existe desde a 5.3.

## create: reservar lugar

Se você sabe que vai guardar dez mil itens, avise antes. A Lua já separa o espaço e não precisa crescer a tabela várias vezes:

```lua
local quadrados = table.create(5)
for i = 1, 5 do quadrados[i] = i * i end
print(table.concat(quadrados, " "))
```

```text
1 4 9 16 25
```

É novidade da **5.5**. A tabela nasce **vazia**: o tamanho dela é 0 até você guardar algo.

## O quadro completo

| Função | Faz |
| --- | --- |
| `insert`, `remove` | Põe e tira ([listas](/conceitos/listas-em-lua)) |
| `sort` | [Ordena](/conceitos/ordenar-em-lua) |
| `concat` | Junta em texto |
| `pack`, `unpack` | Empacota e espalha valores |
| `move` | Copia um trecho |
| `create` | Reserva espaço (5.5) |

> [!nao] Não espere map, filter ou slice
>
> A biblioteca é pequena de propósito. Um pedaço de lista se faz com `table.move(t, 2, 4, 1, {})`, que copia para uma tabela nova e a devolve. As outras cabem em cinco linhas suas.

> [!atencao] As contas nas pontas
>
> O `unpack` com uma lista enorme falha com `too many results to unpack`, porque cada valor ocupa um lugar na pilha. Para milhares de itens, use um laço. E na 5.1 ele se chama só `unpack`, sem o `table.`.
