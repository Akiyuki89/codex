> [!definicao]
>
> Vamos construir o `anota`, que você usa assim: `lua anota.lua nova comprar pão`, `lua anota.lua lista`, `lua anota.lua feita 1`. As tarefas ficam guardadas num arquivo de texto.

> [!analogia] O caderno de fiado da venda
>
> O dono da venda anota cada compra numa linha e risca quando pagam. O caderno é simples: qualquer pessoa abre e lê. E quando a página fica feia, ele **copia tudo numa folha limpa** e só depois joga a velha fora. Nunca há um momento sem caderno.

```animacao
caderno-de-fiado-lua
```

## O plano

```arvore
anota/
├── tarefas.lua           # as regras e o arquivo
├── anota.lua             # os comandos
└── spec/
    └── tarefas_spec.lua  # os testes
```

O arquivo guarda uma tarefa por linha, com uma marca na frente:

```text tarefas.txt
[ ] comprar pão
[x] pagar a luz
```

## 1. As regras

```lua tarefas.lua
local M = {}

function M.nova(lista, texto)
  texto = texto:gsub("%s+", " "):match("^ ?(.-) ?$")
  if texto == "" then
    return nil, "escreva a tarefa"
  end
  lista[#lista + 1] = { texto = texto, feita = false }
  return #lista
end

function M.concluir(lista, numero)
  local tarefa = lista[numero]
  if not tarefa then
    return nil, "não existe a tarefa " .. tostring(numero)
  end
  tarefa.feita = true
  return tarefa
end

function M.para_linha(tarefa)
  return (tarefa.feita and "[x] " or "[ ] ") .. tarefa.texto
end

function M.de_linha(linha)
  local marca, texto = linha:match("^%[([ x])%] (.+)$")
  if not marca then return nil end
  return { texto = texto, feita = marca == "x" }
end

function M.abrir(caminho)
  local lista = {}
  local arquivo = io.open(caminho, "r")
  if not arquivo then return lista end
  for linha in arquivo:lines() do
    lista[#lista + 1] = M.de_linha(linha)
  end
  arquivo:close()
  return lista
end

function M.salvar(lista, caminho)
  local nova = caminho .. ".nova"
  local arquivo, erro = io.open(nova, "w")
  if not arquivo then return nil, erro end
  for _, tarefa in ipairs(lista) do
    arquivo:write(M.para_linha(tarefa), "\n")
  end
  arquivo:close()
  return os.rename(nova, caminho)
end

return M
```

Três detalhes:

- Quem erra devolve [`nil` e uma mensagem](/conceitos/nil-e-mensagem-em-lua). Nada de derrubar o programa por uma tarefa que não existe.
- Se `de_linha` não reconhece a linha, ela é pulada, porque guardar `nil` no fim da lista não muda nada.
- `os.rename` troca a folha de uma vez. Se a luz cair no meio da escrita, o arquivo antigo continua inteiro.

## 2. Os comandos

Cada comando é uma função dentro de uma tabela. Assim não há uma fila de `if`:

```lua anota.lua
local tarefas = require("tarefas")
local caminho = os.getenv("ANOTA_ARQUIVO") or "tarefas.txt"

local comandos = {}

function comandos.nova(lista, argumentos)
  local numero, erro = tarefas.nova(lista, table.concat(argumentos, " "))
  if not numero then return nil, erro end
  return "anotada com o número " .. numero
end

function comandos.lista(lista)
  if #lista == 0 then return "nada por aqui" end
  local linhas = {}
  for i, tarefa in ipairs(lista) do
    linhas[i] = string.format("%2d %s", i, tarefas.para_linha(tarefa))
  end
  return table.concat(linhas, "\n")
end

function comandos.feita(lista, argumentos)
  local tarefa, erro = tarefas.concluir(lista, tonumber(argumentos[1]))
  if not tarefa then return nil, erro end
  return "feita: " .. tarefa.texto
end

local function principal(nome, ...)
  local comando = comandos[nome]
  if not comando then
    return nil, "use: nova <texto>, lista ou feita <número>"
  end
  local lista = tarefas.abrir(caminho)
  local resposta, erro = comando(lista, { ... })
  if not resposta then return nil, erro end
  local salvou, falha = tarefas.salvar(lista, caminho)
  if not salvou then return nil, falha end
  return resposta
end

local resposta, erro = principal(...)
if not resposta then
  io.stderr:write("anota: ", erro, "\n")
  os.exit(1)
end
print(resposta)
```

No arquivo principal, os três pontos são o que veio do [terminal](/conceitos/linha-de-comando-em-lua).

## 3. Usar

```bash
lua anota.lua nova comprar   pão
lua anota.lua nova pagar a luz
lua anota.lua feita 2
lua anota.lua lista
```

```text
anotada com o número 1
anotada com o número 2
feita: pagar a luz
 1 [ ] comprar pão
 2 [x] pagar a luz
```

E quando a pessoa erra:

```bash
lua anota.lua feita 9
lua anota.lua apagar
```

```text
anota: não existe a tarefa 9
anota: use: nova <texto>, lista ou feita <número>
```

O programa termina com código 1 nesses casos. Assim, outro programa que chame o `anota` sabe que deu errado.

## 4. Testar as regras

Sem terminal e sem arquivo, porque o módulo não depende deles:

```lua spec/tarefas_spec.lua
local tarefas = require("tarefas")

describe("tarefas", function()
  it("recusa texto vazio", function()
    local numero, erro = tarefas.nova({}, "   ")
    assert.is_nil(numero)
    assert.are.equal("escreva a tarefa", erro)
  end)

  it("vai para o arquivo e volta igual", function()
    local tarefa = { texto = "pagar a luz", feita = true }
    assert.are.same(tarefa, tarefas.de_linha(tarefas.para_linha(tarefa)))
  end)
end)
```

```bash
busted
```

```text
++
2 successes / 0 failures / 0 errors / 0 pending : 0.000544 seconds
```

## Agora é com você

1. Crie o comando `apagar`. O `table.remove` ajuda.
2. Faça `lista` mostrar primeiro o que falta, sem mudar os números.
3. Guarde a data de cada tarefa com [`os.date`](/conceitos/datas-em-lua).

> [!nao] No Windows
>
> Lá, `os.rename` falha se o arquivo de destino já existir. Apague o antigo antes, com `os.remove(caminho)`. Você perde a troca de uma vez só, mas o arquivo `.nova` ainda está lá se algo falhar.

> [!atencao] Dois ao mesmo tempo
>
> Se dois terminais rodarem `anota nova` no mesmo instante, um pode apagar o que o outro escreveu. Para um caderno pessoal, tudo bem. Para várias pessoas, é hora de um banco de dados.
