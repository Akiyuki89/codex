> [!definicao]
>
> A **API pública para mods** é o conjunto de funções que o seu jogo **promete** manter para quem cria conteúdo por fora. Ela tem três partes: **registrar** (itens, inimigos), **ouvir** (quando o jogador leva dano) e **pedir** (toque este som, crie aquilo).

> [!analogia] A horta comunitária
>
> A prefeitura cedeu o terreno e fez as regras: cada família tem um **canteiro com o nome**, a água vem da **torneira comum**, e ninguém mexe no canteiro do outro. Não diz o que plantar. Se um canteiro dá praga, isola-se aquele, e a horta segue. As regras estão na placa da entrada, e não mudam toda semana.

```animacao
horta-comunitaria-cpp
```

## O que um mod quer fazer

Veja como ficaria, do ponto de vista de quem escreve. Comece sempre por aqui: escreva os mods de exemplo **antes** da API.

```lua mods/gelo.lua
mod.item("luva", { nome = "Luva de gelo", preco = 30 })

mod.ao("dano", function(e)
  if e.tipo == "fogo" then e.valor = e.valor / 2 end
end)

mod.ao("fase", function(e)
  mod.dizer("Cuidado, a " .. e.nome .. " está quente!")
end)
```

```lua mods/quebrado.lua
mod.item("bota", { nome = "Bota", preco = 10 })
mod.ao("dano", function(e) e.valor = e.valro * 2 end)     -- erro de digitação
```

```lua mods/invasor.lua
mod.item("gelo:luva", { nome = "Luva falsa", preco = 1 })
mod.ao("dnao", function(e) end)
```

## O lado do jogo

```cpp mods.h
#pragma once
#include <map>
#include <print>
#include <set>
#include <string>
#include <vector>
#define SOL_ALL_SAFETIES_ON 1
#include <sol/sol.hpp>

struct Item { std::string nome; int preco = 0; };

class Mods {
  struct Ouvinte { std::string mod; sol::protected_function f; };
  sol::state lua;
  std::map<std::string, std::vector<Ouvinte>> ouvintes{{"dano", {}}, {"fase", {}}};   // os eventos que existem
  std::map<std::string, int> erros;
  std::set<std::string> desligados;

  void avisar(const std::string& mod, const std::string& t) { std::println("  [{}] {}", mod, t.substr(0, t.find('\n'))); }
  void errou(const std::string& mod, const sol::error& e) {
    avisar(mod, e.what());
    if (++erros[mod] == 3) { desligados.insert(mod); avisar(mod, "três erros: mod desligado"); }
  }
public:
  std::map<std::string, Item> itens;
  Mods() { lua.open_libraries(sol::lib::base, sol::lib::math); }

  void carregar(const std::string& id, const std::string& arquivo) {
    sol::environment dentro(lua, sol::create);
    sol::table api = dentro.create_named("mod");
    api["dizer"] = [id](const std::string& t) { std::println("  [tela] {}", t); };
    api["item"] = [this, id](const std::string& nome, sol::table t) {
      if (nome.empty() || nome.contains(':')) throw std::runtime_error("nome de item inválido: " + nome);
      int preco = std::clamp(t["preco"].get_or(0), 0, 9999);
      itens[id + ":" + nome] = Item{t.get<sol::optional<std::string>>("nome").value_or(nome), preco};
    };
    api["ao"] = [this, id](const std::string& evento, sol::protected_function f) {
      auto it = ouvintes.find(evento);
      if (it == ouvintes.end()) throw std::runtime_error("não existe o evento \"" + evento + "\"");
      it->second.push_back({id, std::move(f)});
    };
    auto r = lua.safe_script_file(arquivo, dentro, sol::script_pass_on_error);
    if (!r.valid()) { sol::error e = r; avisar(id, e.what()); return; }
    std::println("  [{}] carregado", id);
  }

  sol::table evento() { return lua.create_table(); }
  void acontecer(const std::string& nome, sol::table dados) {
    for (auto& o : ouvintes.at(nome)) {
      if (desligados.contains(o.mod)) continue;
      auto r = o.f(dados);
      if (!r.valid()) { sol::error e = r; errou(o.mod, e); }
    }
  }
};
```

