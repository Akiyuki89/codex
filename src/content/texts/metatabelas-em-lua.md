> [!definicao]
>
> Uma **metatabela** (*metatable*) é uma tabela que diz **como outra tabela deve se comportar** em situações especiais: ser somada, ser chamada como função, não ter o campo procurado. Cada instrução é um **metamétodo**, com nome fixo, como `__index` ou `__add`.

> [!analogia] O manual de exceções da recepcionista
>
> A recepcionista resolve o dia a dia sozinha. Quando aparece um pedido estranho, “quero somar duas salas”, ela abre a **pasta de instruções** debaixo do balcão. Se a pasta explica, ela faz. Se não explica, ela diz que não é possível. A pasta é a metatabela.

```animacao
pasta-da-recepcionista-lua
```

## Sem instruções, não dá

```lua
local a = { valor = 10 }
local b = { valor = 5 }
print(a + b)
```

```text
lua: main.lua:3: attempt to perform arithmetic on a table value (local 'a')
stack traceback:
    main.lua:3: in main chunk
    [C]: in ?
```

A Lua não sabe somar tabelas. Qual campo ela somaria?

## Entregar a pasta

```lua
local instrucoes = {
  __add = function(x, y)
    return x.valor + y.valor
  end,
}

local a = setmetatable({ valor = 10 }, instrucoes)
local b = setmetatable({ valor = 5 }, instrucoes)

print(a + b)
```

```text
15
```

- `setmetatable(tabela, metatabela)` faz a ligação e **devolve a própria tabela**. Por isso cabe tudo numa linha.
- `__add`, com **dois** sublinhados, é o nome que a Lua procura quando vê um `+`.
- `a` e `b` dividem a mesma pasta.

## O caminho da Lua

**a + b**

```fluxo
Os dois são números? Some e pronto
Um deles tem metatabela com __add? Chame essa função
Nenhum tem? Erro: attempt to perform arithmetic on a table value
```

Números e textos comuns nunca passam por aqui. A metatabela só entra quando falta resposta.

## Os metamétodos por assunto

| Assunto | Nomes | Artigo |
| --- | --- | --- |
| Campo que falta | `__index`, `__newindex` | [Campos](/conceitos/index-e-newindex-em-lua) |
| Contas e comparações | `__add`, `__eq`, `__lt`… | [Operadores](/conceitos/operadores-com-metatabelas-em-lua) |
| Texto, chamada e tamanho | `__tostring`, `__call`, `__len` | [Aparência](/conceitos/tostring-call-e-len-em-lua) |
| Fim da vida | `__close`, `__gc` | [close](/conceitos/close-em-lua) e [finalizadores](/conceitos/finalizadores-em-lua) |

## Você já usava uma

Todo texto tem uma metatabela, e é ela que permite escrever `("lua"):upper()`:

```lua
local mt = getmetatable("qualquer texto")
print(mt.__index == string)
```

```text
true
```

O texto não tem campo `upper`. A Lua abre a pasta, vê `__index = string` e procura lá.

> [!nao] Não use para impressionar
>
> Uma soma que grava em disco ou um campo que muda sozinho assusta quem lê. Use metamétodos quando o sinal for **óbvio** para aquele objeto, como somar dois pontos num mapa.

> [!atencao] Trancar a pasta
>
> Se a metatabela tiver o campo `__metatable`, o `getmetatable` devolve esse valor no lugar dela, e `setmetatable` recusa a troca. É um jeito de impedir que outro código mexa nas suas instruções.
