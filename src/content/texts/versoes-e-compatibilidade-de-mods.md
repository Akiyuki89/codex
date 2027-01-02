> [!definicao]
>
> **Compatibilidade de mods** é a garantia de que um mod feito ontem funciona no jogo de hoje. Ela se apoia em uma **versão da API**, com regras claras sobre o que cada número significa, e em um período em que o **jeito antigo** continua aceito.

> [!analogia] O carregador de celular
>
> Você troca de celular, e o carregador velho serve, porque o **encaixe** é o mesmo. Um dia o encaixe muda. A loja boa vende um **adaptador** por uns anos e escreve na caixa "modelo antigo, será descontinuado". A ruim muda o pino e deixa você descobrir em casa, com a bateria em 3%.

```animacao
carregador-de-celular-cpp
```

## Três números com sentido

A versão `2.4.1` da API segue o costume chamado *versionamento semântico*:

| Número | Sobe quando | O mod antigo |
| --- | --- | --- |
| **2** (maior) | Algo foi retirado ou mudou de sentido | Pode quebrar |
| **4** (menor) | Nasceu uma função nova | Continua funcionando |
| **1** (conserto) | Só correção | Continua funcionando |

O jogo pode ir da versão 1.0 para a 1.9 sem mexer na API. Por isso os contadores são **separados**: a atualização de Natal troca as fases e não assusta nenhum modder.

## O jogo confere

```cpp versao.h
#pragma once
#include <charconv>
#include <compare>
#include <optional>
#include <string_view>

struct Versao {
  int maior = 0, menor = 0, conserto = 0;
  auto operator<=>(const Versao&) const = default;              // compara na ordem dos campos

  static std::optional<Versao> ler(std::string_view t) {
    int n[3] = {0, 0, 0};
    const char *p = t.data(), *fim = p + t.size();
    for (int i = 0; i < 3; ++i) {
      auto [parou, erro] = std::from_chars(p, fim, n[i]);
      if (erro != std::errc{} || n[i] < 0) return std::nullopt;
      p = parou;
      if (p == fim) return Versao{n[0], n[1], n[2]};
      if (*p++ != '.') return std::nullopt;
    }
    return std::nullopt;
  }
};

enum class Serve { sim, jogoVelho, modVelho, ilegivel };

// "Fiz para a 2.3": serve da 2.3 em diante, até antes da 3.
constexpr Serve conferir(Versao api, std::optional<Versao> pedido) {
  if (!pedido) return Serve::ilegivel;
  if (pedido->maior < api.maior) return Serve::modVelho;
  if (*pedido > api) return Serve::jogoVelho;
  return Serve::sim;
}
```

```cpp conferir.cpp
#include <print>
#include "versao.h"

int main() {
  constexpr Versao api{2, 4, 1};
  const char* frases[] = {"ligado", "precisa de uma versão mais nova do jogo", "feito para a API antiga, procure uma atualização", "versão ilegível na ficha"};
  for (const char* v : {"2.3", "2.4.1", "2.5", "1.9.9", "3.0", "dois", "2.10"})
    std::println("pede {:<6} -> {}", v, frases[int(conferir(api, Versao::ler(v)))]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra conferir.cpp -o conferir && ./conferir
```

```text saída
pede 2.3    -> ligado
pede 2.4.1  -> ligado
pede 2.5    -> precisa de uma versão mais nova do jogo
pede 1.9.9  -> feito para a API antiga, procure uma atualização
pede 3.0    -> precisa de uma versão mais nova do jogo
pede dois   -> versão ilegível na ficha
pede 2.10   -> precisa de uma versão mais nova do jogo
```

Repare em `2.10`. Como texto, viria antes de `2.4`. Como números, vem depois. Nunca compare versões letra por letra.

As duas recusas dizem coisas diferentes, porque a saída é diferente: em uma a pessoa atualiza o **jogo**, na outra, o **mod**.

## Aposentar sem quebrar

Na API 2.4, `mod.curar(n)` ganhou um nome melhor, `mod.vida.somar(n)`. O antigo continua, como uma casca que chama o novo e avisa uma vez:

