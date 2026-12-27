> [!definicao]
>
> Uma **closure** é uma função que **se lembra** das variáveis que estavam por perto quando ela foi criada. Essas variáveis lembradas se chamam, na Lua, ***upvalues***.

> [!analogia] A mochila da escola
>
> A criança sai de casa com a **mochila**: caderno, lápis, lanche. A casa ficou para trás, mas o que está na mochila vai junto. Cada criança tem a sua, e uma não mexe na da outra. A função é a criança. A closure é a criança **com** a mochila.

```animacao
mochila-da-escola-lua
```

## A função que lembra

```lua
local function novo_contador()
  local total = 0
  return function()
    total = total + 1
    return total
  end
end

local contar = novo_contador()
print(contar())
print(contar())
print(contar())
```

```text
1
2
3
```

Siga com calma. `novo_contador` criou `total`, devolveu uma função e **terminou**. O normal seria `total` sumir. Mas a função devolvida ainda o usa, e a Lua o mantém vivo dentro da mochila.

## Cada um com a sua mochila

```lua
local function novo_contador()
  local total = 0
  return function()
    total = total + 1
    return total
  end
end

local ana, bia = novo_contador(), novo_contador()
ana()
ana()
print("ana:", ana(), "bia:", bia())
```

```text
ana:    3    bia:    1
```

Cada chamada a `novo_contador` criou um `total` **novo**.

## Fábrica de funções

Dá para configurar uma função e usá-la depois:

```lua
local function multiplicador(fator)
  return function(n)
    return n * fator
  end
end

local dobro, triplo = multiplicador(2), multiplicador(3)
print(dobro(10), triplo(10))
```

```text
20    30
```

O parâmetro `fator` também vai na mochila.

## Dividir a mochila

Duas funções criadas na **mesma** chamada dividem a mesma variável:

```lua
local function cofre(saldo)
  local function depositar(valor) saldo = saldo + valor end
  local function ver() return saldo end
  return depositar, ver
end

local depositar, ver = cofre(100)
depositar(50)
print(ver())
```

```text
150
```

Ninguém de fora alcança `saldo` diretamente. Só dá para mexer pelas duas portas oferecidas. É a base do [encapsulamento](/conceitos/encapsulamento-em-lua).

## Dentro de um laço

Cada volta do `for` cria uma variável nova, e cada função guarda a sua:

```lua
local avisos = {}
for i = 1, 3 do
  avisos[i] = function() return "aviso " .. i end
end
print(avisos[1](), avisos[3]())
```

```text
aviso 1    aviso 3
```

Quem já se queimou com isso no JavaScript antigo pode respirar.

> [!sim] Use para
>
> Contadores, valores em cache, *callbacks* que precisam de contexto, funções configuradas e dados escondidos.

> [!atencao] A mochila pesa
>
> Enquanto a função existir, tudo o que ela lembra continua na memória. Se uma closure guardada por muito tempo se lembra de uma tabela enorme, essa tabela nunca é liberada. Lembre só do que precisa: copie o campo necessário para uma variável `local` antes de criar a função.
