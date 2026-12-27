> [!definicao]
>
> **UTF-8** é o jeito mais comum de guardar letras do mundo todo em bytes. Nele, as letras sem acento ocupam **1 byte**, e as outras ocupam **2 ou mais**. A Lua conta bytes, e a biblioteca `utf8` conta letras.

> [!analogia] O ônibus e os lugares
>
> Um passageiro comum ocupa **um banco**. Quem leva um violoncelo ocupa **dois**. O cobrador que conta **bancos ocupados** acha seis. O que conta **pessoas** acha quatro. Os dois estão certos: contaram coisas diferentes.

```animacao
onibus-e-violoncelo-lua
```

## Bancos e pessoas

```lua
local fruta = "maçã"

print(#fruta)
print(utf8.len(fruta))
```

```text
6
4
```

O `ç` e o `ã` levam violoncelo: dois bytes cada. 1 + 1 + 2 + 2 = 6.

## Percorrer letra por letra

```lua
for posicao, codigo in utf8.codes("pão") do
  print(posicao, codigo, utf8.char(codigo))
end
```

```text
1    112    p
2    227    ã
4    111    o
```

Veja as posições: 1, 2 e **4**. O `ã` começou no byte 2 e ocupou dois. O `codigo` é o número da letra na tabela Unicode, e `utf8.char` faz o caminho de volta.

## Cortar sem quebrar

`utf8.offset(texto, n)` diz em que **byte** começa a letra número `n`. Com isso, dá para cortar com o `sub`:

```lua
local function cortar(texto, quantas)
  local depois = utf8.offset(texto, quantas + 1)
  if not depois then return texto end
  return texto:sub(1, depois - 1)
end

print(cortar("maçã verde", 4))
print(cortar("pão", 10))
```

```text
maçã
pão
```

O corte vai até o byte **anterior** ao começo da letra seguinte.

## Conferir se o texto é válido

```lua
print(utf8.len("olá"))
print(utf8.len("ol\xE1"))
```

```text
3
nil    3
```

O segundo texto veio num formato antigo, com o `á` em um byte só. O `utf8.len` devolve `nil` e a **posição** do primeiro byte estranho. É um jeito rápido de descobrir por que um arquivo aparece com símbolos trocados.

| Quero | Use |
| --- | --- |
| Contar letras | `utf8.len(s)` |
| Percorrer | `for p, c in utf8.codes(s)` |
| Montar pelo número | `utf8.char(225)` |
| Achar o byte da letra `n` | `utf8.offset(s, n)` |

## E na 5.1?

Não há `utf8` no Redis nem no LuaJIT. Para **contar** letras, uma linha resolve. Ela conta todo byte que não seja continuação de outro:

```lua
local _, letras = ("maçã"):gsub("[^\128-\191]", "")
print(letras)
```

```text
4
```

> [!nao] Só use quando precisar
>
> Comparar, juntar, gravar em arquivo e procurar uma palavra funcionam bem com acentos, sem a `utf8`. Ela é para **contar, percorrer e cortar**.

> [!atencao] O que você vê pode ser mais de um código
>
> Alguns emojis e algumas letras acentuadas são formados por dois ou mais códigos seguidos. O `utf8.len` conta códigos, e pode dizer 2 para algo que na tela parece uma coisa só. Para contar “desenhos”, é preciso uma biblioteca de fora.
