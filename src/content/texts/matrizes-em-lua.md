> [!definicao]
>
> Uma **matriz** é uma grade de linhas e colunas. Em Lua, ela é uma **lista de linhas**, e cada linha é uma lista de casas.

> [!analogia] A sala de cinema
>
> Seu ingresso diz “fileira 3, poltrona 5”. Você acha **a fileira** primeiro, e só depois anda até **a poltrona**. `sala[3][5]` é esse mesmo caminho, na mesma ordem.

```animacao
sala-de-cinema-lua
```

## Montar a sala

```lua
local sala = {
  { "Ana", "-", "-" },
  { "-", "Bia", "-" },
}

print(sala[2][2])
print("fileiras:", #sala, "poltronas:", #sala[1])
```

```text
Bia
fileiras:    2    poltronas:    3
```

`sala[2]` devolve a segunda linha inteira. O segundo `[2]` pega a casa dentro dela.

## Criar com laços

```lua
local function nova_grade(linhas, colunas, valor)
  local grade = {}
  for y = 1, linhas do
    grade[y] = {}
    for x = 1, colunas do
      grade[y][x] = valor
    end
  end
  return grade
end

local mapa = nova_grade(3, 5, ".")
mapa[2][4] = "@"

for _, linha in ipairs(mapa) do
  print(table.concat(linha, " "))
end
```

```text
. . . . .
. . . @ .
. . . . .
```

O costume é chamar a linha de `y` e a coluna de `x`, como num mapa. Repare que o `y` vem primeiro.

## A linha repetida

Este erro parece mágica ruim:

```lua
local linha = { ".", "." }
local mapa = { linha, linha }

mapa[1][1] = "@"
print(mapa[1][1], mapa[2][1])
```

```text
@    @
```

Você mudou uma fileira, e a outra mudou junto. As duas são **a mesma tabela**, por [referência](/conceitos/referencias-e-copias-em-lua). Por isso o `grade[y] = {}` fica **dentro** do laço: cada volta cria uma linha nova.

## Olhar os vizinhos

Num jogo, é comum contar o que há em volta. Nas bordas, a linha vizinha não existe:

```lua
local campo = {
  { 0, 1, 0 },
  { 1, 0, 1 },
}

local function vizinhos(y, x)
  local total = 0
  for dy = -1, 1 do
    for dx = -1, 1 do
      local linha = campo[y + dy]
      if (dy ~= 0 or dx ~= 0) and linha and linha[x + dx] == 1 then
        total = total + 1
      end
    end
  end
  return total
end

print(vizinhos(2, 2), vizinhos(1, 1))
```

```text
3    2
```

O teste `linha and linha[x + dx]` evita procurar dentro de `nil`. Já a **coluna** fora da borda não dá erro: devolve `nil`, que é diferente de 1.

## Grade quase vazia

Se só poucas casas têm algo, num mapa enorme, não crie as vazias. Use a posição como chave de texto:

```lua
local tesouros = {}
tesouros["120,45"] = "ouro"

local x, y = 120, 45
print(tesouros[x .. "," .. y])
```

```text
ouro
```

> [!sim] Escolha uma ordem e não mude
>
> Linha primeiro, coluna depois, no programa inteiro. Metade dos defeitos com grades é um `[x][y]` onde deveria ser `[y][x]`.

> [!atencao] Números sem .0 na chave
>
> `(10 / 2) .. ",1"` na Lua 5.5 dá `"5.0,1"`, e a chave não bate com `"5,1"`. Use `//` ou `math.floor` quando a posição vier de uma [divisão](/conceitos/numeros-em-lua).
