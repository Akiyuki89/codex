> [!definicao]
>
> O `for` repete um número **conhecido** de vezes. Há dois: o **numérico**, que conta, e o **genérico**, que visita cada item de uma coleção.

> [!analogia] A escada e o carteiro
>
> Subir uma **escada** de dez degraus é o for numérico: do 1 ao 10, um por vez, ou de dois em dois se você tiver perna. O **carteiro** é o for genérico: ele não conta, ele passa **em cada casa** da rua.

```animacao
escada-e-carteiro-lua
```

## Contar

```lua
for degrau = 1, 4 do
  print("degrau", degrau)
end
```

```text
degrau    1
degrau    2
degrau    3
degrau    4
```

O último número **entra**. São quatro voltas, e não três.

## Escolher o passo

```lua
for n = 10, 0, -5 do
  print(n)
end

for par = 2, 8, 2 do
  io.write(par, " ")
end
print()
```

```text
10
5
0
2 4 6 8
```

O terceiro número é o tamanho do passo. Negativo, conta para trás. Sem ele, o passo é 1. O `io.write` mostra sem pular linha.

Se o início já passou do fim, o laço não roda nenhuma vez, e isso não é erro:

```lua
for i = 5, 1 do print("nunca aparece") end
print("seguiu em frente")
```

```text
seguiu em frente
```

## Visitar cada casa

```lua
local rua = { "Ana", "Bia", "Caio" }

for numero, morador in ipairs(rua) do
  print(numero, morador)
end
```

```text
1    Ana
2    Bia
3    Caio
```

`ipairs` entrega, a cada volta, a **posição** e o **item**. Para tabelas com chaves de texto, use `pairs`. A diferença entre os dois está em [percorrer tabelas](/conceitos/percorrer-tabelas-em-lua).

Se a posição não interessa, o costume é chamá-la de `_`:

```lua
for _, morador in ipairs({ "Ana", "Bia" }) do
  print("carta para " .. morador)
end
```

```text
carta para Ana
carta para Bia
```

## A variável é do laço

Ela nasce e morre ali dentro. E, na 5.5, ninguém pode trocar o valor dela:

```lua
for i = 1, 3 do
  i = i * 10
  print(i)
end
```

```text
lua: main.lua:2: attempt to assign to const variable 'i'
```

Na 5.4 essa troca era aceita, e confundia. Nas duas versões, o certo é criar outra:

```lua
for i = 1, 3 do
  local dezena = i * 10
  print(dezena)
end
```

```text
10
20
30
```

> [!nao] Não tente mudar o fim no meio
>
> O início, o fim e o passo são calculados **uma vez**, antes da primeira volta. Mudar depois a variável que você usou como fim não encurta o laço. Para sair antes, use `break`.

> [!atencao] Passo com casas decimais pede cuidado
>
> `0.1` não é exato no computador, como você viu em [números](/conceitos/numeros-em-lua), e a última volta pode sumir. Conte com inteiros e divida dentro do laço: `for i = 0, 10 do local x = i / 10 … end`.
