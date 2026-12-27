> [!definicao]
>
> **Otimizar** é fazer o mesmo trabalho com menos esforço. Em Lua, os ganhos que valem a pena vêm quase todos de três ideias: **buscar menos**, **criar menos** e **copiar menos**.

> [!analogia] A ida ao mercado
>
> Você pode ir ao mercado **uma vez por ingrediente**: ovo, volta, farinha, volta. Ou fazer uma lista e ir **uma vez só**. O bolo é o mesmo. A diferença está nas viagens. Quase toda otimização é cortar viagens.

```animacao
ida-ao-mercado-lua
```

## Buscar menos

Cada `math.floor` são **duas** buscas em tabela: a global `math` e, nela, o campo `floor`. Num laço de milhões de voltas, traga para perto:

```lua
local N = 1e7

local function medir(nome, f)
  collectgarbage()
  local t = os.clock()
  f()
  print(string.format("%-10s %.2f s", nome, os.clock() - t))
end

medir("global", function()
  local s = 0
  for i = 1, N do s = s + math.floor(i / 3) end
end)

medir("local", function()
  local floor = math.floor
  local s = 0
  for i = 1, N do s = s + floor(i / 3) end
end)

medir("operador", function()
  local s = 0
  for i = 1, N do s = s + i // 3 end
end)
```

```text numa máquina de teste
global     0.34 s
local      0.29 s
operador   0.11 s
```

O operador `//` venceu os dois, porque nem função ele chama. A melhor busca é a que não existe.

## Criar menos

Uma tabela nova por volta dá trabalho duas vezes: para criar e para o [coletor](/conceitos/coletor-de-lixo-em-lua) recolher.

```lua
local function medir(nome, f)
  collectgarbage()
  local t = os.clock()
  f()
  print(string.format("%-18s %.2f s", nome, os.clock() - t))
end

medir("nova a cada volta", function()
  local s = 0
  for i = 1, 3e6 do
    local ponto = { x = i, y = i }
    s = s + ponto.x
  end
end)

medir("a mesma sempre", function()
  local s, ponto = 0, { x = 0, y = 0 }
  for i = 1, 3e6 do
    ponto.x, ponto.y = i, i
    s = s + ponto.x
  end
end)
```

```text numa máquina de teste
nova a cada volta  0.51 s
a mesma sempre     0.06 s
```

Só reaproveite quando ninguém **guardar** a tabela. Se ela for para uma lista, todos os itens serão [a mesma](/conceitos/referencias-e-copias-em-lua).

## Copiar menos

Textos não mudam, então `s = s .. pedaço` copia **tudo de novo** a cada volta. Junte no fim, com `table.concat`. A comparação está em [medir desempenho](/conceitos/medir-desempenho-em-lua).

## O que costuma render

| Troque | Por | Ganho |
| --- | --- | --- |
| Procurar numa lista | Chave de tabela | Enorme com muitos itens |
| `..` no laço | `table.concat` | Enorme com muitos pedaços |
| `table.remove(t, 1)` | [Dois índices](/conceitos/pilhas-e-filas-em-lua) | Grande em filas longas |
| Tabela nova por volta | Reaproveitar | Grande em laços quentes |
| `table.insert(t, x)` | `t[#t + 1] = x` | Pequeno |
| Global | `local` | Pequeno |

As três primeiras mudam o **método**. As outras são ajuste fino.

## A escada inteira

**Do que rende mais ao que rende menos**

```fluxo
Medir e achar o trecho
Trocar o método por um que faz menos trabalho
Tirar do laço o que não precisa estar nele
Aplicar o ajuste fino só naquele trecho
Se ainda faltar, usar LuaJIT ou escrever o trecho em C
```

> [!sim] Tirar do laço
>
> Antes de qualquer truque, pergunte: esta linha dá o **mesmo resultado** em toda volta? Se dá, ela pertence à linha de cima do `for`.

> [!nao] Não espalhe local por moda
>
> Vinte linhas de `local floor = math.floor` no topo de um arquivo que roda uma vez só atrapalham a leitura e não mudam nada.

> [!atencao] No LuaJIT, as regras mudam
>
> Ele já elimina muitas dessas buscas sozinho. Um truque que ajuda na Lua comum pode não fazer diferença ali, ou até atrapalhar. Meça **na versão em que o programa vai rodar**.
