> [!definicao]
>
> Em Lua, uma **função é um valor**. Ela pode ser guardada numa variável, posta dentro de uma tabela, entregue a outra função ou devolvida por ela.

> [!analogia] O cartão com a receita
>
> A receita de bolo está num **cartão**. Você pode **fazer o bolo** ou pode **emprestar o cartão** para a vizinha fazer. São coisas diferentes. `bolo()` é fazer. `bolo`, sem parênteses, é o cartão.

```animacao
cartao-com-receita-lua
```

## O nome é só uma etiqueta

```lua
local dobro = function(n)
  return n * 2
end

local outra_etiqueta = dobro
print(outra_etiqueta(21))
print(type(dobro))
```

```text
42
function
```

Escrever `local function dobro(n)` é quase a mesma coisa, só mais curto. A função sem nome à direita do `=` se chama **função anônima**.

## Emprestar o cartão

A função abaixo não sabe **o que** será feito com cada item. Ela recebe a receita:

```lua
local function para_cada(lista, fazer)
  for _, item in ipairs(lista) do
    fazer(item)
  end
end

local compras = { "pão", "leite" }

para_cada(compras, print)
para_cada(compras, function(item)
  print("comprei " .. item)
end)
```

```text
pão
leite
comprei pão
comprei leite
```

Na primeira chamada, foi emprestado o próprio `print`, **sem parênteses**. Na segunda, uma receita escrita na hora. Uma função entregue assim costuma ser chamada de ***callback***.

## Uma tabela de receitas

Em vez de cinco `elseif`, guarde as funções numa tabela e escolha pela chave:

```lua
local operacoes = {
  ["+"] = function(a, b) return a + b end,
  ["-"] = function(a, b) return a - b end,
  ["*"] = function(a, b) return a * b end,
}

local function calcular(a, sinal, b)
  local operacao = operacoes[sinal]
  if not operacao then return nil, "sinal desconhecido" end
  return operacao(a, b)
end

print(calcular(6, "*", 7))
print(calcular(6, "?", 7))
```

```text
42
nil    sinal desconhecido
```

Para criar uma operação nova, acrescente uma linha na tabela. O `calcular` não muda.

## Transformar e filtrar

A Lua não traz `map` nem `filter`, mas escrevê-las leva cinco linhas:

```lua
local function mapear(lista, f)
  local nova = {}
  for i, item in ipairs(lista) do
    nova[i] = f(item)
  end
  return nova
end

local precos = { 10, 20, 30 }
local com_taxa = mapear(precos, function(p) return p + 5 end)
print(table.concat(com_taxa, " "))
```

```text
15 25 35
```

> [!sim] Use quando
>
> A mesma estrutura se repete e só **um pedaço** muda: a ordem de um [sort](/conceitos/ordenar-em-lua), o que fazer quando um botão é apertado, a regra de um filtro.

> [!nao] Os parênteses a mais
>
> `para_cada(compras, print())` **executa** o `print` antes e entrega o resultado dele, que é nada. O erro que aparece é `attempt to call a nil value (local 'fazer')`. Quando vir isso, procure um par de parênteses sobrando.

> [!atencao] Funções também se comparam
>
> `print == print` é `true`. Mas duas funções escritas iguais, em lugares diferentes, são **dois** valores. Se você precisa remover um *callback* depois, guarde a mesma função numa variável e use-a nas duas horas.
