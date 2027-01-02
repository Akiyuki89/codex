> [!definicao]
>
> O **editor** de uma engine própria é um segundo programa. Ele usa as mesmas bibliotecas do jogo, abre a fase, deixa você mexer e grava o arquivo. O jogo nunca depende dele: recebe só o **arquivo da fase**.

> [!analogia] O provador da loja
>
> No provador, a roupa é a mesma da rua. O que há em volta é que muda: espelho, luz forte, alfinetes, a costureira com a fita no pescoço. Ela prende, solta, volta atrás. Na saída, o cliente leva **a roupa**. O espelho e os alfinetes ficam.

```animacao
provador-da-loja-cpp
```

## Dois programas, uma engine

```arvore
bancada/
├── engine/ (cena, regras, desenho)
├── jogos/faisca/ (abre a fase e joga)
├── ferramentas/editor/ (abre, muda e grava)
└── fases/cozinha.json (o ponto de encontro)
```

As peças de um editor já têm artigos: [painéis com ImGui](/conceitos/interface-com-dear-imgui), [hierarquia e inspetor](/conceitos/hierarquia-de-cena-e-inspetor), [gizmos](/conceitos/gizmos-mover-girar-e-escalar), [desfazer](/conceitos/desfazer-e-refazer-em-jogos). O que falta é o **esqueleto** que as segura. Ele fica de pé sem nenhuma janela, e é por ele que se começa.

## A cena, que é da engine

```cpp cena.h
#pragma once
#include <fstream>
#include <map>
#include <nlohmann/json.hpp>
#include <string>

namespace bancada {
struct Objeto {
  std::string nome;
  float x = 0, y = 0, velocidade = 0;
  bool operator==(const Objeto&) const = default;
  NLOHMANN_DEFINE_TYPE_INTRUSIVE(Objeto, nome, x, y, velocidade)
};
struct Cena {
  std::map<int, Objeto> objetos;
  int proximo = 1;
  bool operator==(const Cena&) const = default;
  NLOHMANN_DEFINE_TYPE_INTRUSIVE(Cena, objetos, proximo)

  void passo(float dt) { for (auto& [id, o] : objetos) o.x += o.velocidade * dt; }     // as regras do jogo
};
inline Cena abrir(const std::string& arquivo) { return nlohmann::json::parse(std::ifstream(arquivo)).get<Cena>(); }
inline void gravar(const Cena& c, const std::string& arquivo) { std::ofstream(arquivo) << nlohmann::json(c).dump(1) << "\n"; }
}
```

## O editor, sem janela

Cada ação é uma linha de texto. Parece antigo, e resolve muito: o botão do painel, a tecla de atalho, o teste e a tarefa repetida passam todos pelo mesmo lugar.

```cpp editor.h
#pragma once
#include <format>
#include <optional>
#include <sstream>
#include <vector>
#include "cena.h"

namespace bancada {
class Editor {
  Cena cena;
  std::optional<Cena> teste;                                   // existe só enquanto se joga
  std::vector<Cena> passado, futuro;                           // desfazer e refazer
  std::string arquivo;

  Objeto* objeto(std::istream& l) {
    int id = 0;
    l >> id;
    auto it = cena.objetos.find(id);
    return it == cena.objetos.end() ? nullptr : &it->second;
  }

public:
  explicit Editor(std::string a) : cena(abrir(a)), arquivo(std::move(a)) {}
  const Cena& visivel() const { return teste ? *teste : cena; }

  std::string fazer(const std::string& linha) {
    std::istringstream l(linha);
    std::string verbo;
    l >> verbo;
    if (verbo == "jogar") { teste = cena; return "jogando em uma cópia"; }
    if (verbo == "parar") { teste.reset(); return "de volta à cena"; }
    if (verbo == "passos") {
      int n = 0;
      l >> n;
      if (!teste) return "não está jogando";
      for (int i = 0; i < n; ++i) teste->passo(1.0f / 60);
      return std::format("{} passos", n);
    }
    if (teste) return "pare o jogo antes de editar";
    if (verbo == "desfazer" || verbo == "refazer") {
      auto &de = verbo == "desfazer" ? passado : futuro, &para = verbo == "desfazer" ? futuro : passado;
      if (de.empty()) return "nada a " + verbo;
      para.push_back(std::exchange(cena, de.back()));
      de.pop_back();
      return "ok";
    }
    if (verbo == "gravar") { gravar(cena, arquivo); return "gravado"; }

    const Cena antes = cena;                                   // daqui para baixo, tudo muda a cena
    std::string resposta = "ok";
    if (verbo == "criar") {
      Objeto o;
      l >> o.nome >> o.x >> o.y;
      cena.objetos[cena.proximo] = o;
      resposta = std::format("criado o {}", cena.proximo++);
    } else if (verbo == "mover") {
      if (auto* o = objeto(l)) l >> o->x >> o->y; else return "não existe";
    } else if (verbo == "velocidade") {
      if (auto* o = objeto(l)) l >> o->velocidade; else return "não existe";
    } else {
      return "não conheço " + verbo;
    }
    if (l.fail()) { cena = antes; return "faltou um valor"; }  // comando pela metade não deixa rastro
    passado.push_back(antes);
    futuro.clear();
    return resposta;
  }
};
}
```

