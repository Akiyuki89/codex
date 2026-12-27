> [!definicao]
>
> `math` é a biblioteca de **matemática**: arredondamento, maior e menor, raiz, seno, cosseno e constantes como o pi.

> [!analogia] O estojo de geometria
>
> Régua, compasso, esquadro e transferidor. Você não desenha com todos ao mesmo tempo. Mas, quando precisa de um círculo, o compasso já está ali, e ninguém inventa um com barbante.

```animacao
estojo-de-geometria-lua
```

## Arredondar

```lua
print(math.floor(3.7), math.ceil(3.2))
print(math.floor(-3.7), math.ceil(-3.2))
print(math.abs(-5))
```

```text
3    4
-4    -3
5
```

O `floor` vai sempre para **baixo**, e abaixo de -3,7 está o -4. Para o inteiro mais próximo, use `math.floor(x + 0.5)`.

## Prender entre dois limites

Uma das linhas mais úteis num jogo. A vida não passa de 100 nem fica negativa:

```lua
local function limitar(x, minimo, maximo)
  return math.max(minimo, math.min(maximo, x))
end

print(limitar(130, 0, 100), limitar(-5, 0, 100), limitar(42, 0, 100))
```

```text
100    0    42
```

Leia de dentro para fora: o menor entre o valor e o teto, e depois o maior entre isso e o piso.

## O maior de uma lista

```lua
local notas = { 7, 9.5, 8 }
print(math.max(table.unpack(notas)))

local menor = math.huge
for _, n in ipairs(notas) do
  if n < menor then menor = n end
end
print(menor)
```

```text
9.5
7
```

O `math.huge` é maior que qualquer número. Começando por ele, o primeiro item da lista já o substitui. Para listas grandes, o laço é mais seguro que o `unpack`.

## Distância e direção

```lua
local dx, dy = 3, 4
print(math.sqrt(dx * dx + dy * dy))
print(math.deg(math.atan(dy, dx)))
```

```text
5.0
53.13010235415598
```

A primeira linha é o teorema de Pitágoras. A segunda responde “para que lado fica o alvo?”, em graus. O `math.atan` recebe **y antes de x**. Na 5.1 e no LuaJIT, essa versão de dois argumentos se chama `math.atan2`.

## Ângulos

As funções esperam **radianos**. Uma volta inteira tem 2π:

```lua
local angulo = math.rad(30)
print(string.format("%.3f %.3f", math.sin(angulo), math.cos(angulo)))
```

```text
0.500 0.866
```

| Função | Faz |
| --- | --- |
| `math.sqrt(x)` | Raiz quadrada. Igual a `x ^ 0.5` |
| `math.pi` | 3,14159… |
| `math.fmod(a, b)` | Resto com o sinal do primeiro. O `%` usa o do segundo |
| `math.tointeger(x)` | Inteiro, ou nada se houver casas decimais |
| `math.type(x)` | `integer` ou `float` |
| `math.log(x, base)` | Logaritmo |

> [!nao] Não escreva 3.14
>
> `math.pi` tem todas as casas que o computador consegue guardar. Um 3,14 à mão gera um erro que cresce em contas longas.

> [!atencao] Funções que sumiram
>
> `math.pow`, `math.log10`, `math.cosh` e `math.atan2` são da 5.1. Hoje, escreva `x ^ y`, `math.log(x, 10)` e `math.atan(y, x)`. Em alguns programas elas ainda respondem, por compatibilidade. Não conte com isso.
