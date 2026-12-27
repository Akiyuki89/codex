> [!definicao]
>
> **Depurar** é descobrir **por que** o programa não faz o que você queria. É um trabalho de investigação: observar, supor, conferir. A Lua traz as ferramentas, e o método vale mais do que elas.

> [!analogia] O vazamento na parede
>
> A mancha está na sala, mas o cano furado fica no banheiro de cima. O encanador não pinta a parede. Ele fecha um registro de cada vez e olha: parou? Então é **deste** ramo. Cada teste corta metade da casa.

```animacao
vazamento-na-parede-lua
```

## O método

**Do sintoma à causa**

```fluxo
Repita: qual entrada causa o erro, sempre?
Diminua: qual é o menor caso?
Suponha: o que eu acho que está acontecendo?
Confira: um print ou uma parada
Conserte a causa e guarde um teste
```

Se você não consegue repetir o defeito, não terá como saber se consertou.

## Um print que ajuda

```lua
local function buscar(precos, nome)
  return precos[nome]
end

local precos = { cafe = 12, leite = 6 }
local digitado = "cafe "

print(buscar(precos, digitado))
```

```text
nil
```

Veio `nil`, e o café está na lista. Um `print(digitado)` mostraria `cafe`, sem revelar nada. Melhor um ajudante que mostra o **lugar** e põe **aspas**:

```lua
local function olhar(nome, valor)
  local onde = debug.getinfo(2, "Sl")
  if type(valor) == "string" then
    valor = string.format("%q", valor)
  end
  io.stderr:write(onde.short_src, ":", onde.currentline, " ", nome, " = ",
    tostring(valor), " (", type(valor), ")\n")
end
```

No mesmo arquivo, logo abaixo:

```lua
local digitado, quantidade = "cafe ", "3"
olhar("digitado", digitado)
olhar("quantidade", quantidade)
```

```text
main.lua:10 digitado = "cafe " (string)
main.lua:11 quantidade = "3" (string)
```

O espaço no fim apareceu. E a quantidade é **texto**, e não número: outro defeito esperando a vez.

O `io.stderr` é a saída dos avisos. Ela sai na hora e não se mistura com o resultado do programa.

## Ver uma tabela por dentro

`print(tabela)` mostra só um endereço. O pacote **inspect** abre tudo:

```lua
local inspect = require("inspect")

local pedido = { cliente = "Ana", itens = { "café", "leite" }, pago = false }
print(inspect(pedido))
```

```text
{
  cliente = "Ana",
  itens = { "café", "leite" },
  pago = false
}
```

Instale com `luarocks install inspect`.

## Parar no meio

O `debug.debug()` congela o programa e abre um lugar para digitar. A linha `cont` continua:

```lua conta.lua
local function calcular(x)
  local dobro = x * 2
  debug.debug()
  return dobro
end

print(calcular(21))
```

```bash
printf 'print(debug.getlocal(3, 2))\ncont\n' | lua conta.lua
```

```text
lua_debug> dobro    42
lua_debug> 42
```

Ali dentro você **não** enxerga as `local` pelo nome. O [`debug.getlocal`](/conceitos/debug-em-lua) as busca: o `3` é a distância até a função, e o `2`, a segunda local.

Para parar com o mouse, linha por linha, use um depurador gráfico:

| Onde | Ferramenta |
| --- | --- |
| VS Code | Extensão **Local Lua Debugger** |
| Editor próprio | **ZeroBrane Studio**, com depurador embutido |
| Neovim, LÖVE e outros | **mobdebug**, que fala com o editor pela rede |

## Os suspeitos de sempre

| Sintoma | Olhe primeiro |
| --- | --- |
| `attempt to index a nil value` | Nome errado, ou função que esqueceu o `return` |
| Um valor muda sozinho | [Global](/conceitos/variaveis-em-lua) sem querer, ou duas variáveis na [mesma tabela](/conceitos/referencias-e-copias-em-lua) |
| Falta o último item da lista | Buraco com `nil`, ou laço que remove enquanto anda |
| `"10" < "9"` dá verdadeiro | Texto comparado como texto. Falta `tonumber` |
| Funciona aqui e lá não | Versão da Lua. Imprima `_VERSION` |

> [!sim] Explique em voz alta
>
> Conte o código, linha por linha, para um colega ou para um objeto na mesa. No meio da frase “e aqui o valor é…”, muita gente acha o defeito.

> [!nao] Mude uma coisa por vez
>
> Três consertos de uma vez, e funcionou. Qual foi? Os outros dois podem ter criado defeitos novos. Desfaça o que não ajudou.

> [!atencao] Corte pela metade
>
> Num arquivo de dez mil linhas que quebra o programa, teste só as cinco mil primeiras. Quebrou? O problema está nelas. Em catorze cortes você chega à linha. É a mesma ideia do encanador.
