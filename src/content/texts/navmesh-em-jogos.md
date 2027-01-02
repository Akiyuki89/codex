> [!definicao]
>
> **NavMesh** vem de *navigation mesh*, malha de navegação. É o desenho do **chão por onde se pode andar**, recortado em polígonos **convexos**, sem reentrâncias. Para ir de um lugar a outro, procura-se por quais polígonos passar e depois estica-se uma linha por eles.

> [!analogia] Os tapetes da sala
>
> O chão está molhado, e a regra é pisar só nos **tapetes**. Em cima de um tapete você anda como quiser, em linha reta, sem pensar. O cuidado existe na hora de **passar de um para outro**: tem de ser onde eles se encostam. Para ir à cozinha, você pensa "tapete azul, corredor, tapete redondo". São três escolhas, e não trezentos passos.

```animacao
tapetes-da-sala-cpp
```

## Por que trocar o quadriculado

| | Grade | NavMesh |
| --- | --- | --- |
| Sala vazia de 20 por 20 metros | 1.600 casas de meio metro | 1 polígono |
| Andar na diagonal | Em degraus, ou com correção | Em linha reta |
| Rampas e andares em 3D | Complicado | Natural |
| Mudar o chão durante o jogo | Trocar uma casa | Refazer um pedaço da malha |
| Combina com | Jogos de ladrilhos | Mundos livres, 2D ou 3D |

"Convexo" quer dizer que, ligando dois pontos de dentro, a linha nunca sai. Um retângulo é. Uma sala em L não é, e por isso vira dois pedaços.

## Dois problemas em sequência

1. **Quais polígonos?** É um [grafo](/conceitos/grafos-e-dijkstra-no-mapa-do-jogo): cada polígono é um ponto, e duas bordas encostadas são uma ligação. Na prática usa-se o [A*](/conceitos/busca-de-caminho-em-jogos). Aqui, com quatro polígonos, a busca em largura resolve.
2. **Por onde dentro deles?** Passar pelo centro de cada um faria o Faísca ziguezaguear. Queremos o caminho de um **barbante esticado** entre o início e o fim, que dobra só onde encosta em uma quina.

Cada borda em comum é uma **porta**, com um lado esquerdo e um direito. O barbante precisa passar por todas. O método se chama **algoritmo do funil**: do ponto atual, olhe a abertura formada pelas duas pontas da porta. A cada porta nova, a abertura só pode **apertar**. Quando um lado cruza o outro, existe ali uma quina, e o barbante dobra nela.

```cpp navmesh.h
#pragma once
#include <cmath>
#include <queue>
#include <vector>

struct V2 { float x = 0, y = 0; bool operator==(const V2&) const = default; };
using Poligono = std::vector<V2>;                       // convexo: sem reentrâncias
struct Porta { V2 esq, dir; };                          // a aresta entre dois polígonos

// Maior que zero: c está à direita de quem olha de a para b (na tela, y para baixo).
inline float lado(V2 a, V2 b, V2 c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
inline V2 centro(const Poligono& p) {
  V2 s;
  for (V2 v : p) s = {s.x + v.x / p.size(), s.y + v.y / p.size()};
  return s;
}

inline bool dentro(const Poligono& p, V2 q) {           // do mesmo lado de todas as arestas
  bool mais = false, menos = false;
  for (std::size_t i = 0; i < p.size(); ++i) {
    float d = lado(p[i], p[(i + 1) % p.size()], q);
    mais |= d > 0;
    menos |= d < 0;
  }
  return !(mais && menos);
}

inline bool porta(const Poligono& a, const Poligono& b, Porta& s) {     // dois cantos em comum
  std::vector<V2> c;
  for (V2 v : a) for (V2 w : b) if (v == w) c.push_back(v);
  if (c.size() != 2) return false;
  bool trocar = lado(centro(a), centro(b), c[0]) > 0;
  s = trocar ? Porta{c[1], c[0]} : Porta{c[0], c[1]};
  return true;
}

// Estica um barbante pelas portas: só dobra onde encosta em uma quina.
inline std::vector<V2> esticar(V2 ini, V2 fim, std::vector<Porta> portas) {
  portas.insert(portas.begin(), {ini, ini});
  portas.push_back({fim, fim});
  std::vector<V2> caminho{ini};
  V2 vertice = ini, esq = ini, dir = ini;
  std::size_t iEsq = 0, iDir = 0;
  auto dobrar = [&](V2 quina, std::size_t i) { caminho.push_back(quina); vertice = esq = dir = quina; iEsq = iDir = i; return i; };
  for (std::size_t i = 1; i < portas.size(); ++i) {
    auto [e, d] = portas[i];
    if (lado(vertice, dir, d) <= 0) {                              // a porta aperta pela direita
      if (vertice == dir || lado(vertice, esq, d) > 0) dir = d, iDir = i;
      else { i = dobrar(esq, iEsq); continue; }                    // passou da esquerda: há uma quina
    }
    if (lado(vertice, esq, e) >= 0) {                              // aperta pela esquerda
      if (vertice == esq || lado(vertice, dir, e) < 0) esq = e, iEsq = i;
      else { i = dobrar(dir, iDir); continue; }
    }
  }
  if (!(caminho.back() == fim)) caminho.push_back(fim);
  return caminho;
}
```

`lado` é o [produto vetorial](/conceitos/produto-escalar-e-produto-vetorial) em 2D: o sinal diz de que lado da linha está um ponto.

