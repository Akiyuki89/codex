> [!definicao]
>
> **JSON** é um formato de texto para trocar dados entre programas. Em Lua, uma biblioteca faz a tradução: ***encode*** transforma tabela em texto, e ***decode*** faz o caminho de volta.

> [!analogia] O móvel desmontado para viagem
>
> Um guarda-roupa montado não passa na porta. Você **desmonta**, põe numa caixa chata com instruções, e do outro lado alguém **remonta**. A caixa é o JSON. Só que ela não leva tudo: o espelho, que é de vidro, precisa ir de outro jeito.

```animacao
movel-desmontado-lua
```

## Instalar e usar

O `dkjson` é um arquivo Lua só e funciona em qualquer versão:

```bash
luarocks install dkjson
```

```lua
local json = require("dkjson")

local ana = { nome = "Ana", notas = { 7, 9.5 }, ativa = true }
print(json.encode(ana, { keyorder = { "nome", "notas", "ativa" } }))

local volta = json.decode('{"nome": "Bia", "notas": [8, 10]}')
print(volta.nome, volta.notas[2])
```

```text
{"nome":"Ana","notas":[7,9.5],"ativa":true}
Bia    10
```

O `keyorder` fixa a ordem das chaves. Sem ele, elas saem em ordem alfabética ou qualquer uma, porque uma tabela [não tem ordem](/conceitos/percorrer-tabelas-em-lua). Com `indent = true`, o texto sai em várias linhas.

## Texto quebrado

Dados de fora podem vir errados. O `dkjson` devolve `nil`, a posição e o motivo:

```lua
local json = require("dkjson")

local dados, posicao, erro = json.decode("{nome: Ana}")
print(dados, posicao, erro)
```

```text
nil    2    invalid key at line 1, column 2
```

As chaves do JSON precisam de aspas. Já o `cjson` **lança um erro** no mesmo caso. Com ele, use [pcall](/conceitos/pcall-em-lua) ou o módulo `cjson.safe`.

## O que não cabe na caixa

```lua
local json = require("dkjson")

print(json.encode({ apelido = nil, idade = 9 }))
print(json.encode({ apelido = json.null, idade = 9 }))
print(json.encode({}))
print(json.encode(setmetatable({}, { __jsontype = "object" })))
```

```text
{"idade":9}
{"apelido":null,"idade":9}
[]
{}
```

- Um campo `nil` **não existe** na tabela, então some do JSON. Para mandar `null`, use `json.null`.
- `{}` pode ser lista ou objeto. O `dkjson` escolhe `[]`. O `cjson` escolhe `{}`. A metatabela com `__jsontype` tira a dúvida.
- Funções não têm tradução. O `encode` falha com elas.

## Qual biblioteca?

| | `dkjson` | `lua-cjson` |
| --- | --- | --- |
| Escrita em | Lua | C |
| Instalar | Qualquer lugar | Precisa de compilador |
| Velocidade | Boa | Muito maior |
| Texto inválido | `nil`, posição, motivo | Lança erro |
| Já vem em | | OpenResty e Redis |

O Neovim traz as suas: `vim.json.encode` e `vim.json.decode`.

## O número que mudou

Com o `cjson`, todo número volta como decimal:

```lua
local cjson = require("cjson")
local dkjson = require("dkjson")

print(cjson.decode("[1]")[1], dkjson.decode("[1]")[1])
```

```text
1.0    1
```

Na hora de juntar com texto, isso aparece: sai `item 1.0`. Passe antes por `math.tointeger`.

> [!sim] Salvar uma tabela em arquivo
>
> `f:write(json.encode(tabela))` para gravar, `json.decode(f:read("a"))` para ler. É o caminho mais curto para guardar configuração e progresso de jogo.

> [!nao] Não monte JSON com ..
>
> `'{"nome":"' .. nome .. '"}'` quebra no dia em que o nome tiver aspas. A biblioteca cuida de aspas, acentos e quebras de linha.

> [!atencao] Confira a lista antes de mandar
>
> Uma lista com [buraco](/conceitos/buracos-em-listas-em-lua) pode virar `null` no meio, virar objeto ou dar erro, conforme a biblioteca e o tamanho do buraco. Limpe a lista antes de codificar.
