> [!definicao]
>
> **FFI** (*foreign function interface*) é uma biblioteca do **LuaJIT** que deixa a Lua chamar funções escritas em **C** e usar os dados de C. Você só precisa copiar a **declaração** da função.

> [!analogia] O adaptador de tomada
>
> Seu carregador não entra na tomada do hotel. Você não refaz a parede nem o carregador: encaixa um **adaptador**. Só que o adaptador **não regula a voltagem**. Ligou no lugar errado, queimou.

```animacao
adaptador-de-tomada-lua
```

## A primeira chamada

```lua hora.lua
local ffi = require("ffi")

ffi.cdef([[
  int abs(int x);
  size_t strlen(const char *s);
]])

print(ffi.C.abs(-7))
print(tonumber(ffi.C.strlen("lua cheia")))
```

```text
7
9
```

- O texto do `cdef` é C de verdade, copiado do manual da função.
- `ffi.C` são as funções que já estão no programa, como as da biblioteca padrão de C.
- O `strlen` devolve um inteiro de 64 bits, e o `tonumber` o transforma em número comum.

## Uma biblioteca do sistema

O `ffi.load` abre um arquivo `.so`, `.dll` ou `.dylib` pelo nome curto. Aqui, a biblioteca de matemática do Linux:

```lua raiz.lua
local ffi = require("ffi")
ffi.cdef("double cbrt(double x);")

local m = ffi.load("libm.so.6")
print(m.cbrt(27))
```

```text
3
```

O `cbrt` é a raiz cúbica, que a Lua não traz.

## Dados compactos

Uma tabela com `x` e `y` ocupa bem mais que dois números. Uma *struct* ocupa só o necessário:

```lua pontos.lua
local ffi = require("ffi")
ffi.cdef("typedef struct { double x, y; } ponto;")

local pontos = ffi.new("ponto[?]", 1000)
pontos[0].x, pontos[0].y = 3, 4

local p = pontos[0]
print(math.sqrt(p.x ^ 2 + p.y ^ 2))
print(ffi.sizeof("ponto"), ffi.sizeof(pontos))
```

```text
5
16    16000
```

Mil pontos em 16 mil bytes, um ao lado do outro. O LuaJIT transforma o acesso a eles em instruções diretas.

Atenção à diferença: vetores de C começam em **0**, e não em 1.

## O adaptador não protege

| Em Lua | Com FFI |
| --- | --- |
| Índice errado devolve `nil` | Lê ou estraga outra parte da memória |
| Tipo errado gera erro com linha | Pode derrubar o programa |
| A memória é sempre recolhida | O que o C reservou, você libera |

`pontos[5000]`, num vetor de mil, **não avisa**. Pode funcionar hoje e quebrar amanhã.

> [!sim] Use quando
>
> Você já está no LuaJIT e quer uma função de uma biblioteca do sistema, ou precisa de milhões de números compactos.

> [!nao] Não use na Lua comum
>
> O `require("ffi")` só existe no LuaJIT. Na Lua 5.4 ou 5.5, o caminho é um [módulo em C](/conceitos/funcoes-em-c-para-lua).

> [!atencao] Quem segura a memória
>
> Um texto Lua passado a uma função C só está garantido **durante a chamada**. Se o C guardar o ponteiro para depois, o coletor pode recolher o texto, e o ponteiro aponta para o vazio. Mantenha uma variável Lua viva enquanto o C precisar do dado.