```cpp aposentar.cpp
#include <print>
#include <set>
#include <string>
#define SOL_ALL_SAFETIES_ON 1
#include <sol/sol.hpp>

int vida = 50;
std::set<std::string> avisados;

void aposentada(const std::string& mod, const std::string& velho, const std::string& novo, const char* sai) {
  if (avisados.insert(mod + velho).second)                       // uma vez por mod
    std::println("[{}] {} será retirada na API {}; use {}", mod, velho, sai, novo);
}

int main() {
  sol::state lua;
  lua.open_libraries(sol::lib::base);
  auto somar = [](int n) { vida = std::clamp(vida + n, 0, 100); };
  lua["mod"] = lua.create_table();
  lua["mod"]["vida"] = lua.create_table_with("somar", somar);
  lua["mod"]["curar"] = [somar](int n) { aposentada("gelo", "mod.curar", "mod.vida.somar", "3.0"); somar(n); };

  lua.script("for i = 1, 3 do mod.curar(10) end");               // mod antigo
  lua.script("mod.vida.somar(5)");                               // mod novo
  std::println("vida: {}", vida);
}
```

```bash
g++ -std=c++23 -Wall -Wextra aposentar.cpp -o aposentar -llua -ldl && ./aposentar
```

```text saída
[gelo] mod.curar será retirada na API 3.0; use mod.vida.somar
vida: 85
```

O mod antigo funcionou, e o autor descobriu o que fazer. Mantenha a casca por um prazo anunciado, e só retire quando subir o número maior.

## O save depois que o mod saiu

A pessoa tira o mod do gelo. O save dela tem uma `gelo:luva`. As três saídas possíveis:

| Saída | Resultado |
| --- | --- |
| Recusar o save | A pessoa perde a partida por causa de uma luva |
| Apagar a luva | Se o mod voltar, ela sumiu para sempre |
| **Guardar sem entender** | O jogo ignora e regrava igual; o mod volta, a luva volta |

```cpp guardar.cpp
#include <print>
#include <set>
#include <nlohmann/json.hpp>
using json = nlohmann::json;

int main() {
  const std::set<std::string> conhecidos{"chave", "mola"};       // o mod do gelo não está instalado
  json save = json::parse(R"({"mochila": [{"id": "chave", "qtd": 1}, {"id": "gelo:luva", "qtd": 2, "brilho": 7}]})");

  json usar = json::array(), guardar = json::array();
  for (const json& item : save["mochila"]) (conhecidos.contains(item["id"]) ? usar : guardar).push_back(item);
  std::println("na mochila: {}", usar.dump());
  std::println("{} item de mod ausente, guardado como veio", guardar.size());

  json novo = usar;                                              // na hora de gravar, tudo volta
  for (const json& item : guardar) novo.push_back(item);
  std::println("no arquivo: {}", novo.dump());
}
```

```bash
g++ -std=c++23 -Wall -Wextra guardar.cpp -o guardar && ./guardar
```

```text saída
na mochila: [{"id":"chave","qtd":1}]
1 item de mod ausente, guardado como veio
no arquivo: [{"id":"chave","qtd":1},{"brilho":7,"id":"gelo:luva","qtd":2}]
```

O `brilho`, que este jogo nunca viu, voltou inteiro. É o mesmo cuidado de [Versões do arquivo de save](/conceitos/versoes-do-arquivo-de-save).

## Antes de lançar a atualização

1. Rode os mods mais usados na versão nova. Um teste automático que só os **carrega** já pega a maioria.
2. Publique a versão de testes uma ou duas semanas antes, para os autores.
3. Escreva o que mudou **na API**, separado do que mudou no jogo.
4. Se a loja permitir, mantenha a versão anterior disponível como opção. Na Steam, isso se faz com um ramo (*branch*) à parte.

> [!atencao] Desligar tudo que não é da última versão
>
> Recusar qualquer mod que não cite a versão exata parece seguro. Na prática, todo mod cai a cada conserto, e os autores param de atualizar. Confie nos três números.
