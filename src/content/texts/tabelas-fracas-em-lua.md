> [!definicao]
>
> Numa **tabela fraca** (*weak table*), os itens **não contam** como referência para o coletor de lixo. Se ninguém mais usa o objeto, ele é recolhido, e a entrada **some** da tabela.

> [!analogia] A lista de presença e a corda
>
> Uma lista de presença **anota** quem está na sala. Se a pessoa vai embora, ninguém a impede, e o nome é riscado. Uma tabela comum é diferente: ela **amarra** cada pessoa com uma corda. Enquanto estiver na lista, não sai.

```animacao
lista-ou-corda-lua
```

## A diferença

```lua
local comum = {}
local fraca = setmetatable({}, { __mode = "k" })

do
  local ana, bia = { nome = "Ana" }, { nome = "Bia" }
  comum[ana] = "presente"
  fraca[bia] = "presente"
end

collectgarbage()

local function contar(t)
  local n = 0
  for _ in pairs(t) do n = n + 1 end
  return n
end

print(contar(comum), contar(fraca))
```

```text
1    0
```

Fora do bloco, ninguém mais usa as duas. A comum segurou a Ana. A fraca deixou a Bia ir.

| `__mode` | O que é fraco | Uso |
| --- | --- | --- |
| `"k"` | As chaves | Dados extras **sobre** um objeto |
| `"v"` | Os valores | Cache de objetos |
| `"kv"` | Os dois | Raro |

## Dados privados por objeto

A chave é o objeto. Quando ele morrer, os dados vão junto. É a saída de luxo do [encapsulamento](/conceitos/encapsulamento-em-lua):

```lua
local privado = setmetatable({}, { __mode = "k" })

local Conta = {}
Conta.__index = Conta

function Conta.nova(saldo)
  local self = setmetatable({}, Conta)
  privado[self] = { saldo = saldo }
  return self
end

function Conta:saldo() return privado[self].saldo end

local c = Conta.nova(100)
print(c:saldo(), next(c))
```

```text
100    nil
```

O objeto está **vazio**: `next(c)` é `nil`. O saldo mora em outro lugar, que só este arquivo alcança.

## Cache que se limpa

**Memoizar** é guardar o resultado de uma função para não calcular de novo:

```lua
local cache = setmetatable({}, { __mode = "v" })
local calculos = 0

local function carregar(nome)
  local imagem = cache[nome]
  if not imagem then
    calculos = calculos + 1
    imagem = { nome = nome, pontos = {} }
    cache[nome] = imagem
  end
  return imagem
end

local a = carregar("fundo")
local b = carregar("fundo")
print(a == b, calculos)

a, b = nil, nil
collectgarbage()
print(cache["fundo"])
```

```text
true    1
nil
```

Enquanto alguém usa a imagem, o cache a entrega na hora. Quando ninguém usa, ela sai da memória sozinha.

> [!nao] Não use para um cache com prazo
>
> O item pode sumir na próxima coleta, mesmo que você vá precisar dele em um segundo. Se precisa de “guarde os últimos 100”, conte e remova você mesmo.

> [!atencao] Textos e números não são recolhidos dali
>
> Eles contam como **valores**, e não como objetos. Uma tabela com `__mode = "k"` e chaves de texto nunca se esvazia sozinha. Esse é o engano mais comum: `cache["usuario:42"]` com chave fraca **não** limpa nada. Ali, o que precisa ser fraco é o valor, e ele precisa ser uma tabela.
