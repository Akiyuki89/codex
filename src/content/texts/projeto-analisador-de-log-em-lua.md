> [!definicao]
>
> Um **log** é o diário de um programa: uma linha para cada coisa que aconteceu. Vamos fazer um leitor que resume esse diário: **o que** mais pedem, **quanto** demora e **quanto** falha.

> [!analogia] Os risquinhos da apuração
>
> Na eleição da turma, alguém abre cada papel, lê o nome e faz **um risquinho** na lousa. Ninguém decora os papéis. No fim, só importam os riscos. E o papel rasurado vai para um monte separado: conta como nulo, mas **conta**.

```animacao
risquinhos-da-apuracao-lua
```

## O diário

Cada linha traz a hora, o método, o caminho, o código da resposta e o tempo:

```bash
head -4 acesso.log
wc -l < acesso.log
```

```text
2026-12-27T10:00:02 GET / 200 42ms
2026-12-27T10:00:05 GET /produtos 404 23ms
2026-12-27T10:00:07 GET /produtos 200 7ms
2026-12-27T10:00:10 GET / 200 20ms
200
```

O código começa com 2 quando deu certo, com 4 quando quem pediu errou e com 5 quando **o servidor** falhou.

## 1. Entender uma linha

Um [padrão com capturas](/conceitos/capturas-em-lua) corta a linha em cinco pedaços:

```lua analise.lua
local M = {}

local FORMA = "^(%S+) (%u+) (%S+) (%d%d%d) (%d+)ms$"

function M.novo()
  return { total = 0, falhas = 0, estranhas = 0, caminhos = {}, minutos = {} }
end

function M.somar(r, linha)
  local hora, _, caminho, codigo, ms = linha:match(FORMA)
  if not hora then
    r.estranhas = r.estranhas + 1
    return
  end

  r.total = r.total + 1
  if codigo:sub(1, 1) == "5" then r.falhas = r.falhas + 1 end

  local c = r.caminhos[caminho]
  if not c then
    c = { nome = caminho, vezes = 0, soma = 0, maior = 0 }
    r.caminhos[caminho] = c
  end
  c.vezes = c.vezes + 1
  c.soma = c.soma + tonumber(ms)
  c.maior = math.max(c.maior, tonumber(ms))

  local minuto = hora:sub(12, 16)
  r.minutos[minuto] = (r.minutos[minuto] or 0) + 1
end

function M.em_ordem(tabela, antes)
  local lista = {}
  for chave, valor in pairs(tabela) do
    lista[#lista + 1] = { chave = chave, valor = valor }
  end
  table.sort(lista, antes)
  return lista
end

return M
```

O `(tabela[x] or 0) + 1` é o risquinho na lousa. E `em_ordem` existe porque o [`pairs`](/conceitos/percorrer-tabelas-em-lua) não garante ordem nenhuma.

## 2. O relatório

```lua relatorio.lua
local analise = require("analise")

local arquivo, erro = io.open(arg[1] or "acesso.log")
if not arquivo then
  io.stderr:write("não abri: ", erro, "\n")
  os.exit(1)
end

local r = analise.novo()
for linha in arquivo:lines() do
  analise.somar(r, linha)
end
arquivo:close()

if r.total == 0 then
  print("nenhuma linha reconhecida")
  os.exit(1)
end

print(string.format("%d pedidos, %.1f%% com falha, %d linhas estranhas\n",
  r.total, r.falhas / r.total * 100, r.estranhas))

print(string.format("%-12s %6s %8s %8s", "caminho", "vezes", "media", "maior"))
local ordem = analise.em_ordem(r.caminhos, function(a, b)
  if a.valor.vezes ~= b.valor.vezes then return a.valor.vezes > b.valor.vezes end
  return a.chave < b.chave
end)
for _, item in ipairs(ordem) do
  local c = item.valor
  print(string.format("%-12s %6d %6.0fms %6dms", c.nome, c.vezes, c.soma / c.vezes, c.maior))
end

print("\npedidos por minuto")
for _, item in ipairs(analise.em_ordem(r.minutos, function(a, b) return a.chave < b.chave end)) do
  print(string.format("%s %s %d", item.chave, ("#"):rep(item.valor), item.valor))
end
```

```bash
lua relatorio.lua acesso.log
```

```text
198 pedidos, 3.0% com falha, 2 linhas estranhas

caminho       vezes    media    maior
/produtos        76     26ms     44ms
/                68     26ms     45ms
/pagar           32    471ms    797ms
/carrinho        22     27ms     42ms

pedidos por minuto
10:00 ################################ 32
10:01 ############################## 30
10:02 ############################## 30
10:03 ############################## 30
10:04 ############################# 29
10:05 ############################## 30
10:06 ################# 17
```

Leia o resultado como um detetive. A página de pagamento recebe menos da metade dos pedidos da primeira, mas é a **mais lenta** de longe, e a coluna `maior` mostra o pior caso. É por ali que se começa.

A [ordenação](/conceitos/ordenar-em-lua) usa dois critérios: a quantidade e, no empate, o nome. Sem o segundo, a ordem do empate mudaria de uma vez para outra.

## 3. E com um arquivo enorme?

Meio milhão de linhas, com o mesmo código:

```lua grande.lua
local analise = require("analise")
local r = analise.novo()
for linha in io.lines("grande.log") do
  analise.somar(r, linha)
end
collectgarbage()
print(r.total + r.estranhas .. " linhas")
print(math.ceil(collectgarbage("count")) .. " KB em uso no fim")
```

```bash
ls -lh grande.log | awk '{print $5}'
lua grande.lua
```

```text
19M
500000 linhas
87 KB em uso no fim
```

O arquivo não cabe nesse espaço, e nem precisa. Cada linha é lida, somada e esquecida. Com `arquivo:read("a")`, o texto **inteiro** iria para a memória.

## Agora é com você

1. Mostre os endereços que mais devolvem `404`.
2. Aceite `-` como nome, para ler do teclado: `cat acesso.log | lua relatorio.lua -`. O `io.stdin` já tem `lines`.
3. A média engana quando há poucos casos muito lentos. Guarde os tempos, ordene e mostre o do meio.

> [!nao] Conte o que não encaixou
>
> As duas linhas estranhas são avisos de reinício do servidor. Se o programa as pulasse calado, uma mudança no formato do log faria o relatório mostrar zero, e você acharia que está tudo bem.

> [!atencao] Mais rápido, sem mudar nada
>
> Este código não usa nada exclusivo da Lua nova, então roda igual no [LuaJIT](/conceitos/luajit): `luajit relatorio.lua acesso.log`. Para arquivos de vários gigabytes, vale medir a diferença na sua máquina.
