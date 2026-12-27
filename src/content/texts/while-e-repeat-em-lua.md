> [!definicao]
>
> Um **laço** repete um bloco. `while` repete **enquanto** a condição for verdadeira. `repeat … until` repete **até** a condição ficar verdadeira.

> [!analogia] Encher o balde e provar o arroz
>
> Com o **balde**, você olha antes: ainda cabe? Põe mais uma caneca. Se já estava cheio, não põe nenhuma. Com o **arroz**, você precisa cozinhar um pouco **antes** de provar pela primeira vez. O `while` é o balde. O `repeat` é o arroz.

```animacao
balde-e-arroz-lua
```

## while: pergunta antes

```lua
local balde = 0

while balde < 3 do
  balde = balde + 1
  print("caneca", balde)
end

print("cheio")
```

```text
caneca    1
caneca    2
caneca    3
cheio
```

Quando não se sabe quantas voltas serão, o `while` é o natural: “enquanto houver fila, atenda”.

## repeat: pergunta depois

```lua
local minutos = 0

repeat
  minutos = minutos + 5
  print("cozinhou", minutos)
until minutos >= 15

print("no ponto")
```

```text
cozinhou    5
cozinhou    10
cozinhou    15
no ponto
```

Duas diferenças para guardar:

| | `while … do … end` | `repeat … until` |
| --- | --- | --- |
| Pergunta | Antes da volta | Depois da volta |
| Mínimo de voltas | Zero | Uma |
| A condição diz quando | **Continuar** | **Parar** |
| Fecha com | `end` | `until` |

Um detalhe da Lua: a condição do `until` enxerga as variáveis `local` criadas dentro do bloco.

## break: sair no meio

```lua
local senhas = { "123", "abc", "lua55", "xyz" }
local i = 1

while true do
  if senhas[i] == "lua55" then
    print("achei na posição", i)
    break
  end
  i = i + 1
end
```

```text
achei na posição    3
```

`while true` sozinho nunca pararia. O `break` é a porta de saída. Ele só sai do laço **mais próximo**.

## O laço que não acaba

```lua
local n = 1
while n <= 3 do
  print(n)
  -- faltou: n = n + 1
end
```

Nada muda dentro do bloco, então a resposta é sempre sim. O terminal enche de `1`. Para interromper, aperte **Ctrl + C**.

> [!sim] Antes de rodar, confira
>
> Alguma linha dentro do laço **aproxima** a condição do fim? Se não houver, falta alguma coisa.

> [!atencao] Contar é trabalho do for
>
> Se você sabe quantas voltas são, ou se quer andar por uma lista, use o [for](/conceitos/for-em-lua). Ele cria a variável, soma e para sozinho. Sobra menos coisa para esquecer.
