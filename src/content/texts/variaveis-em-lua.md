> [!definicao]
>
> Uma **variável** é um nome ligado a um valor. O **escopo** é a região do programa onde esse nome é conhecido. Com `local`, o nome vale até o `end` do bloco em que nasceu.

> [!analogia] O recado no quadro da sala
>
> Uma professora escreve no **quadro da sala**. Só aquela turma lê, e no fim da aula o quadro é apagado. Se ela falar no **alto-falante do pátio**, a escola inteira ouve, e qualquer um pode responder por cima. `local` é o quadro. Global é o alto-falante.

```animacao
quadro-e-alto-falante-lua
```

## Criar e mudar

```lua
local pontos = 10
print(pontos)

pontos = pontos + 5
print(pontos)
```

```text
10
15
```

O `local` aparece **só na criação**. Para mudar o valor depois, escreva o nome sem ele. O sinal `=` quer dizer “passa a valer”, e não “é igual a”.

## Até onde o nome vale

```lua
local clima = "sol"

if true then
  local clima = "chuva"
  local guarda_chuva = "aberto"
  print("dentro:", clima, guarda_chuva)
end

print("fora:", clima, guarda_chuva)
```

```text
dentro:    chuva    aberto
fora:    sol    nil
```

Duas lições:

- O `clima` de dentro é **outra** variável, com o mesmo nome. Ele encobriu o de fora só enquanto o bloco durou.
- `guarda_chuva` acabou junto com o bloco. Do lado de fora, a Lua não conhece esse nome e responde `nil`.

## O perigo do alto-falante

Esquecer o `local` não dá erro. Dá surpresa:

```lua
local function somar(a, b)
  total = a + b -- faltou local!
  return total
end

local x = somar(2, 3)
print(total)
```

```text
5
```

O `total` vazou para o programa inteiro. Se outra função também usar um `total` global, uma estraga o valor da outra. É um dos defeitos mais comuns em Lua, e o [luacheck](/conceitos/luacheck-em-lua) encontra todos em um segundo.

## Várias de uma vez

```lua
local nome, idade, cidade = "Ana", 30
print(nome, idade, cidade)

local a, b = 1, 2
a, b = b, a
print(a, b)
```

```text
Ana    30    nil
2    1
```

Sobrou nome? Ele recebe `nil`. Sobrou valor? Ele é descartado. E a troca `a, b = b, a` funciona sem variável auxiliar, porque a Lua calcula **todo o lado direito** antes de guardar.

> [!sim] A regra de ouro
>
> Use `local` **sempre**. Além de seguro, é mais rápido: a Lua acha uma variável local direto, e uma global ela precisa procurar numa tabela.

> [!atencao] O bloco que você cria à mão
>
> `do … end` abre um bloco só para limitar nomes: o que nascer ali dentro morre ali. É útil num arquivo grande, para uma variável auxiliar não ficar à solta. Há um limite de **200** variáveis locais por função, e quem bate nele costuma estar com o arquivo grande demais.
