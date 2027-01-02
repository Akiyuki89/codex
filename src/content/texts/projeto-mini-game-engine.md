> [!definicao]
>
> Uma **mini game engine** é o que sobra quando você tira o jogo: relógio, mundo, entrada, desenho e carga de fase. Neste projeto as peças da **Bancada**, a engine do módulo anterior, viram um conjunto. A prova são **dois jogos** que não têm nada em comum.

> [!analogia] O carrinho de lanche com duas placas
>
> De dia, o carrinho tem placa de **pastel**. À noite, a placa é de **tapioca**. Fogão, gás, caixa e guarda-sol são os mesmos. Troca a receita. Se para vender tapioca fosse preciso furar o balcão, o carrinho seria uma pastelaria com rodas. **A segunda placa é que prova o carrinho**.

```animacao
carrinho-de-duas-placas-cpp
```

## As peças na mesa

Copie seis arquivos do módulo anterior: `relogio.h`, do [núcleo](/conceitos/nucleo-log-memoria-e-tempo); `ecs.h` e `mundo.h`, do [ECS próprio](/conceitos/ecs-proprio-em-jogos); `desenho.h`, `na_memoria.h` e `com_raylib.h`, da [abstração do renderizador](/conceitos/abstracao-do-renderizador-em-jogos). O único novo é o que liga tudo:

```cpp engine.h
#pragma once
#include <cmath>
#include <istream>
#include <map>
#include "desenho.h"
#include "mundo.h"
#include "relogio.h"
namespace bancada {
struct Lugar { float x = 0, y = 0; };
struct Anda { float vx = 0, vy = 0; };
struct Caixa { int largura = 8, altura = 8; std::uint32_t cor = 0xffffffff; int camada = 0; };
struct Entrada { int x = 0, y = 0; };                        // -1, 0 ou 1, venha de teclado ou controle

class Engine {
  Relogio relogio;
  Lista lista{largura, altura};
 public:
  static constexpr int largura = 320, altura = 180;
  using Molde = std::function<void(Ecs&, Entidade)>;
  std::map<std::string, Molde> moldes;                       // o jogo ensina: "ovelha" se monta assim
  Mundo mundo; Agenda agenda; Entrada entrada;
  std::string aviso;                                         // o que o jogo quer dizer ao jogador
  Engine() {
    agenda.incluir(Fase::Simular, "mover", [](Mundo& m, float dt) {
      m.ecs.cada<Lugar, Anda>([&](Entidade, Lugar& l, Anda& a) {
        l.x = std::clamp(l.x + a.vx * dt, 0.0f, float(largura)), l.y = std::clamp(l.y + a.vy * dt, 0.0f, float(altura));
      });
    });
  }
  int carregar(std::istream& fase) {                         // cada linha: molde x y; devolve quantas não entendeu
    int erros = 0; std::string nome;
    for (Lugar l; fase >> nome >> l.x >> l.y;) {
      const auto molde = moldes.find(nome);
      if (molde == moldes.end()) { ++erros; continue; }
      const Entidade e = mundo.ecs.criar();
      mundo.ecs.por(e, l);
      molde->second(mundo.ecs, e);
    }
    return erros;
  }
  void quadro(double segundos, Backend& tela) {
    for (int n = relogio.avancar(segundos); n-- > 0;) agenda.rodar(mundo, float(Relogio::passo));
    lista.zerar();
    mundo.ecs.cada<Lugar, Caixa>([&](Entidade, const Lugar& l, const Caixa& c) {
      lista.retangulo({c.camada, c.cor, int(l.x) - c.largura / 2, int(l.y) - c.altura / 2, c.largura, c.altura});
    });
    tela.executar(lista.pronta());
  }
};
inline float distancia(const Lugar& a, const Lugar& b) { return std::hypot(a.x - b.x, a.y - b.y); }
}
```

Leia o arquivo procurando as palavras "Faísca", "vida" ou "pontos". Não há nenhuma. É esse o teste do [escopo](/conceitos/definir-o-escopo-da-engine).

## Duas placas

No primeiro jogo, o Faísca recolhe baterias e foge do aspirador. No segundo, ele é um cão pastor: as ovelhas fogem **dele**, e a graça é empurrá-las para o cercado.

```cpp faisca.h
#pragma once
#include "engine.h"
inline void montarFaisca(bancada::Engine& e) {
  using namespace bancada;
  struct Heroi { int baterias = 0; }; struct Bateria {}; struct Aspirador {};
  e.moldes["heroi"] = [](Ecs& c, Entidade i) { c.por(i, Heroi{}), c.por(i, Anda{}), c.por(i, Caixa{14, 14, 0xffffd020, 2}); };
  e.moldes["bateria"] = [](Ecs& c, Entidade i) { c.por(i, Bateria{}), c.por(i, Caixa{6, 10, 0xff30d050, 1}); };
  e.moldes["aspirador"] = [](Ecs& c, Entidade i) { c.por(i, Aspirador{}), c.por(i, Anda{}), c.por(i, Caixa{18, 12, 0xffd03030, 2}); };
  e.agenda.incluir(Fase::Entrada, "mandar", [&e](Mundo& m, float) {
    m.ecs.cada<Heroi, Anda>([&](Entidade, Heroi&, Anda& a) { a = {float(e.entrada.x) * 90, float(e.entrada.y) * 90}; });
  });
  e.agenda.incluir(Fase::Reagir, "regras", [&e](Mundo& m, float) {
    m.ecs.cada<Heroi, Lugar>([&](Entidade eu, Heroi& h, Lugar& aqui) {
      m.ecs.cada<Bateria, Lugar>([&](Entidade b, Bateria&, Lugar& l) {
        if (distancia(aqui, l) < 12) e.aviso = std::to_string(++h.baterias) + " baterias", m.depois([b](Ecs& c) { c.apagar(b); });
      });
      m.ecs.cada<Aspirador, Lugar, Anda>([&](Entidade, Aspirador&, Lugar& l, Anda& a) {
        const float d = std::max(1.0f, distancia(aqui, l));
        a = {(aqui.x - l.x) / d * 40, (aqui.y - l.y) / d * 40};
        if (d < 14) e.aviso = "pego com " + std::to_string(h.baterias), m.depois([eu](Ecs& c) { c.apagar(eu); });
      });
    });
  });
}
```

