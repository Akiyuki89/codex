> [!definicao]
>
> Um **módulo** é um arquivo `.lua` que devolve uma **tabela** com funções e valores. Outro arquivo pede essa tabela com `require` e usa o que está dentro.

> [!analogia] A barraca da feira
>
> Cada barraca cuida de um assunto: frutas, peixes, temperos. **No balcão** está o que se vende. **Debaixo da lona** ficam as caixas e a faca do dono. Quem quer tomate vai à barraca certa e não precisa conhecer a feira inteira.

```animacao
barraca-da-feira-lua
```

## A barraca

```lua preco.lua
local M = {}

local TAXA = 8

local function em_reais(centavos)
  return string.format("R$ %.2f", centavos / 100)
end

function M.total(centavos)
  return em_reais(centavos + TAXA * 100)
end

M.moeda = "BRL"

return M
```

E quem compra nela:

```lua main.lua
local preco = require("preco")

print(preco.total(5000))
print(preco.moeda)
print(preco.em_reais)
```

```bash
lua main.lua
```

```text
R$ 58.00
BRL
nil
```

- `require("preco")` procura o arquivo `preco.lua`. O nome vai **sem** a extensão.
- `total` e `moeda` estão no balcão, dentro de `M`.
- `em_reais` e `TAXA` são `local` e não entraram em `M`. De fora, ninguém os vê.

A letra `M` é só costume. Muita gente usa o nome do módulo.

## As quatro partes

**Um módulo de cima para baixo**

```fluxo
Cria a tabela vazia: local M = {}
Carrega o que precisa, com require
Define funções locais e públicas
Termina com return M
```

O `return` precisa ser a **última** linha. Sem ele, o `require` devolve `true` em vez da tabela, e o erro aparece longe dali: `attempt to index a boolean value`.

## Um módulo pode ser uma classe

É o uso mais comum em projetos com objetos. O arquivo devolve a própria [classe](/conceitos/classes-em-lua):

```lua conta.lua
local Conta = {}
Conta.__index = Conta

function Conta.nova(saldo)
  return setmetatable({ saldo = saldo }, Conta)
end

return Conta
```

```lua main.lua
local Conta = require("conta")
print(Conta.nova(100).saldo)
```

```bash
lua main.lua
```

```text
100
```

> [!sim] Um assunto por arquivo
>
> Se você não consegue dizer em poucas palavras o que o módulo faz, provavelmente são dois. `util.lua` com quarenta funções soltas é uma gaveta de bagunça.

> [!nao] Não trabalhe ao ser carregado
>
> Carregar o módulo deve só **preparar** funções. Se ele já lê arquivos ou imprime textos no `require`, os testes e os outros módulos sofrem as consequências. Ponha isso numa função que alguém chama.

> [!atencao] Código antigo com module()
>
> Em exemplos da 5.1 você pode ver `module("preco", package.seeall)` no topo do arquivo. Isso criava globais e foi abandonado a partir da 5.2. Ao encontrar, troque pela tabela com `return`.
