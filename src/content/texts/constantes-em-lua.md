> [!definicao]
>
> `<const>` é uma marca que você põe numa variável `local` para dizer: **este nome não recebe outro valor**. Quem tentar leva um erro antes mesmo de o programa começar.

> [!analogia] A placa de bronze
>
> O número da casa na parede pode ser escrito a **giz** ou gravado em **bronze**. O giz qualquer um apaga. O bronze não. `<const>` grava o nome em bronze.

```animacao
placa-de-bronze-lua
```

## Gravar em bronze

```lua
local TAXA_ENTREGA <const> = 8

print(50 + TAXA_ENTREGA)
```

```text
58
```

A marca vem **depois do nome**. As maiúsculas são só costume, para o olho reconhecer uma constante.

## Tentar trocar

```lua
print("abrindo a loja")

local TAXA_ENTREGA <const> = 8
TAXA_ENTREGA = 0
```

```text
lua: main.lua:4: attempt to assign to const variable 'TAXA_ENTREGA'
```

Repare: `abrindo a loja` **não apareceu**. A Lua lê o arquivo inteiro antes de rodar, encontra a troca proibida e nem começa. É um erro barato, porque aparece logo.

## O que a placa não protege

A placa vale para o **nome**. O que está dentro da casa pode mudar:

```lua
local config <const> = { idioma = "pt" }

config.idioma = "es"
print(config.idioma)
```

```text
es
```

`config` continua apontando para a mesma tabela, e por isso a Lua aceitou. Para trancar também o conteúdo, veja [tabelas somente leitura](/conceitos/tabelas-somente-leitura-em-lua).

## Quando usar

| Use `<const>` em | Exemplo |
| --- | --- |
| Números com significado | `local MAX_VIDAS <const> = 3` |
| Atalhos para funções | `local floor <const> = math.floor` |
| Qualquer nome que não deveria mudar | O caminho de um arquivo |

Um número solto no meio do código, como `if vidas > 3`, faz o leitor perguntar “por que 3?”. Um nome responde.

## Várias na mesma linha

Cada nome precisa da própria marca:

```lua
local LARGURA <const>, ALTURA <const> = 800, 600
print(LARGURA * ALTURA)
```

```text
480000
```

Na 5.5, a marca pode vir antes e valer para todos: `local <const> LARGURA, ALTURA = 800, 600`. A 5.4 não aceita essa forma.

> [!nao] Não use em código para programas antigos
>
> Redis, Neovim, LÖVE e outros usam a 5.1 ou o LuaJIT, que não conhecem `<const>`. Lá, o jeito é escrever em `MAIUSCULAS` e confiar no combinado.

> [!atencao] Existe uma segunda marca
>
> Entre os sinais `< >` só cabem duas palavras: `const` e `close`. A `<close>` fecha um recurso sozinha no fim do bloco, como um arquivo aberto. Ela tem [artigo próprio](/conceitos/close-em-lua).
