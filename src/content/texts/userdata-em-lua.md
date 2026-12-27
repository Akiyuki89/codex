> [!definicao]
>
> ***Userdata*** é um tipo da Lua feito para guardar **dados do C**. Para o script, é uma caixa fechada: não dá para ver dentro, só usar os **métodos** que o C ofereceu.

> [!analogia] O controle remoto da TV
>
> Você segura o controle e aperta “volume”. Não sabe que há uma placa lá dentro, e nem precisa. Se abrir e cutucar com uma chave de fenda, estraga. A TV só obedece ao controle **dela**: o do vizinho não serve.

```animacao
controle-da-tv-lua
```

## Um contador guardado em C

```c contador.c
#include <lua.h>
#include <lauxlib.h>

#define TIPO "exemplo.Contador"

typedef struct { int valor; } Contador;

/* confere se o argumento 1 é mesmo um Contador */
static Contador *pegar(lua_State *L) {
  return (Contador *)luaL_checkudata(L, 1, TIPO);
}

static int novo(lua_State *L) {
  int inicio = (int)luaL_optinteger(L, 1, 0);
  Contador *c = (Contador *)lua_newuserdatauv(L, sizeof(Contador), 0);
  c->valor = inicio;
  luaL_setmetatable(L, TIPO);
  return 1;
}

static int somar(lua_State *L) {
  Contador *c = pegar(L);
  c->valor += (int)luaL_optinteger(L, 2, 1);
  return 0;
}

static int valor(lua_State *L) {
  lua_pushinteger(L, pegar(L)->valor);
  return 1;
}

static int texto(lua_State *L) {
  lua_pushfstring(L, "Contador(%d)", pegar(L)->valor);
  return 1;
}

static const luaL_Reg metodos[] = {
  {"somar", somar}, {"valor", valor}, {"__tostring", texto}, {NULL, NULL},
};

int luaopen_contador(lua_State *L) {
  luaL_newmetatable(L, TIPO);           /* metatabela com nome */
  luaL_setfuncs(L, metodos, 0);
  lua_pushvalue(L, -1);
  lua_setfield(L, -2, "__index");       /* mt.__index = mt */
  lua_pop(L, 1);

  lua_pushcfunction(L, novo);           /* o módulo é a função novo */
  return 1;
}
```

```lua main.lua
local novo = require("contador")

local c = novo(10)
c:somar()
c:somar(5)

print(c:valor(), c, type(c))
print(pcall(c.valor, {}))
print(pcall(function() return c.segredo.x end))
```

```bash
gcc -Wall -shared -fPIC contador.c -o contador.so
lua main.lua
```

```text
16    Contador(16)    userdata
false    bad argument #1 to '?' (exemplo.Contador expected, got table)
false    main.lua:9: attempt to index a nil value (field 'segredo')
```

## As peças

| Peça | Papel |
| --- | --- |
| `lua_newuserdatauv` | Reserva a memória e entrega a caixa à Lua |
| `luaL_newmetatable` | Cria uma [metatabela](/conceitos/metatabelas-em-lua) com um nome só seu |
| `__index` apontando para ela mesma | A mesma ideia das [classes em Lua](/conceitos/classes-em-lua) |
| `luaL_checkudata` | Recusa o controle do vizinho |

O segundo `print` mostra a recusa: alguém passou uma tabela comum, e veio um erro claro. Sem o `checkudata`, o C leria memória que não é dele, e o programa cairia.

## Quando o C reserva mais coisas

O bloco do userdata é da Lua: ela o recolhe sozinha. Mas, se dentro dele houver um **arquivo aberto** ou memória de `malloc`, a Lua não sabe. Você ensina com `__gc`:

```c
static int fechar(lua_State *L) {
  Arquivo *a = pegar(L);
  if (a->f != NULL) {       /* pode ser chamada duas vezes */
    fclose(a->f);
    a->f = NULL;
  }
  return 0;
}
/* na lista de métodos: {"__gc", fechar}, {"__close", fechar}, {"close", fechar} */
```

Registrar a mesma função nos três nomes dá o fechamento manual, o [close](/conceitos/close-em-lua) no fim do bloco e a rede de segurança.

## Leve ou completo

| | Completo | Leve (*light*) |
| --- | --- | --- |
| É | Um bloco de memória da Lua | Só um endereço |
| Tem métodos próprios | Sim | Não |
| É recolhido | Sim | Não |
| Use para | Objetos | Repassar um ponteiro adiante |

> [!nao] Não confie no que vem do script
>
> Um método pode ser chamado com qualquer coisa: `c.valor(42)`, `c.valor()`. Cada função em C precisa conferir os argumentos. É a fronteira entre um script com defeito e um programa que fecha na cara do usuário.

> [!atencao] O nome da função mudou
>
> Até a 5.3, a criação era `lua_newuserdata(L, tamanho)`. Da 5.4 em diante, é `lua_newuserdatauv`, com um terceiro número: quantos valores da Lua ficam presos ao objeto. O nome antigo ainda existe como atalho.
