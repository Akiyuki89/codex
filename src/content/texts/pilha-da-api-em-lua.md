> [!definicao]
>
> A **pilha** da API é uma lista de valores compartilhada entre o C e a Lua. Para mandar algo, você **empilha**. Para receber, você lê do topo. Nenhum valor passa por outro caminho.

> [!analogia] A bandeja na janela da cozinha
>
> A cozinha e o salão não entram um no outro. Entre eles há uma **janela com uma bandeja**. O cozinheiro põe o prato, o garçom retira. Se ninguém retira, os pratos se acumulam, e uma hora caem.

```animacao
bandeja-na-janela-lua
```

## Por que existe a pilha

A Lua recolhe da memória os valores que ninguém mais usa. Se o C guardasse por conta própria o endereço de uma tabela, a Lua não saberia, e o endereço poderia ficar velho. Com a pilha, a Lua sempre sabe **o que o C está usando** e não recolhe.

Além disso, C tem tipos fixos e a Lua não. Na bandeja, cada valor leva o seu tipo.

## Pôr, olhar e tirar

```c pilha.c
#include <stdio.h>
#include <lua.h>
#include <lauxlib.h>

static void mostrar(lua_State *L, const char *quando) {
  printf("%-12s", quando);
  for (int i = 1; i <= lua_gettop(L); i++) {
    printf(" [%d]=%s", i, luaL_tolstring(L, i, NULL));
    lua_pop(L, 1);               /* tolstring empilhou um texto */
  }
  printf("\n");
}

int main(void) {
  lua_State *L = luaL_newstate();

  lua_pushinteger(L, 10);
  lua_pushstring(L, "lua");
  lua_pushboolean(L, 1);
  mostrar(L, "três itens");

  printf("topo é %s\n", luaL_typename(L, -1));

  lua_pop(L, 1);
  mostrar(L, "tirei um");

  lua_pushvalue(L, 1);
  mostrar(L, "copiei o 1");

  lua_close(L);
  return 0;
}
```

```bash
gcc -Wall pilha.c -o pilha -llua -lm -ldl
./pilha
```

```text
três itens  [1]=10 [2]=lua [3]=true
topo é boolean
tirei um     [1]=10 [2]=lua
copiei o 1   [1]=10 [2]=lua [3]=10
```

## Os endereços

Com três itens na pilha:

| Item | De baixo | De cima |
| --- | --- | --- |
| `10` | 1 | -3 |
| `"lua"` | 2 | -2 |
| `true` | 3 | **-1** |

O `-1` é o mais usado: “o que acabou de chegar”. Ele muda de dono a cada valor empilhado.

## As famílias de funções

| Começa com | Faz | Exemplo |
| --- | --- | --- |
| `lua_push…` | Põe um valor no topo | `lua_pushnumber(L, 2.5)` |
| `lua_to…` | Lê e converte, sem tirar | `lua_tostring(L, -1)` |
| `lua_is…` | Pergunta o tipo | `lua_istable(L, 1)` |
| `lua_pop(L, n)` | Tira `n` do topo | |
| `luaL_check…` | Lê e gera erro se o tipo não servir | `luaL_checkinteger(L, 1)` |

## Ler e montar tabelas

Para **ler** um campo, a tabela está na pilha e o valor chega ao topo. Para **gravar**, você empilha o valor e ele é retirado:

```c tabela.c
#include <stdio.h>
#include <lua.h>
#include <lauxlib.h>

int main(void) {
  lua_State *L = luaL_newstate();

  lua_newtable(L);                    /* pilha: tabela */
  lua_pushinteger(L, 800);            /* pilha: tabela, 800 */
  lua_setfield(L, -2, "largura");     /* t.largura = 800; tira o 800 */

  lua_getfield(L, -1, "largura");     /* pilha: tabela, 800 */
  printf("largura = %lld\n", lua_tointeger(L, -1));
  lua_pop(L, 1);                      /* pilha: tabela */

  printf("itens na pilha: %d\n", lua_gettop(L));
  lua_close(L);
  return 0;
}
```

```bash
gcc -Wall tabela.c -o tabela -llua -lm -ldl
./tabela
```

```text
largura = 800
itens na pilha: 1
```

Repare no `-2` do `setfield`: com o 800 no topo, a tabela passou a ser a penúltima.

> [!sim] Comente a pilha
>
> Escreva ao lado de cada linha o que há nela, como no exemplo. Todo mundo que programa com essa API faz isso, inclusive quem a conhece há vinte anos.

> [!nao] Não esqueça pratos na bandeja
>
> Uma função que deixa um valor a mais, chamada num laço, enche a pilha até quebrar. Compare `lua_gettop(L)` no começo e no fim.

> [!atencao] O texto não é seu
>
> O ponteiro de `lua_tostring` vale enquanto o valor estiver na pilha ou preso em algum lugar da Lua. Precisa dele depois do `lua_pop`? **Copie** para a sua memória antes.
