> [!definicao]
>
> Um ***sandbox*** (caixa de areia, ou **cercado**) é um ambiente onde o script roda **sem alcançar** o resto do computador. Para um jogo que aceita mods, são três cercas: **o que** ele enxerga, **quanto tempo** pode rodar e **quanta memória** pode usar.

> [!analogia] O cercadinho do bebê
>
> Na sala, o bebê fica no **cercadinho**. Dentro, só entra o que os pais puseram: o urso, os blocos. Ninguém fez uma lista de tudo que é perigoso na casa. Há hora para sair, e o cercadinho tem tamanho. Mesmo assim, um adulto fica por perto.

```animacao
cercadinho-do-bebe-cpp
```

## O perigo de verdade

Com todas as bibliotecas abertas, um mod "de chapéus" pode apagar arquivos com `os.remove` ou rodar outros programas com `os.execute`. O jogador baixou um chapéu. A responsabilidade é de quem fez o jogo.

O lado da linguagem está em [Sandbox em Lua](/conceitos/sandbox-em-lua). Aqui pomos as três cercas **do lado do C++**, onde o script não alcança.

## As três cercas

```cpp cercado.h
#pragma once
#include <cstdlib>
#include <expected>
#include <string>
#define SOL_ALL_SAFETIES_ON 1
#include <sol/sol.hpp>

class Cercado {
  struct Conta { std::size_t usado = 0, teto = 0; } memoria;             // antes do estado: ele a usa até morrer
  sol::state lua;
  sol::environment dentro;

  static void* alocar(void* c, void* p, std::size_t antes, std::size_t depois) {
    Conta& m = *static_cast<Conta*>(c);
    if (!p) antes = 0;
    if (depois == 0) { std::free(p); m.usado -= antes; return nullptr; }
    if (depois > antes && m.usado + (depois - antes) > m.teto) return nullptr;   // não cabe
    void* novo = std::realloc(p, depois);
    if (novo) m.usado = m.usado - antes + depois;
    return novo;
  }
  static void vigia(lua_State* L, lua_Debug*) {
    lua_sethook(L, vigia, LUA_MASKCOUNT, 1);                             // daqui em diante, a cada instrução
    luaL_error(L, "passou do limite de instruções");
  }
  void copiar(const char* tabela, std::initializer_list<const char*> nomes) {
    sol::table nova = lua.create_table();
    for (const char* n : nomes) nova[n] = lua[tabela][n].get<sol::object>();
    dentro[tabela] = nova;                                               // cópia: o mod não mexe na original
  }

public:
  explicit Cercado(std::size_t tetoBytes) : memoria{0, tetoBytes}, lua(sol::default_at_panic, alocar, &memoria) {
    lua.open_libraries(sol::lib::base, sol::lib::math, sol::lib::string, sol::lib::table);
    dentro = sol::environment(lua, sol::create);                         // nasce vazio
    for (const char* n : {"print", "pairs", "ipairs", "type", "tostring", "tonumber", "pcall", "error"})
      dentro[n] = lua[n].get<sol::object>();
    copiar("math", {"abs", "floor", "max", "min", "random", "sin", "cos"});
    copiar("string", {"format", "sub", "upper", "lower", "len"});
    copiar("table", {"insert", "remove", "sort", "concat"});
  }

  std::expected<void, std::string> rodar(const std::string& codigo, const std::string& nome) {
    sol::load_result carga = lua.load(codigo, "@" + nome, sol::load_mode::text);   // texto; bytecode, não
    if (!carga.valid()) { sol::error e = carga; return std::unexpected(linha(e)); }
    sol::protected_function f = carga;
    sol::set_environment(dentro, f);
    lua_sethook(lua, vigia, LUA_MASKCOUNT, 1'000'000);
    sol::protected_function_result r = f();
    lua_sethook(lua, nullptr, 0, 0);
    if (r.valid()) return {};
    sol::error e = r;
    return std::unexpected(linha(e));
  }
  std::size_t usado() const { return memoria.usado; }

private:
  static std::string linha(const sol::error& e) { std::string t = e.what(); return t.substr(0, t.find('\n')); }
};
```