## Da despensa até a oficina

```cpp main.cpp
#include <raylib.h>
#include <algorithm>
#include <print>
#include "navmesh.h"

// Que polígonos atravessar: busca em largura, de vizinho em vizinho.
std::vector<int> rota(const std::vector<Poligono>& malha, V2 ini, V2 fim) {
  auto onde = [&](V2 p) { return int(std::ranges::find_if(malha, [&](auto& g) { return dentro(g, p); }) - malha.begin()); };
  const int n = int(malha.size()), de = onde(ini), ate = onde(fim);
  if (de == n || ate == n) return {};                       // um dos pontos está fora do chão
  std::vector<int> veio(n, -1), r;
  std::queue<int> fila{{ate}};                              // do fim para o começo
  veio[ate] = ate;
  while (!fila.empty()) {
    int a = fila.front();
    fila.pop();
    for (int b = 0; b < n; ++b)
      if (Porta x; veio[b] < 0 && porta(malha[a], malha[b], x)) veio[b] = a, fila.push(b);
  }
  if (veio[de] < 0) return {};
  for (int p = de;; p = veio[p]) {
    r.push_back(p);
    if (p == ate) return r;
  }
}

int main() {
  const std::vector<Poligono> malha{
      {{10, 10}, {110, 10}, {110, 60}, {110, 90}, {70, 90}, {30, 90}, {10, 90}},        // 0: sala
      {{110, 60}, {200, 60}, {200, 90}, {110, 90}},                                     // 1: corredor
      {{200, 20}, {310, 20}, {310, 150}, {200, 150}, {200, 90}, {200, 60}},             // 2: oficina
      {{30, 90}, {70, 90}, {90, 150}, {30, 150}}};                                      // 3: despensa
  const V2 faisca{40, 140}, bateria{300, 30};

  std::vector<int> r = rota(malha, faisca, bateria);
  std::print("polígonos:");
  for (int p : r) std::print(" {}", p);
  std::vector<Porta> portas(r.size() - 1);
  for (std::size_t i = 0; i + 1 < r.size(); ++i) porta(malha[r[i]], malha[r[i + 1]], portas[i]);
  std::vector<V2> caminho = esticar(faisca, bateria, portas);
  std::print("\npontos:");
  for (V2 p : caminho) std::print(" ({}, {})", p.x, p.y);
  std::println("");

  InitWindow(320, 160, "NavMesh");
  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    for (auto& g : malha)
      for (std::size_t i = 0; i < g.size(); ++i) {
        V2 a = g[i], b = g[(i + 1) % g.size()];
        DrawLineEx({a.x, a.y}, {b.x, b.y}, 4, GRAY);
      }
    for (std::size_t i = 0; i + 1 < caminho.size(); ++i)
      DrawLineEx({caminho[i].x, caminho[i].y}, {caminho[i + 1].x, caminho[i + 1].y}, 5, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

O resultado:

```text saída
polígonos: 3 0 1 2
pontos: (40, 140) (70, 90) (200, 60) (300, 30)

  =.....................=
 .-                     -.                  .-:::::::::::::::::::::::=
 .-                     -.                  ::                :-+++: -.
 .-                     -.                  ::          :=+**+=:     -.
 .-                     -.                  ::   .-=++++-:           -.
 .-                     -:::::::::::::::::--+*+++-:                  -.
 .-                     -.       .-=+++++=-:-:                       -.
 .-                     =-=+++++=-:.        ::                       -.
 .-             :-=+***+*=:.                ::                       -.
  ....=:......+%+::.........................-:                       -.
      -.     +* -                           ::                       -.
      -.    #+  .=                          ::                       -.
      -.  .%-    ::                         ::                       -.
      -. .#:      =.                        ::                       -.
      -..#.        -                        ::                       -.
      -:...........-:                       :-.......................=
```

O caminho passou por quatro polígonos e dobrou em **dois** pontos, as duas quinas em que o barbante encosta. O resto é linha reta.

## De onde vem a malha

Ninguém desenha à mão. Um programa lê a geometria da fase e a produz. O mais conhecido é o **Recast**, de código aberto, que trabalha em par com o **Detour**, responsável pelas buscas. Unity, Unreal e Godot trazem a geração pronta no editor.

Você informa as medidas de quem vai andar:

| Medida | O que ela evita |
| --- | --- |
| Raio | Raspar o ombro: a borda da malha fica afastada da parede |
| Altura | Passar por baixo de uma mesa baixa |
| Degrau máximo | Subir em caixas |
| Inclinação máxima | Escalar barrancos |

Um aspirador pequeno e um robô gigante precisam de **duas malhas**. A porta que serve para um não serve para o outro.

Buracos para pular e escadas de mão entram como **ligações especiais**: "deste ponto àquele, com a animação de pulo".

> [!nao] Seguir o caminho
>
> A malha entrega pontos. Ir de um a outro sem virar como robô é trabalho dos [steering behaviors](/conceitos/steering-behaviors-em-jogos), e não bater nos colegas fica com o [desvio local](/conceitos/desviar-de-outros-agentes).

> [!atencao] O herói fora da malha
>
> Um empurrão pode jogar o personagem alguns centímetros para fora do chão mapeado, e a busca responde "não há caminho". Antes de buscar, leve o ponto para a posição **mais próxima dentro da malha**.
