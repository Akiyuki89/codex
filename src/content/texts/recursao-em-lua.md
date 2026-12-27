> [!definicao]
>
> **Recursão** é quando uma função **chama a si mesma** para resolver uma parte menor do problema. Uma **chamada de cauda** é uma chamada que fica por último no `return`, e a Lua a executa sem acumular nada.

> [!analogia] As bonecas russas
>
> Você abre a boneca e acha outra dentro. Abre, e acha outra. Uma hora aparece a **menorzinha**, que não abre. Aí você para. Sem a menorzinha, você abriria para sempre. Ela é o **caso base**.

```animacao
bonecas-russas-lua
```

## Abrir as bonecas

```lua
local boneca = { cor = "azul", dentro = { cor = "verde", dentro = { cor = "lilás" } } }

local function contar(b)
  if b == nil then
    return 0
  end
  return 1 + contar(b.dentro)
end

print(contar(boneca))
```

```text
3
```

- O **caso base**: não há boneca, a resposta é 0.
- O **passo**: esta boneca vale 1, mais o que houver dentro dela.

Recursão brilha quando a estrutura contém **outra igual a ela**: pastas dentro de pastas, menus dentro de menus, tabelas dentro de tabelas.

## Tabelas dentro de tabelas

```lua
local pastas = { fotos = { praia = {}, festa = {} }, textos = {} }

local function mostrar(pasta, nivel)
  local nomes = {}
  for nome in pairs(pasta) do nomes[#nomes + 1] = nome end
  table.sort(nomes)

  for _, nome in ipairs(nomes) do
    print(string.rep("  ", nivel) .. nome)
    mostrar(pasta[nome], nivel + 1)
  end
end

mostrar(pastas, 0)
```

```text
fotos
  festa
  praia
textos
```

## A pilha tem limite

Cada chamada que espera a de dentro ocupa um lugar na **pilha**. Com muitas esperando, acaba o espaço:

```lua
local function somar_ate(n)
  if n == 0 then return 0 end
  return n + somar_ate(n - 1)
end

print(somar_ate(1000))
print(somar_ate(1000000))
```

```text
500500
lua: main.lua:3: stack overflow
stack traceback:
…
```

O `n +` obriga a função a **esperar** a resposta para depois somar. Um milhão esperando é demais.

## A chamada de cauda

Se a chamada é a **última coisa**, não há o que esperar. A Lua troca uma pela outra, sem ocupar a pilha:

```lua
local function somar_ate(n, total)
  total = total or 0
  if n == 0 then return total end
  return somar_ate(n - 1, total + n)
end

print(somar_ate(1000000))
```

```text
500000500000
```

O truque foi levar o resultado parcial num parâmetro. A regra é rígida: só conta como cauda o formato `return f(...)`.

| Escrito assim | É de cauda? |
| --- | --- |
| `return f(n - 1)` | Sim |
| `return n + f(n - 1)` | Não: falta somar |
| `return (f(n - 1))` | Não: os parênteses ainda ajustam o resultado |
| `f(n - 1)` sem `return` | Não |

> [!nao] Não use recursão para contar
>
> Para ir de 1 a 100, um `for` é mais claro e mais rápido. Guarde a recursão para o que tem formato de boneca russa.

> [!atencao] O rastro some
>
> Como a chamada de cauda não guarda por onde passou, ela não aparece na lista de chamadas de um erro. No lugar, a Lua escreve `(...tail calls...)`. Se um erro parecer vir do nada, essa linha explica por quê.
