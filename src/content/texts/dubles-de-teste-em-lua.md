> [!definicao]
>
> Um **dublê de teste** é uma função falsa, posta no lugar da verdadeira **só durante o teste**. Ela responde o que você mandar, na hora, sem usar rede, relógio ou sorteio.

> [!analogia] O ensaio do casamento
>
> No ensaio, um primo faz o papel do padre, e uma caixa vazia faz as vezes do bolo. Ninguém casa de verdade. Mas todos descobrem **onde ficar** e **quando entrar**. O ensaio confere a cerimônia, e não o sabor do bolo.

```animacao
ensaio-do-casamento-lua
```

## O problema

```lua
local function saudacao()
  local hora = tonumber(os.date("%H"))
  return hora < 12 and "bom dia" or "boa tarde"
end
```

Como testar isso às três da tarde? O teste passaria de manhã e falharia depois do almoço. A função **escolheu sozinha** de onde vem a hora.

## Receber de fora

A saída mais limpa não precisa de biblioteca. A função passa a **receber** o que usa, com um padrão para o dia a dia:

```lua
local function saudacao(que_horas)
  que_horas = que_horas or function() return tonumber(os.date("%H")) end
  return que_horas() < 12 and "bom dia" or "boa tarde"
end

assert(saudacao(function() return 9 end) == "bom dia")
assert(saudacao(function() return 12 end) == "boa tarde")
assert(saudacao(function() return 23 end) == "boa tarde")
print("os três casos passaram")
```

```text
os três casos passaram
```

Quem usa chama `saudacao()` e nem percebe. O teste escolhe a hora que quiser. Isso se chama **injeção de dependência**, um nome grande para “entregue pela porta”.

O teste também mostrou um defeito: às 23 horas a resposta é “boa tarde”.

## Anotar as chamadas

Às vezes o que importa é **se** algo foi chamado, e com o quê. Um dublê com memória é uma [closure](/conceitos/closures-em-lua):

```lua
local function fechar_pedido(pedido, enviar)
  if pedido.total <= 0 then return false end
  enviar(pedido.email, "Pedido de R$ " .. pedido.total)
  return true
end

local cartas = {}
local function enviar_falso(para, texto)
  cartas[#cartas + 1] = para .. ": " .. texto
end

fechar_pedido({ email = "ana@exemplo.com", total = 50 }, enviar_falso)
fechar_pedido({ email = "beto@exemplo.com", total = 0 }, enviar_falso)

print(#cartas, cartas[1])
```

```text
1    ana@exemplo.com: Pedido de R$ 50
```

Nenhum e-mail saiu, e você sabe que só um **teria** saído.

## Com o busted

O busted traz os dois tipos prontos:

| Dublê | O que faz |
| --- | --- |
| `spy.new(f)` | Deixa `f` trabalhar e **anota** as chamadas |
| `spy.on(tabela, "nome")` | O mesmo, numa função que já está numa tabela |
| `stub(tabela, "nome")` | **Troca** a função por uma falsa, que também anota |

```lua spec/duble_spec.lua
describe("dublês", function()
  it("o spy conta as chamadas", function()
    local avisar = spy.new(function() end)
    avisar("Ana")
    avisar("Beto")
    assert.spy(avisar).was_called(2)
    assert.spy(avisar).was_called_with("Ana")
  end)

  it("o stub responde o que eu mandar", function()
    stub(os, "time").returns(42)
    assert.are.equal(42, os.time())
    os.time:revert()
    assert.is_true(os.time() > 42)
  end)
end)
```

```bash
busted
```

```text
++
2 successes / 0 failures / 0 errors / 0 pending : 0.000984 seconds
```

O `revert` devolve a função de verdade. Se uma conferência falhar **antes** dele, a troca fica. Para garantir, ponha a devolução num `after_each`.

## Trocar um módulo inteiro

O código que você testa faz `require("correio")` lá dentro? O `require` olha primeiro em `package.loaded`. Ponha o falso ali **antes**:

```lua
package.loaded["correio"] = {
  enviar = function(para) return "fingi enviar para " .. para end,
}

local correio = require("correio")
print(correio.enviar("Ana"))
```

```text
fingi enviar para Ana
```

O arquivo `correio.lua` nem existe, e funcionou. No fim do teste, `package.loaded["correio"] = nil` limpa a mesa.

> [!sim] Dublê só na fronteira
>
> Finja o que está **fora** do programa: rede, disco, relógio, sorteio. As suas próprias funções, use de verdade. Quem finge tudo acaba testando o fingimento.

> [!nao] O dublê desatualizado
>
> Se o `enviar` verdadeiro passar a pedir três argumentos, o falso continua aceitando dois, e o teste passa. Tenha pelo menos um teste que use a peça real.

> [!atencao] A local já foi copiada
>
> Se o módulo fez `local time = os.time` lá no topo, trocar `os.time` depois não muda nada: ele guardou a função **original**. Faça a troca antes do `require`, ou receba a função de fora.
