> [!definicao]
>
> O tipo `number` guarda dois formatos: **inteiro**, para contar coisas, e ***float***, para medir com casas decimais. A Lua passa de um para o outro quando a conta pede.

> [!analogia] Ovos e farinha
>
> Ovo se **conta**: um, dois, três. Farinha se **mede**: 1,5 xícara. Dividir 7 ovos por 2 crianças dá 3 para cada e **sobra 1**. Dividir 7 xícaras de farinha por 2 dá **3,5** e não sobra nada. A Lua tem uma divisão para cada caso.

```animacao
ovos-e-farinha-lua
```

## As duas divisões e a sobra

```lua
print(7 / 2)
print(7 // 2)
print(7 % 2)
```

```text
3.5
3
1
```

| Operador | Pergunta que responde |
| --- | --- |
| `/` | Quanto dá, com as casas decimais? |
| `//` | Quantos inteiros cabem? (arredonda **para baixo**) |
| `%` | Quanto sobra? |

O `%` é ótimo para saber se um número é par: `n % 2 == 0`.

## Por que aparece um .0

```lua
print(10 / 2)
print(10 // 2)
print(2 ^ 3)
print(3 + 1.0)
```

```text
5.0
5
8.0
4.0
```

A barra `/` e a potência `^` **sempre** devolvem float, mesmo quando a conta é exata. E, se um dos números é float, o resultado é float. O `.0` é a etiqueta avisando.

Para saber qual você tem e para trocar:

```lua
print(math.type(5), math.type(5.0))
print(5 == 5.0)
print(math.tointeger(5.0))
print(math.floor(3.7))
```

```text
integer    float
true
5
3
```

O `math.floor` corta para baixo e devolve um inteiro.

## Arredondar

A biblioteca não traz uma função de arredondar. A receita é somar meio e cortar:

```lua
local function arredondar(x)
  return math.floor(x + 0.5)
end

print(arredondar(2.4), arredondar(2.5))
```

```text
2    3
```

Para só **mostrar** com duas casas, use [string.format](/conceitos/string-format-em-lua).

## A sobra invisível

```lua
print(0.1 + 0.2 == 0.3)
print(0.1 + 0.2)
```

```text
false
0.30000000000000004
```

A 5.5 mostra a sobra. A 5.4 e as anteriores escrevem só `0.3`, e a comparação continua dando `false`, o que confunde ainda mais.

Não é defeito da Lua. O computador guarda decimais em binário, e 0,1 em binário é uma dízima, como 1/3 é 0,333… para nós. Toda linguagem tem isso.

> [!sim] Dinheiro se conta em centavos
>
> Guarde `1990`, um inteiro, e não `19.90`. Some, compare e divida em centavos. Só na hora de mostrar, transforme em reais.

> [!atencao] O inteiro tem um teto
>
> São 64 bits: o maior inteiro é `math.maxinteger`, com 19 algarismos. Passou dele, a conta **dá a volta** e fica negativa, sem erro. Na 5.1 e no LuaJIT só existe float, e por isso lá `10 / 2` aparece como `5`. Um mesmo script pode mostrar `5` num programa e `5.0` em outro.
