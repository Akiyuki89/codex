> [!definicao]
>
> Em Lua, apenas dois valores contam como **falso**: `false` e `nil`. **Todo o resto é verdadeiro**, inclusive o número 0 e o texto vazio `""`.

> [!analogia] A gaveta e o bilhete com zero
>
> Você pede um bilhete da gaveta. Se vier um papel escrito **“0”**, existe um bilhete. Se vier a mão **vazia**, não existe. Para a Lua, o zero é um papel: está lá. Só a mão vazia, o `nil`, e um “não” escrito, o `false`, contam como falso.

```animacao
gaveta-e-zero-lua
```

## A regra na prática

```lua
if 0 then print("zero entra") end
if "" then print("texto vazio entra") end
if nil then print("nil não entra") end
if false then print("false não entra") end
```

```text
zero entra
texto vazio entra
```

Quem vem de JavaScript, C ou Python tropeça aqui. Para saber se um número é zero, **pergunte**: `if n == 0 then`.

## O nil

`nil` é o valor de tudo que não foi definido: uma variável sem valor, um campo que não existe, um argumento que não veio.

```lua
local nome
local pessoa = { idade = 30 }

print(nome)
print(pessoa.cidade)
```

```text
nil
nil
```

Consultar o que não existe **não é erro**. O erro vem depois, quando você tenta **usar** o `nil`: somar, juntar, procurar dentro dele.

## and e or devolvem valores

Eles não respondem só `true` ou `false`. Eles devolvem **um dos dois lados**:

```lua
print(nil or "visitante")
print("Ana" or "visitante")
print(nil and "nunca chego aqui")
print("Ana" and "logada")
```

```text
visitante
Ana
nil
logada
```

| Expressão | Leia assim |
| --- | --- |
| `a or b` | Fique com `a`. Se ele for falso, fique com `b` |
| `a and b` | Se `a` for falso, pare nele. Senão, fique com `b` |

O segundo lado só é calculado se precisar.

## Os dois atalhos mais usados

**Valor padrão:**

```lua
local function saudar(nome)
  nome = nome or "visitante"
  print("Olá, " .. nome)
end

saudar("Ana")
saudar()
```

```text
Olá, Ana
Olá, visitante
```

**Escolher entre dois valores**, o que outras linguagens fazem com `? :`:

```lua
local idade = 15
local tipo = idade >= 18 and "adulto" or "menor"
print(tipo)
```

```text
menor
```

> [!nao] O atalho falha com false
>
> `ativo = ativo or true` parece dar um padrão. Mas se alguém passar `false` de propósito, o `or` o descarta e devolve `true`. Quando `false` é um valor legítimo, compare com nil: `if ativo == nil then ativo = true end`.

> [!atencao] O mesmo cuidado no ternário
>
> Em `cond and x or y`, o `x` não pode ser `false` nem `nil`. Senão o resultado será sempre `y`, mesmo com a condição verdadeira. Na dúvida, um `if` de quatro linhas é mais honesto que um atalho esperto.
