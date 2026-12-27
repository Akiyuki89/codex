> [!definicao]
>
> Um **padrão** (*pattern*) é um molde que descreve a **forma** de um texto, e não o texto exato. As funções `match`, `find`, `gmatch` e `gsub` usam padrões.

> [!analogia] O brinquedo de encaixar formas
>
> O cubo de bebê tem um furo redondo, um quadrado e um triangular. Não importa a **cor** da peça: se é redonda, passa no furo redondo. O padrão é o furo. O texto é a peça.

```animacao
brinquedo-de-encaixe-lua
```

## Os furos mais usados

| Escreva | Encaixa em |
| --- | --- |
| `%d` | Um algarismo |
| `%a` | Uma letra (de A a Z) |
| `%w` | Letra ou algarismo |
| `%s` | Espaço, tabulação ou quebra de linha |
| `%p` | Pontuação |
| `.` | Qualquer caractere |
| `[abc]` | Um destes |
| `[^abc]` | Um que **não** seja destes |

A letra maiúscula inverte: `%D` é tudo o que **não** é algarismo.

## Quantas vezes

| Escreva | Repete |
| --- | --- |
| `+` | Uma ou mais vezes |
| `*` | Zero ou mais |
| `-` | Zero ou mais, o **mínimo** possível |
| `?` | Zero ou uma |

```lua
local s = "Pedido 551, valor 30 reais"

print(s:match("%d+"))
print(s:match("valor (%d+)"))
print(s:match("dólar"))
```

```text
551
30
nil
```

O `match` devolve o **pedaço que encaixou**, ou `nil`. Na segunda linha, os parênteses pedem só o número. Eles são as [capturas](/conceitos/capturas-em-lua).

## Validar o texto inteiro

Sem amarras, o padrão se contenta com um pedaço. `^` prende no começo e `$` prende no fim:

```lua
local function cep_valido(texto)
  return texto:match("^%d%d%d%d%d%-%d%d%d$") ~= nil
end

print(cep_valido("50000-123"))
print(cep_valido("meu cep é 50000-123, tá?"))
```

```text
true
false
```

Não existe `%d{5}` na Lua. Para cinco algarismos, escreva `%d` cinco vezes. E o traço apareceu como `%-`, porque sozinho ele é um sinal de repetição.

## Guloso ou econômico

```lua
local s = "<b>oi</b> e <b>tchau</b>"

print(s:match("<b>(.*)</b>"))
print(s:match("<b>(.-)</b>"))
```

```text
oi</b> e <b>tchau
oi
```

O `*` pega **o máximo** e foi até o último `</b>`. O `-` pega **o mínimo** e parou no primeiro.

## O escape é outro

Em outras linguagens, o sinal especial é anulado com `\`. Na Lua, com `%`. Estes precisam dele: `( ) . % + - * ? [ ^ $`.

```lua
print(("R$ 9.90"):match("%$ (%d+%.%d+)"))
```

```text
9.90
```

> [!nao] Não espere uma regex completa
>
> Não há “isto **ou** aquilo” com `|`, nem repetição por número. É de propósito: o motor cabe em poucas centenas de linhas. Para formatos complicados, como um endereço da web completo ou uma linguagem, use a [LPeg](/conceitos/lpeg-em-lua).

> [!atencao] %a não conhece acentos
>
> `("maçã"):match("%a+")` devolve só `ma`. Para aceitar acentos, inclua os bytes altos: `[%a\128-\255]+`. Se o texto vier do usuário e for **parte** do padrão, escape os sinais antes: `texto:gsub("%p", "%%%0")`.
