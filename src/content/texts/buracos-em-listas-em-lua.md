> [!definicao]
>
> Uma tabela tem um **buraco** quando existe um `nil` antes do último item, como em `{ "a", nil, "c" }`. Nesse caso, o operador `#` **não tem uma resposta única**, e o manual da Lua avisa disso.

> [!analogia] A escada sem um degrau
>
> Você conta os degraus subindo no escuro, com o pé. Falta o terceiro. Você pisa no vazio e conclui: “acabou, são dois”. Outra pessoa começou de cima e jura que são cinco. As duas acharam **uma borda**: um degrau que existe seguido de um vazio.

```animacao
escada-sem-degrau-lua
```

## Veja o problema

```lua tamanho.lua
local lista = { 1, 2, nil, 4 }
print(#lista)
```

Agora rode o **mesmo arquivo** em duas versões da Lua:

```bash
lua5.4 tamanho.lua
lua tamanho.lua
```

```text
4
2
```

A 5.4 disse 4, e a 5.5 disse 2. Nenhuma está errada. O `#` promete devolver **uma borda**: uma posição com valor cuja vizinha seguinte é `nil`. Aqui existem duas bordas, o 2 e o 4.

Qual das duas sai depende da versão e até de como a tabela foi montada. Não tente adivinhar.

## O ipairs é previsível, mas para cedo

```lua
for i, v in ipairs({ "pão", nil, "leite" }) do
  print(i, v)
end
```

```text
1    pão
```

O leite foi esquecido em silêncio.

## De onde vêm os buracos

```ramos
Um nil entrou na lista
Alguém apagou do meio com t[3] = nil em vez de table.remove
Uma função devolveu nil e o resultado foi guardado direto
Os argumentos de uma função tinham um nil no meio
```

## Três saídas

**1. Remova do jeito certo.** `table.remove(t, 3)` fecha o espaço.

**2. Guarde a quantidade.** O `table.pack` faz isso, no campo `n`:

```lua
local compras = table.pack("pão", nil, "leite")

for i = 1, compras.n do
  print(i, compras[i])
end
```

```text
1    pão
2    nil
3    leite
```

**3. Use um marcador** no lugar do vazio. Pode ser `false`, ou uma tabela criada só para isso:

```lua
local VAZIO = {}
local vagas = { "Ana", VAZIO, "Caio" }

for i, quem in ipairs(vagas) do
  print(i, quem == VAZIO and "livre" or quem)
end
print(#vagas)
```

```text
1    Ana
2    livre
3    Caio
3
```

Bibliotecas de JSON fazem assim: elas têm um valor próprio para o `null`, porque `nil` abriria um buraco.

> [!sim] Pense assim
>
> `nil` significa “**não há gaveta**”, e não “gaveta vazia”. Se a posição precisa existir, ponha algo nela.

> [!atencao] Nil no fim não é buraco
>
> `{ "a", "b", nil }` tem tamanho 2, sem dúvida nenhuma. O problema é só o `nil` **antes** de um item que existe.