```cpp ovelhas.h
#pragma once
#include "engine.h"
inline void montarOvelhas(bancada::Engine& e) {
  using namespace bancada;
  struct Cao {}; struct Ovelha {};
  e.moldes["cao"] = [](Ecs& c, Entidade i) { c.por(i, Cao{}), c.por(i, Anda{}), c.por(i, Caixa{12, 8, 0xffffd020, 2}); };
  e.moldes["ovelha"] = [](Ecs& c, Entidade i) { c.por(i, Ovelha{}), c.por(i, Anda{}), c.por(i, Caixa{10, 8, 0xfff0f0f0, 1}); };
  e.moldes["cercado"] = [](Ecs& c, Entidade i) { c.por(i, Caixa{60, 180, 0xff205030, 0}); };
  e.agenda.incluir(Fase::Entrada, "pastorear", [&e](Mundo& m, float) {
    int dentro = 0, total = 0;
    m.ecs.cada<Cao, Lugar, Anda>([&](Entidade, Cao&, Lugar& cao, Anda& a) {
      a = {float(e.entrada.x) * 70, float(e.entrada.y) * 70};
      m.ecs.cada<Ovelha, Lugar, Anda>([&](Entidade, Ovelha&, Lugar& l, Anda& o) {
        const float d = std::max(1.0f, distancia(cao, l));
        o = d < 50 ? Anda{(l.x - cao.x) / d * 60, (l.y - cao.y) / d * 60} : Anda{};
        ++total, dentro += l.x > 260;
      });
    });
    e.aviso = std::to_string(dentro) + " de " + std::to_string(total) + " no cercado";
  });
}
```

Cada jogo tem a sua fase:

```text faisca.txt
heroi 40 90
bateria 90 90
bateria 150 90
aspirador 290 150
```

```text ovelhas.txt
cercado 290 90
cao 30 90
ovelha 90 80
ovelha 110 100
ovelha 130 90
```

O mesmo `quadro` recebe um desenhista na memória, que serve aos testes, ou um na janela:

```cpp conferir.cpp
#include <fstream>
#include <print>
#include "faisca.h"
#include "na_memoria.h"
#include "ovelhas.h"
int main() {
  for (const std::string nome : {"faisca", "ovelhas"}) {
    bancada::Engine e;
    nome == "faisca" ? montarFaisca(e) : montarOvelhas(e);
    std::ifstream fase(nome + ".txt"); const int erros = e.carregar(fase);
    bancada::NaMemoria tela(e.largura, e.altura);
    e.entrada.x = 1;                                         // só para a direita
    for (int q = 0; q < 240; ++q) e.quadro(1.0 / 60, tela);
    std::println("{}: {} linhas estranhas; 4 segundos depois: {}", nome, erros, e.aviso);
  }
}
```

O resultado:

```text saída
faisca: 0 linhas estranhas; 4 segundos depois: 2 baterias
ovelhas: 0 linhas estranhas; 4 segundos depois: 1 de 3 no cercado
```

No primeiro, o Faísca correu para a direita até pegar o que havia no caminho. No segundo, o cão empurrou uma ovelha para dentro. Agora a janela, ligada com `-lraylib`, e a foto dela tirada sem monitor:

```cpp janela.cpp
#include <fstream>
#include "com_raylib.h"
#include "faisca.h"
#include "ovelhas.h"
int main(int n, char**) {
  const bool ovelhas = n > 1;                                // com qualquer argumento, abre o segundo jogo
  InitWindow(bancada::Engine::largura, bancada::Engine::altura, "Bancada"), SetTargetFPS(60);
  bancada::Engine e;
  ovelhas ? montarOvelhas(e) : montarFaisca(e);
  std::ifstream fase(ovelhas ? "ovelhas.txt" : "faisca.txt"); e.carregar(fase);
  for (bancada::ComRaylib tela; !WindowShouldClose(); e.quadro(GetFrameTime(), tela)) {
    e.entrada = {IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT), IsKeyDown(KEY_DOWN) - IsKeyDown(KEY_UP)};
    SetWindowTitle(e.aviso.c_str());
  }
  CloseWindow();
}
```

O resultado:

```text saída
                  :++:       ..
                  :++:       ..

                                                   ....
                                                   :::.
```

> [!atencao] A engine que nunca sai da bancada
>
> É tentador passar meses em sombra, editor e rede antes do primeiro jogo. Inverta: só entra na engine o que **dois jogos** já pediram. O que um só usa mora no jogo. E, antes de crescer demais, leia [quando usar uma engine pronta](/conceitos/quando-usar-uma-engine-pronta).
