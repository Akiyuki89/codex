> [!definicao]
>
> Um **operador** é um sinal que combina valores e entrega um resultado: `+` soma, `==` compara, `..` junta textos. A **precedência** é a ordem em que eles são resolvidos.

> [!analogia] A fila preferencial do banco
>
> Quem tem prioridade é atendido primeiro, mesmo que tenha chegado depois. A multiplicação tem senha preferencial, a soma não. **Parênteses** são o gerente dizendo: “este aqui passa na frente de todos”.

```animacao
fila-preferencial-lua
```

## Contas

```lua
print(2 + 3 * 4)
print((2 + 3) * 4)
print(2 ^ 10)
print(-7 // 2, 17 % 5)
```

```text
14
20
1024.0
-4    2
```

O `^` é potência e sempre devolve um número com casas decimais. As duas divisões têm [explicação própria](/conceitos/numeros-em-lua). Note que `-7 // 2` dá `-4`: a divisão inteira vai para **baixo**, e para baixo de -3,5 fica o -4.

## Comparações

```lua
print(3 == 3, 3 ~= 4, 3 < 4, 3 >= 4)
print("10" == 10)
print("abacaxi" < "banana")
```

```text
true    true    true    false
false
true
```

- `==` com tipos diferentes responde `false`, sem erro.
- Textos são comparados letra por letra, como num dicionário.
- Já `<` e `>` entre tipos diferentes **quebram** o programa:

```lua
print("10" < 5)
```

```text
lua: main.lua:1: attempt to compare string with number
stack traceback:
    main.lua:1: in main chunk
    [C]: in ?
```

## Textos

```lua
local item = "maçã"
print("Levei " .. 3 .. " " .. item .. "s")
print(#"lua")
```

```text
Levei 3 maçãs
3
```

`..` junta, e aceita números. `#` conta o tamanho. Deixe um espaço em volta do `..` quando houver número: `3..4` confunde a Lua, que lê o ponto como casa decimal.

## Quem vem primeiro

Do mais apressado para o mais paciente:

| Ordem | Operadores |
| --- | --- |
| 1 | `^` |
| 2 | `not`, `#`, `-` (sinal de negativo), `~` |
| 3 | `*`, `/`, `//`, `%` |
| 4 | `+`, `-` |
| 5 | `..` |
| 6 | `<<`, `>>`, depois `&`, `~`, `\|` (bits) |
| 7 | `<`, `>`, `<=`, `>=`, `~=`, `==` |
| 8 | `and` |
| 9 | `or` |

O caso que mais engana está na linha 2:

```lua
local nome = "Ana"
print(not nome == "Bia")
print(not (nome == "Bia"))
```

```text
false
true
```

Na primeira linha, o `not` agiu **antes** do `==`. Virou `false == "Bia"`, que é `false`. Os parênteses consertam. Melhor ainda é escrever `nome ~= "Bia"`.

## Operadores de bits

Desde a 5.3 existem `&`, `|`, `~`, `<<` e `>>`, que mexem nos zeros e uns de um inteiro. Aparecem em protocolos de rede e em jogos. Um uso comum é guardar várias chaves de liga e desliga num número só:

```lua
local LER, ESCREVER = 1, 2
local permissao = LER | ESCREVER

print(permissao, permissao & ESCREVER ~= 0)
```

```text
3    true
```

> [!nao] Não procure pelo +=
>
> `x += 1` e `x++` não existem na Lua. Escreva `x = x + 1`. A Luau, do Roblox, tem o `+=`, e é daí que vem a confusão.

> [!atencao] Igualdade de tabelas compara o endereço
>
> `{} == {}` é `false`. Duas tabelas com o mesmo conteúdo são **duas** tabelas. O `==` só dá `true` quando os dois lados são a mesma, como você verá em [referências e cópias](/conceitos/referencias-e-copias-em-lua).
