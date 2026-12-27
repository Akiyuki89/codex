> [!definicao]
>
> **Pilha** e **fila** são duas maneiras de decidir **quem sai primeiro**. Na pilha, sai o último que chegou. Na fila, sai o primeiro.

> [!analogia] Pratos e padaria
>
> Na pia, você põe um prato **sobre** o outro e tira sempre o **de cima**. Na padaria, quem chegou **primeiro** é atendido primeiro. Pilha é prato. Fila é padaria.

```animacao
pratos-e-padaria-lua
```

## Pilha: tudo no fim

```lua
local pratos = {}

table.insert(pratos, "azul")
table.insert(pratos, "verde")
table.insert(pratos, "lilás")

print(table.remove(pratos))
print(table.remove(pratos))
print("sobrou", pratos[#pratos])
```

```text
lilás
verde
sobrou    azul
```

Pôr e tirar do fim é rápido, seja qual for o tamanho. `pratos[#pratos]` espia o de cima sem tirar.

Pilhas aparecem no “desfazer” de um editor, no botão de voltar e na conferência de parênteses:

```lua
local function equilibrado(texto)
  local par, pilha = { [")"] = "(", ["]"] = "[" }, {}
  for c in texto:gmatch("[%(%)%[%]]") do
    if par[c] then
      if table.remove(pilha) ~= par[c] then return false end
    else
      table.insert(pilha, c)
    end
  end
  return #pilha == 0
end

print(equilibrado("(a[b])"), equilibrado("(a[b)]"))
```

```text
true    false
```

## Fila: cuidado com a posição 1

`table.remove(fila, 1)` funciona, mas empurra **todos** os outros um lugar para a frente. Numa fila longa, isso pesa.

A saída é não mover ninguém. Guarde onde a fila **começa** e onde **termina**:

```lua fila.lua
local Fila = {}
Fila.__index = Fila

function Fila.nova()
  return setmetatable({ inicio = 1, fim = 0 }, Fila)
end

function Fila:entrar(item)
  self.fim = self.fim + 1
  self[self.fim] = item
end

function Fila:sair()
  if self.inicio > self.fim then return nil end
  local item = self[self.inicio]
  self[self.inicio] = nil
  self.inicio = self.inicio + 1
  return item
end

local padaria = Fila.nova()
padaria:entrar("Ana")
padaria:entrar("Bia")
print(padaria:sair(), padaria:sair(), padaria:sair())
```

```text
Ana    Bia    nil
```

Quem anda é a **placa** de “próximo”, e não as pessoas. O `setmetatable` é o que permite escrever `padaria:entrar(...)`. Você o conhece logo adiante, em [classes em Lua](/conceitos/classes-em-lua).

| | Pilha | Fila |
| --- | --- | --- |
| Sai primeiro | O último que entrou | O primeiro que entrou |
| Entrar | `insert(t, x)` | `fim + 1` |
| Sair | `remove(t)` | `inicio + 1` |
| Exemplo | Desfazer | Tarefas à espera |

> [!nao] Não complique uma fila pequena
>
> Com algumas dezenas de itens, `table.remove(t, 1)` serve bem e tem uma linha. Troque quando a medição mostrar que pesa.

> [!atencao] Limpe o lugar de quem saiu
>
> Na `sair`, a linha `self[self.inicio] = nil` parece dispensável. Sem ela, os itens já atendidos continuam na tabela, e a memória só cresce. Num programa que fica ligado por dias, isso derruba.
