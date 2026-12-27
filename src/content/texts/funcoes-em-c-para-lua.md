> [!definicao]
>
> Uma **função em C para a Lua** tem sempre a mesma forma: recebe o estado `L`, lê os argumentos da [pilha](/conceitos/pilha-da-api-em-lua), empilha os resultados e devolve **quantos** empilhou.

> [!analogia] O especialista que atende por formulário
>
> Na oficina há um torneiro muito rápido que só fala outra língua. Você preenche o **formulário** com as medidas, passa pela janela e recebe a peça com um papel: “**1 item**”. Você nunca precisou aprender a língua dele.

```animacao
torneiro-e-formulario-lua
```

## O módulo

```c contas.c
#include <lua.h>
#include <lauxlib.h>

/* contas.soma(a, b) -> número */
static int soma(lua_State *L) {
  lua_Number a = luaL_checknumber(L, 1);
  lua_Number b = luaL_checknumber(L, 2);
  lua_pushnumber(L, a + b);
  return 1;                       /* um resultado */
}

/* contas.dividir(a, b) -> quociente, resto   ou   nil, mensagem */
static int dividir(lua_State *L) {
  lua_Integer a = luaL_checkinteger(L, 1);
  lua_Integer b = luaL_checkinteger(L, 2);
  if (b == 0) {
    lua_pushnil(L);
    lua_pushstring(L, "divisão por zero");
    return 2;
  }
  lua_pushinteger(L, a / b);
  lua_pushinteger(L, a % b);
  return 2;                       /* dois resultados */
}

static const luaL_Reg funcoes[] = {
  {"soma", soma},
  {"dividir", dividir},
  {NULL, NULL},                   /* fim da lista */
};

int luaopen_contas(lua_State *L) {
  luaL_newlib(L, funcoes);
  return 1;                       /* devolve a tabela do módulo */
}
```

Compile como **biblioteca compartilhada**:

```bash
gcc -Wall -O2 -shared -fPIC contas.c -o contas.so
```

E use como qualquer módulo:

```lua main.lua
local contas = require("contas")

print(contas.soma(2, 3.5))
print(contas.dividir(17, 5))
print(contas.dividir(1, 0))
print(pcall(contas.soma, 2, "três"))
```

```bash
lua main.lua
```

```text
5.5
3    2
nil    divisão por zero
false    bad argument #2 to 'contas.soma' (number expected, got string)
```

A última linha mostra o trabalho do `luaL_checknumber`: ele conferiu o argumento e gerou um erro no estilo da Lua, com a posição e os tipos.

## Como o require acha

| O `require("contas")` | Precisa |
| --- | --- |
| Procura o arquivo | `contas.so`, num lugar de `package.cpath` |
| Procura a função dentro dele | `luaopen_contas` |

Se o nome não bater, aparece `undefined symbol: luaopen_…`. Para `require("mat.contas")`, o arquivo é `mat/contas.so`, e a função, `luaopen_mat_contas`: o ponto vira sublinhado.

No Windows o arquivo termina em `.dll`, e no macOS a compilação pede `-bundle -undefined dynamic_lookup` no lugar de `-shared`.

## Receber e devolver uma lista

```c lista.c
#include <lua.h>
#include <lauxlib.h>

static int dobrar(lua_State *L) {
  luaL_checktype(L, 1, LUA_TTABLE);
  lua_Integer n = luaL_len(L, 1);
  lua_createtable(L, (int)n, 0);        /* resultado, já com espaço */
  for (lua_Integer i = 1; i <= n; i++) {
    lua_geti(L, 1, i);                  /* t[i] vai para o topo */
    lua_pushnumber(L, luaL_checknumber(L, -1) * 2);
    lua_seti(L, -3, i);                 /* novo[i] = topo, e tira */
    lua_pop(L, 1);                      /* tira o t[i] */
  }
  return 1;
}

int luaopen_lista(lua_State *L) {
  lua_pushcfunction(L, dobrar);
  return 1;
}
```

```bash
gcc -Wall -O2 -shared -fPIC lista.c -o lista.so
lua -e 'print(table.concat(require("lista")({1, 2.5, 4}), " "))'
```

```text
2.0 5.0 8.0
```

Aqui o módulo devolve direto uma função, e não uma tabela. O `require` aceita qualquer valor.

> [!sim] Quando vale o esforço
>
> Para usar uma biblioteca que já existe em C, ou para um trecho que a [medição](/conceitos/medir-desempenho-em-lua) mostrou ser pesado de verdade.

> [!nao] Não atravesse a fronteira à toa
>
> Cada chamada entre Lua e C tem um custo. Uma função em C que soma dois números é **mais lenta** que o `+`. Mande o trabalho inteiro de uma vez: a lista, e não item por item.

> [!atencao] Conte os resultados direito
>
> O `return` diz à Lua quantos valores pegar do topo. Devolva 1 tendo empilhado 2, e o primeiro se perde. Devolva 2 tendo empilhado 1, e vem lixo junto. É o primeiro lugar a olhar quando “o valor volta errado”.
