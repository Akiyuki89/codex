> [!definicao]
>
> **Embutir** a Lua é colocar o interpretador **dentro** de outro programa. O programa que recebe se chama **hospedeiro**. A conversa entre os dois passa pela **API em C**: um conjunto de funções que começam com `lua_` e `luaL_`.

> [!analogia] O apresentador no teatro
>
> O teatro tem palco, luz e som: é o programa em C. Numa noite, ele convida um **apresentador**, que improvisa conforme um roteiro. Trocar o roteiro não exige reformar o teatro. O `lua_State` é o camarim: tudo que é do apresentador fica lá.

```animacao
apresentador-no-teatro-lua
```

Este módulo tem exemplos em C. Se você nunca viu C, leia pelo **papel** de cada linha. A lógica é a mesma para quem usa C++, Rust ou outra linguagem com uma biblioteca de ligação.

## O menor hospedeiro

O roteiro, em Lua:

```lua regras.lua
print("regras carregadas")
vida_inicial = 80
```

O teatro, em C:

```c jogo.c
#include <stdio.h>
#include <lua.h>
#include <lauxlib.h>
#include <lualib.h>

int main(void) {
  lua_State *L = luaL_newstate();   /* cria uma Lua nova */
  luaL_openlibs(L);                 /* liga print, string, math... */

  if (luaL_dofile(L, "regras.lua") != LUA_OK) {
    fprintf(stderr, "erro: %s\n", lua_tostring(L, -1));
    lua_close(L);
    return 1;
  }

  lua_getglobal(L, "vida_inicial");
  printf("o jogador começa com %lld\n", lua_tointeger(L, -1));
  lua_pop(L, 1);

  lua_close(L);                     /* devolve toda a memória */
  return 0;
}
```

Compile ligando com a biblioteca da Lua e rode:

```bash
gcc -Wall jogo.c -o jogo -llua -lm -ldl
./jogo
```

```text
regras carregadas
o jogador começa com 80
```

Agora troque o 80 por 200 em `regras.lua` e rode `./jogo` de novo, **sem compilar**. É para isso que se embute uma linguagem.

## Linha por linha

| Função | Faz |
| --- | --- |
| `luaL_newstate` | Cria um estado: uma Lua inteira, vazia |
| `luaL_openlibs` | Carrega a biblioteca padrão |
| `luaL_dofile` | Lê e executa um arquivo |
| `lua_getglobal` | Pega uma variável global e a põe na [pilha](/conceitos/pilha-da-api-em-lua) |
| `lua_tointeger(L, -1)` | Lê o que está no topo da pilha |
| `lua_close` | Fecha e libera tudo |

O `L` aparece em todas. É ele que diz **de qual Lua** você está falando. Dois estados não se enxergam: servem para isolar dois scripts.

## Quando o roteiro tem erro

```bash
echo 'vida_inicial = 80 +' > regras.lua
./jogo
```

```text
erro: regras.lua:2: unexpected symbol near <eof>
```

O programa em C não caiu. Ele recebeu a mensagem e decidiu o que fazer. Um jogo poderia mostrar o erro na tela e seguir com o valor padrão.

## Chamar uma função do script

O caminho é sempre o mesmo: função, argumentos, chamada, resultado.

```lua regras.lua
function dano(ataque, defesa)
  return math.max(1, ataque - defesa)
end
```

```c combate.c
#include <stdio.h>
#include <lua.h>
#include <lauxlib.h>
#include <lualib.h>

int main(void) {
  lua_State *L = luaL_newstate();
  luaL_openlibs(L);
  if (luaL_dofile(L, "regras.lua") != LUA_OK) return 1;

  lua_getglobal(L, "dano");
  lua_pushinteger(L, 30);
  lua_pushinteger(L, 12);
  if (lua_pcall(L, 2, 1, 0) != LUA_OK) {   /* 2 argumentos, 1 resultado */
    fprintf(stderr, "erro: %s\n", lua_tostring(L, -1));
  } else {
    printf("dano: %lld\n", lua_tointeger(L, -1));
  }
  lua_close(L);
  return 0;
}
```

```bash
gcc -Wall combate.c -o combate -llua -lm -ldl
./combate
```

```text
dano: 18
```

O `lua_pcall` é o [pcall](/conceitos/pcall-em-lua) visto do outro lado.

> [!sim] Onde pôr a fronteira
>
> Em C fica o que é pesado e muda pouco: gráficos, física, rede. Em Lua, o que muda toda semana: regras, textos, fases.

> [!nao] Não esqueça o tratamento de erro
>
> Uma chamada desprotegida, como `lua_call`, com um script que falha **encerra o programa inteiro**. Na borda, use sempre `lua_pcall` ou `luaL_dofile`.

> [!atencao] O nome da biblioteca varia
>
> Compilando do código oficial, ela se chama `lua`, e a opção é `-llua`. No Ubuntu, instale `liblua5.4-dev` e use `$(pkg-config --cflags --libs lua5.4)`. E o hospedeiro e os módulos em C precisam ser compilados para a **mesma** versão.