```cpp jogo.cpp
#define SOL_PRINT_ERRORS 0
#include "mods.h"

int main() {
  Mods m;
  for (const char* id : {"gelo", "quebrado", "invasor"}) m.carregar(id, std::string("mods/") + id + ".lua");
  for (const auto& [id, i] : m.itens) std::println("item {} = {}, {} moedas", id, i.nome, i.preco);

  sol::table fase = m.evento();
  fase["nome"] = "fornalha";
  m.acontecer("fase", fase);

  for (int golpe = 1; golpe <= 4; ++golpe) {
    sol::table e = m.evento();
    e["tipo"] = "fogo";
    e["valor"] = 20;
    m.acontecer("dano", e);
    double valor = std::clamp(e["valor"].get_or(20.0), 0.0, 100.0);   // o jogo confere a resposta
    std::println("golpe {}: dano {}", golpe, valor);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo -llua -ldl && ./jogo
```

```text saída
  [gelo] carregado
  [quebrado] carregado
  [invasor] nome de item inválido: gelo:luva
item gelo:luva = Luva de gelo, 30 moedas
item quebrado:bota = Bota, 10 moedas
  [tela] Cuidado, a fornalha está quente!
  [quebrado] mods/quebrado.lua:2: attempt to perform arithmetic on a nil value (field 'valro')
golpe 1: dano 10
  [quebrado] mods/quebrado.lua:2: attempt to perform arithmetic on a nil value (field 'valro')
golpe 2: dano 10
  [quebrado] mods/quebrado.lua:2: attempt to perform arithmetic on a nil value (field 'valro')
  [quebrado] três erros: mod desligado
golpe 3: dano 10
golpe 4: dano 10
```

A luva de gelo cortou o dano de 20 para 10. O mod com erro de digitação atrapalhou três vezes e foi desligado. Os outros nem perceberam. A luva do invasor não conseguiu tomar o nome da outra, porque o **jogo** põe o prefixo, e o mod não escolhe.

O `valor` é lido como `double` de propósito: na Lua, `20 / 2` dá `10.0`, e pedir um `int` ali cairia no valor padrão sem aviso.

Este exemplo mostra a API. Em um jogo aberto a desconhecidos, some o [cercado](/conceitos/isolar-scripts-sandbox-em-jogos) de tempo e memória.

## Decisões que aparecem cedo

| Decisão | Recomendação |
| --- | --- |
| Nome das coisas | `mod:coisa`, com o prefixo posto pelo jogo |
| Evento com nome errado | Erro na carga, nunca silêncio |
| Mudar um resultado | O mod altera os dados do evento, e o jogo confere os limites |
| Mod que quer guardar algo | Uma gaveta própria no save, com teto de tamanho |
| Acesso ao miolo do jogo | Não ofereça; pergunte o que a pessoa quer fazer |

## Promessa é dívida

Depois do lançamento, cada função pública tem gente dependendo dela. Renomear `mod.ao` quebra quinhentos mods. Por isso:

1. **Publique pouco.** Acrescentar é tranquilo. Retirar é doloroso.
2. **Marque o que é teste.** Um `mod.experimental.clima` avisa que pode mudar.
3. **Use a própria API.** Faça itens e inimigos do jogo original como se fossem um mod. Se você não consegue, ninguém conseguirá.
4. **Escreva a página.** Uma lista das funções, com um exemplo cada, e três mods prontos para copiar.

Como mudar sem quebrar é o tema de [Versões e compatibilidade de mods](/conceitos/versoes-e-compatibilidade-de-mods).

> [!nao] Dados também são API
>
> Antes de script, muitos jogos aceitam mods só de arquivos: novas imagens, textos e números em JSON. É mais seguro, serve à maioria das ideias e dá bem menos trabalho. Comece por aí.

> [!atencao] Não exponha a estrutura interna
>
> Entregar ao mod a lista de inimigos de verdade parece generoso. No dia em que você trocar o `vector` por um [ECS](/conceitos/entity-component-system-ecs), todos os mods param. A API fala a língua do jogo, e não a do seu código.
