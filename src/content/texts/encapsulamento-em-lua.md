> [!definicao]
>
> **Encapsular** é esconder os detalhes internos de um objeto e oferecer só as operações que fazem sentido. A Lua não tem a palavra `private`, mas dá três caminhos, do combinado de cavalheiros ao cofre.

> [!analogia] O caixa eletrônico
>
> Você tem botões: **saldo**, **saque**, **depósito**. O dinheiro está lá dentro, atrás do aço. Ninguém enfia a mão na gaveta para acertar a conta. Se a máquina fosse uma mesa com notas em cima, confiaria em todo mundo.

```animacao
caixa-eletronico-lua
```

## A mesa com notas em cima

```lua
local conta = { saldo = 100 }

conta.saldo = -5000
print(conta.saldo)
```

```text
-5000
```

Nenhuma regra foi respeitada, e nenhum aviso apareceu.

## Caminho 1: o combinado

Um sublinhado no começo diz “**isto é interno, não mexa**”:

```lua
local Conta = {}
Conta.__index = Conta

function Conta.nova(saldo)
  return setmetatable({ _saldo = saldo }, Conta)
end

function Conta:saldo() return self._saldo end

function Conta:sacar(valor)
  if valor > self._saldo then return nil, "saldo insuficiente" end
  self._saldo = self._saldo - valor
  return self._saldo
end

local c = Conta.nova(100)
print(c:sacar(30), c:saldo())
print(c:sacar(500))
```

```text
70    70
nil    saldo insuficiente
```

Nada impede `c._saldo = 0`. Mas quem escreve isso sabe que está quebrando o combinado. É o que a maioria dos projetos usa.

## Caminho 2: o cofre

Guarde os dados em **variáveis locais**, e não na tabela. Só as funções criadas ali dentro as alcançam:

```lua
local function nova_conta(saldo)
  local conta = {}

  function conta.saldo() return saldo end

  function conta.sacar(valor)
    if valor > saldo then return nil, "saldo insuficiente" end
    saldo = saldo - valor
    return saldo
  end

  return conta
end

local c = nova_conta(100)
c.saldo_secreto = 1
print(c.sacar(30), c.saldo())
```

```text
70    70
```

Não há campo para alterar. O `saldo` vive na [closure](/conceitos/closures-em-lua). Note que aqui se chama com **ponto**, porque não há `self`.

## Caminho 3: a função local do arquivo

Dentro de um [módulo](/conceitos/modulos-em-lua), uma `local function` só existe naquele arquivo. Não é um dado de cada objeto, mas esconde as contas auxiliares:

```lua
local Pedido = {}
Pedido.__index = Pedido

local function com_taxa(valor) return valor + 8 end

function Pedido.novo(valor) return setmetatable({ valor = valor }, Pedido) end
function Pedido:total() return com_taxa(self.valor) end

print(Pedido.novo(50):total())
print(Pedido.com_taxa)
```

```text
58
nil
```

## Comparar

| Caminho | Proteção | Custo |
| --- | --- | --- |
| Sublinhado | Nenhuma, só aviso | Nenhum |
| Closure | Total | Cada objeto cria as suas funções |
| Função local | Total, para código auxiliar | Nenhum |

> [!sim] Comece pelo mais leve
>
> Comece com o sublinhado e funções locais. Use closures quando o valor escondido for realmente delicado, ou quando existirem poucos objetos.

> [!atencao] A saída de luxo
>
> Dá para guardar os dados privados numa tabela à parte, com o objeto como chave: `privado[self].saldo`. Essa tabela precisa ser [fraca](/conceitos/tabelas-fracas-em-lua), senão nenhum objeto jamais sai da memória.
