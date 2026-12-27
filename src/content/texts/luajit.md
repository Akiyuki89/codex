> [!definicao]
>
> O **LuaJIT** é outro programa que executa Lua. Ele tem um compilador ***JIT*** (*just in time*, “na hora”): observa quais trechos se repetem e os traduz para **código do processador** enquanto o programa roda.

> [!analogia] O tradutor simultâneo
>
> O turista lê a frase no livrinho, palavra por palavra, toda vez. O tradutor experiente percebe que você repete “quanto custa?” vinte vezes por dia e **decora**. Da próxima, sai direto, sem livro. Frases que você disse uma vez só continuam no livrinho.

```animacao
tradutor-simultaneo-lua
```

## Ver a diferença

```lua fib.lua
local function fib(n)
  if n < 2 then return n end
  return fib(n - 1) + fib(n - 2)
end

local inicio = os.clock()
print(fib(35))
print(string.format("%s: %.2f s", jit and jit.version or _VERSION, os.clock() - inicio))
```

```bash
lua fib.lua
luajit fib.lua
```

```text numa máquina de teste
9227465
Lua 5.5: 0.59 s
9227465
LuaJIT 2.1.1795877850: 0.07 s
```

O mesmo arquivo, o mesmo resultado. Em **contas repetidas**, a diferença é grande. Num programa que passa o tempo esperando a rede ou mexendo com textos, é bem menor.

## Como ele decide

**O caminho de um laço quente**

```fluxo
O programa começa no interpretador
Um laço passa de certo número de voltas
O LuaJIT grava o caminho exato que foi executado
O caminho vira código do processador
Se algo sair do previsto, ele volta ao interpretador
```

Esse caminho gravado se chama ***trace***. Código com tipos estáveis, em que uma variável é sempre número, gera caminhos bons.

## O que falta

Ele segue a **Lua 5.1**. Estas novidades não existem lá:

| Na 5.4 e na 5.5 | No LuaJIT |
| --- | --- |
| `7 // 2` | `math.floor(7 / 2)` |
| `a & b`, `a << 2` | `bit.band(a, b)`, `bit.lshift(a, 2)` |
| Inteiros de 64 bits | Só decimais, exatos até 2⁵³ |
| `<const>`, `<close>` | Não há |
| `utf8` | Não há |
| `table.unpack` | `unpack` |
| `_ENV` | `setfenv` |

```bash
luajit -e "print(bit.band(6, 3), 10 / 2)"
luajit -e "print(7 // 2)"
```

```text
2    5
luajit: (command line):1: unexpected symbol near '/'
```

Repare no `5`, sem o `.0`. Alguns recursos da 5.2 funcionam, como o `goto`.

## Um código para os dois

Se o arquivo precisa rodar nos dois mundos, comece com adaptadores:

```lua
local unpack = table.unpack or unpack
local eh_jit = type(jit) == "table"

print(unpack({ 1, 2, 3 }))
print(eh_jit)
```

```text
1    2    3
false
```

E fique nos recursos que existem em todas as versões.

> [!sim] Use quando
>
> O programa hospedeiro já o usa, que é o caso mais comum, ou quando a medição mostra contas pesadas em Lua.

> [!nao] Não troque só pela fama
>
> Você perde os recursos das versões novas e fica preso à linguagem de 2006. Se o gargalo é o disco ou o banco, nada muda.

> [!atencao] Não existe versão numerada nova a cada mês
>
> O projeto usa atualizações contínuas: baixa-se o código do ramo `v2.1`, e o número longo no fim da versão é a data do último ajuste. Pacotes de sistemas e programas trazem a sua própria cópia.
