> [!definicao]
>
> `string.format` monta um texto a partir de um **molde com lacunas**. Cada lacuna começa com `%` e diz **como** o valor deve aparecer.

> [!analogia] O formulário da escola
>
> “Eu, ______, autorizo ______ a ir ao passeio no dia __/__.” O papel é sempre o mesmo. Mudam os espaços preenchidos, **na ordem**. E o espaço do dia só aceita dois algarismos.

```animacao
formulario-da-escola-lua
```

## Preencher as lacunas

```lua
local frase = string.format("%s tem %d anos e mede %.2f m", "Ana", 9, 1.3)
print(frase)
```

```text
Ana tem 9 anos e mede 1.30 m
```

| Lacuna | Aceita | Mostra |
| --- | --- | --- |
| `%s` | Qualquer valor | Como texto |
| `%d` | Número inteiro | O número |
| `%f` | Número | Com casas decimais, seis se você não disser |
| `%.2f` | Número | Com **duas** casas, arredondando |
| `%x` | Número inteiro | Em hexadecimal |
| `%q` | Texto ou número | Entre aspas, pronto para a Lua ler de volta |
| `%%` | Nada | O próprio sinal de porcentagem |

## Largura e zeros

Um número entre o `%` e a letra pede uma largura mínima:

```lua
print(string.format("[%5d]", 42))
print(string.format("[%-5d]", 42))
print(string.format("[%05d]", 42))
```

```text
[   42]
[42   ]
[00042]
```

Sozinho, alinha à direita. Com `-`, à esquerda. Com `0`, completa com zeros.

## Uma tabela na tela

```lua
local itens = { { "Lapis", 2.5 }, { "Caderno", 18.9 }, { "Mochila", 120 } }

for _, item in ipairs(itens) do
  print(string.format("%-10s R$ %7.2f", item[1], item[2]))
end
```

```text
Lapis      R$    2.50
Caderno    R$   18.90
Mochila    R$  120.00
```

A largura conta bytes. Com letras acentuadas, a coluna sai torta, e por isso o exemplo usa `Lapis` sem acento.

## Hora e porcentagem

```lua
print(string.format("%02d:%02d", 7, 5))
print(string.format("%d%% concluído", 80))
```

```text
07:05
80% concluído
```

## Quando o valor não serve

```lua
print(string.format("%d", 3.7))
```

```text
lua: main.lua:1: bad argument #2 to 'format' (number has no integer representation)
stack traceback:
    [C]: in field 'format'
    main.lua:1: in main chunk
    [C]: in ?
```

`%d` quer um inteiro. Decida antes: `math.floor(3.7)` ou `%.0f`. Já `3.0` passa, porque tem um inteiro exato.

> [!sim] Prefira o molde quando há mais de dois pedaços
>
> `"Olá, " .. nome .. "! Você tem " .. n .. " recados."` cansa a vista. Com o molde, a frase inteira aparece de uma vez.

> [!atencao] Também com dois-pontos
>
> O molde é uma string, então `("%d de %d"):format(3, 10)` funciona. Os parênteses em volta do texto são obrigatórios aí.
