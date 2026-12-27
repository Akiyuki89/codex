> [!definicao]
>
> `__index` diz **onde procurar** um campo que a tabela não tem. `__newindex` diz **o que fazer** quando alguém tenta criar um campo novo.

> [!analogia] O irmão mais velho
>
> Você pergunta a Pedro: “qual o telefone da vó?”. Ele não sabe e diz: “**pergunta pra minha irmã**”. Ela responde, e para você tanto faz quem sabia. O `__index` é essa frase. Se Pedro **souber**, a irmã nem é chamada.

```animacao
pergunta-pra-irma-lua
```

## Procurar em outra tabela

```lua
local padroes = { cor = "azul", tamanho = "M" }
local pedido = setmetatable({ tamanho = "G" }, { __index = padroes })

print(pedido.tamanho)
print(pedido.cor)
print(pedido.estampa)
```

```text
G
azul
nil
```

- `tamanho` estava no pedido. Fim da busca.
- `cor` não estava. A Lua foi até `padroes` e achou.
- `estampa` não existe em lugar nenhum. O resultado é `nil`, como sempre.

O pedido **não ganhou** o campo `cor`. Ele só sabe onde perguntar. Mude `padroes.cor`, e todos os pedidos sem cor própria mudam juntos.

## Decidir com uma função

```lua
local contagem = setmetatable({}, {
  __index = function(tabela, chave)
    return 0
  end,
})

contagem.gol = contagem.gol + 1
contagem.gol = contagem.gol + 1
print(contagem.gol, contagem.falta)
```

```text
2    0
```

A função recebe a tabela e a chave que faltou. Aqui, tudo o que não existe vale 0, e o `or 0` ficou dispensado.

## Interceptar a gravação

```lua
local dados = setmetatable({}, {
  __newindex = function(tabela, chave, valor)
    print("novo campo:", chave)
    rawset(tabela, chave, valor)
  end,
})

dados.nome = "Ana"
dados.nome = "Bia"
print(dados.nome)
```

```text
novo campo:    nome
Bia
```

O aviso apareceu **uma vez**. Na segunda, `nome` já existia, e o `__newindex` só cuida de campos novos.

## Por que rawset?

Dentro da função, escrever `tabela[chave] = valor` chamaria o `__newindex` outra vez, e outra, sem fim. O `rawset` grava **direto**. O `rawget` lê direto, e serve para saber o que é da própria tabela:

```lua
local padroes = { cor = "azul" }
local pedido = setmetatable({}, { __index = padroes })

print(pedido.cor, rawget(pedido, "cor"))
```

```text
azul    nil
```

| Operação | Consulta a metatabela? |
| --- | --- |
| `t.x` com `x` presente | Não |
| `t.x` com `x` ausente | `__index` |
| `t.x = v` com `x` presente | Não |
| `t.x = v` com `x` ausente | `__newindex` |
| `rawget`, `rawset` | Nunca |

> [!sim] Use __index com tabela para
>
> Valores padrão, [classes](/conceitos/classes-em-lua) e [herança](/conceitos/heranca-em-lua). É a forma mais rápida e a mais comum.

> [!atencao] A tabela padrão compartilhada
>
> Se `padroes` tiver uma lista dentro, `pedido.itens` devolve **a lista dos padrões**. Um `table.insert(pedido.itens, x)` muda a de todo mundo, porque isso não grava um campo novo no pedido, só mexe na lista. Crie listas próprias para cada objeto.