| Cerca | Como | Linha |
| --- | --- | --- |
| Alcance | O `environment` vazio, com uma lista do que entra | `dentro[n] = ...` |
| Tempo | `lua_sethook` chama o vigia a cada um milhão de instruções | `vigia` |
| Memória | O estado pede memória a uma função nossa, que pode dizer não | `alocar` |

O vigia tem um detalhe. Um script teimoso pode envolver o laço em `pcall`, que captura o erro e recomeça. Por isso, depois do primeiro aviso, o vigia passa a agir **a cada instrução**, e nem o `pcall` seguinte consegue começar.

## Soltando os teimosos

```cpp teste.cpp
#include <print>
#include "cercado.h"

int main() {
  const std::pair<const char*, const char*> mods[] = {
      {"chapeu", "print('chapéu azul, tamanho ' .. math.max(3, 5))"},
      {"apaga", "os.remove('partida.sav')"},
      {"abre", "local f = io.open('/etc/passwd')"},
      {"laco", "while true do end"},
      {"teimoso", "while true do pcall(function() while true do end end) end"},
      {"guloso", "local t = {} for i = 1, 1e9 do t[i] = i end"},
      {"texto", "local s = ('x'):rep(1e9)"},
      {"bytecode", "\x1bLua"},
      {"invade", "math.max = nil; print = nil"},
      {"depois", "print('continuo bem: ' .. math.max(1, 2))"},
  };
  for (auto [nome, codigo] : mods) {
    Cercado c(4 * 1024 * 1024);                          // um cercado por mod, com 4 MB
    auto r = c.rodar(codigo, nome);
    std::println("{:<9} {}", nome, r ? "ok" : r.error());
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra teste.cpp -o teste -llua -ldl && ./teste
```

```text saída
chapéu azul, tamanho 5
chapeu    ok
apaga     apaga:1: attempt to index a nil value (global 'os')
abre      abre:1: attempt to index a nil value (global 'io')
laco      passou do limite de instruções
teimoso   passou do limite de instruções
guloso    not enough memory
texto     not enough memory
bytecode  attempt to load a binary chunk (mode is 't')
invade    ok
continuo bem: 2
depois    ok
```

Nenhum travou o jogo nem chegou a um arquivo. O `os` e o `io` não foram "bloqueados": dentro do cercado eles **nunca existiram**. Uma lista do que é proibido sempre esquece algo. Uma lista do que é permitido falha para o lado seguro.

## As portas que você mesmo abre

Depois de cercar a linguagem, o buraco costuma estar nas funções que o **seu jogo** expõe:

- `jogo.carregar("../../senhas.txt")`: confira que o caminho não sai da pasta do mod.
- `jogo.abrir_pagina(endereco)`: aceite uma lista curta de sites, ou nenhuma.
- `jogo.enviar(texto)`: um mod não precisa falar com a internet.
- Funções com laço por dentro: um milhão de instruções da Lua, cada uma criando dez mil inimigos, não são um milhão de coisas. Ponha teto em cada função.

## Até onde isso protege

O cercado segura descuido e a maior parte da má-fé. Um defeito no próprio interpretador ainda pode abrir uma passagem. Para aceitar scripts de qualquer pessoa em um serviço aberto, rode em um **processo separado**, com as permissões mínimas do sistema, e mantenha a Lua atualizada.

> [!atencao] Nunca um mod em C++ de desconhecido
>
> Uma biblioteca dinâmica (`.dll` ou `.so`) roda com todos os poderes do jogador. Não existe cercado em volta dela. Se o seu jogo aceitar mods assim, diga isso com todas as letras antes de instalar.