Desfazer guarda a cena **inteira** a cada comando. Para fases de alguns milhares de objetos, serve, e não há como errar. Quando pesar, troque por comandos que sabem se desfazer.

## Uma sessão

A sessão é um arquivo de texto, com um comando por linha:

```cpp editor.cpp
#include <iostream>
#include <print>
#include "editor.h"

int main() {
  bancada::Editor editor("cozinha.json");
  for (std::string linha; std::getline(std::cin, linha);) {
    std::print("{:<20} {:<28}", linha, editor.fazer(linha));
    for (const auto& [id, o] : editor.visivel().objetos) std::print(" {}:{}({:g},{:g})", id, o.nome, o.x, o.y);
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra editor.cpp -o editor && ./editor < sessao.txt
```

```text saída
criar bateria 5 2    criado o 2                   1:aspirador(0,2) 2:bateria(5,2)
velocidade 1 3       ok                           1:aspirador(0,2) 2:bateria(5,2)
mover 2 9 2          ok                           1:aspirador(0,2) 2:bateria(9,2)
mover 2 9            faltou um valor              1:aspirador(0,2) 2:bateria(9,2)
desfazer             ok                           1:aspirador(0,2) 2:bateria(5,2)
jogar                jogando em uma cópia         1:aspirador(0,2) 2:bateria(5,2)
passos 60            60 passos                    1:aspirador(3,2) 2:bateria(5,2)
mover 1 0 0          pare o jogo antes de editar  1:aspirador(3,2) 2:bateria(5,2)
parar                de volta à cena              1:aspirador(0,2) 2:bateria(5,2)
gravar               gravado                      1:aspirador(0,2) 2:bateria(5,2)
voar 1               não conheço voar             1:aspirador(0,2) 2:bateria(5,2)
```

Repare em três momentos. O comando sem o último número foi recusado inteiro. Durante o jogo, o aspirador andou três metros, e mexer na cena foi negado. Ao parar, ele voltou para o zero.

E o jogo, que só conhece `cena.h`, abre o resultado:

```cpp jogo.cpp
#include <print>
#include "cena.h"

int main() {
  bancada::Cena fase = bancada::abrir("cozinha.json");
  for (int i = 0; i < 120; ++i) fase.passo(1.0f / 60);
  for (const auto& [id, o] : fase.objetos) std::println("{} terminou em {:.1f}", o.nome, o.x);
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
aspirador terminou em 6.0
bateria terminou em 5.0
```

O aspirador saiu do zero a 3 metros por segundo, a velocidade escolhida no editor.

## Pôr a janela em volta

Com o esqueleto pronto, cada painel é pequeno. Ele **lê** `visivel()` e **pede** com `fazer(...)`. Um campo arrastável de posição, com a [Dear ImGui](/conceitos/interface-com-dear-imgui), termina chamando `fazer("mover 2 9 2")`. O painel não altera a cena por conta própria. Este artigo não mostra uma janela: o que rodou aqui foi a parte que a janela usa.

> [!atencao] O editor que vira a engine
>
> Quando o jogo passa a incluir `editor.h` "só para uma função", a separação acabou, e o jogador vai baixar o editor junto. Mova a função para a engine. Uma conferência barata: a [montagem do jogo](/conceitos/estrutura-de-pastas-e-modulos) não pode citar a pasta `ferramentas`.
