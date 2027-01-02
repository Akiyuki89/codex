> [!definicao]
>
> Um **roguelike** é um jogo de exploração por turnos em que o mapa muda a cada partida e morrer é começar de novo. Neste projeto o Faísca desce os porões da fábrica. Só se vê o que a lanterna alcança, e em cada andar há aspiradores dormindo.

> [!analogia] A caixa de papelão com um furo
>
> Seu Tião fez um labirinto dentro de uma caixa fechada, com **um furo** para olhar e uma lanterna. Você vê um pedaço de cada vez e vai desenhando no papel. O que já desenhou continua no papel, mesmo sem ver. Mas a bolinha que se mexe só aparece onde a luz bate **agora**.

```animacao
caixa-com-um-furo-cpp
```

O arquivo `masmorra.h`, com salas, corredores e a sala mais distante, é o de [Geração de masmorras](/conceitos/geracao-de-masmorras-em-jogos). Copie sem mudar. Faltam três coisas para virar jogo: **visão**, **perseguição** e **turnos**.

## O jogo

```cpp porao.h
#pragma once
#include <print>
#include "masmorra.h"

struct Lugar {
  int x = 0, y = 0;
  bool operator==(const Lugar&) const = default;
  Lugar operator+(Lugar o) const { return {x + o.x, y + o.y}; }
};
struct Aspirador { Lugar onde; int vida = 2; bool acordado = false; };

class Porao {
  static constexpr int L = Masmorra::L, A = Masmorra::A;
  static constexpr Lugar lados[] = {{0, -1}, {-1, 0}, {0, 1}, {1, 0}};        // w, a, s, d
  std::mt19937 sorte;
  std::vector<std::string> mapa;
  std::vector<char> visto, agora;                                // o papel, e a luz deste turno
  std::vector<Aspirador> aspiradores;
  Lugar heroi;
  static std::size_t n(Lugar p) { return std::size_t(p.y * L + p.x); }
  static bool dentro(Lugar p) { return p.x >= 0 && p.x < L && p.y >= 0 && p.y < A; }
  char& em(Lugar p) { return mapa[std::size_t(p.y)][std::size_t(p.x)]; }
  bool anda(Lugar p) const { return dentro(p) && mapa[std::size_t(p.y)][std::size_t(p.x)] != ' '; }
  auto quemEsta(Lugar p) { return std::ranges::find(aspiradores, p, &Aspirador::onde); }

  void descer() {
    const Masmorra m{unsigned(sorte())};
    mapa = m.mapa;
    visto.assign(L * A, 0);
    aspiradores.clear();
    heroi = {m.salas[0].cx(), m.salas[0].cy()};
    const auto passos = m.passosDesde(0);
    const auto fim = std::size_t(std::ranges::max_element(passos) - passos.begin());
    for (std::size_t i = 1; i < m.salas.size(); ++i) {
      const Sala& s = m.salas[i];
      em({s.cx(), s.cy()}) = i == fim ? '>' : i % 3 == 0 ? '+' : '$';
      if (int(sorte() % 4) < 2 + andar) aspiradores.push_back({{s.x + 1, s.y + 1}, (3 + andar) / 2});
    }
    ++andar, olhar();
  }
  void olhar() {                                                 // um traço reto até cada casa por perto
    agora.assign(L * A, 0);
    for (int dy = -5; dy <= 5; ++dy)
      for (int dx = -10; dx <= 10; ++dx)
        for (int i = 0, passos = std::max({std::abs(dx), std::abs(dy), 1}); i <= passos; ++i) {
          const Lugar p = heroi + Lugar{dx * i / passos, dy * i / passos};
          if (dentro(p)) agora[n(p)] = visto[n(p)] = 1;
          if (!anda(p)) break;                                   // parede: a luz para aqui
        }
  }
  std::vector<int> distancias(Lugar inicio, bool soVisto) const {             // busca em largura
    std::vector<int> d(std::size_t(L * A), 9999);
    std::vector<Lugar> fila{inicio};
    d[n(inicio)] = 0;
    for (std::size_t k = 0; k < fila.size(); ++k)
      for (Lugar l : lados)
        if (const Lugar p = fila[k] + l; anda(p) && d[n(p)] == 9999 && (!soVisto || visto[n(p)])) {
          d[n(p)] = d[n(fila[k])] + 1;
          fila.push_back(p);
        }
    return d;
  }
  Lugar explorar() {                                             // um passo para a novidade mais próxima
    const auto d = distancias(heroi, true);
    Lugar alvo = heroi;
    int melhor = 9999;
    for (int i = 0; i < L * A; ++i) {
      const Lugar p{i % L, i / L};
      const bool divisa = std::ranges::any_of(lados, [&](Lugar l) { return dentro(p + l) && !visto[n(p + l)]; });
      const int nota = d[n(p)] + (em(p) == '>' ? 1000 : 0);      // a escada fica para o fim
      if (nota > 0 && (divisa || std::string("$+>").contains(em(p))) && nota < melhor) { melhor = nota; alvo = p; }
    }
    for (const auto& a : aspiradores) if (agora[n(a.onde)] && d[n(a.onde)] < 9999) alvo = a.onde;
    const auto volta = distancias(alvo, true);                   // e agora, do alvo até aqui
    return heroi + *std::ranges::min_element(lados, {}, [&](Lugar l) { return anda(heroi + l) ? volta[n(heroi + l)] : 9999; });
  }

public:
  int andar = 0, vida = 12, sucata = 0;
  explicit Porao(unsigned semente) : sorte(semente) { descer(); }
  void jogar(char tecla) {
    const auto lado = std::string("wasd").find(tecla);
    const Lugar novo = tecla == 'o' ? explorar() : lado != std::string::npos ? heroi + lados[lado] : heroi;
    if (vida <= 0 || !anda(novo)) return;
    if (auto a = quemEsta(novo); a != aspiradores.end()) {
      if (--a->vida <= 0) aspiradores.erase(a), ++sucata;
    } else {
      heroi = novo;
      const char achou = std::exchange(em(heroi), '.');
      if (achou == '>') return descer();
      sucata += achou == '$';
      if (achou == '+') vida = std::min(12, vida + 4);
    }
    const auto d = distancias(heroi, false);                     // uma conta, para todos eles
    for (Aspirador& a : aspiradores) {
      a.acordado |= agora[n(a.onde)] != 0;                       // se você o vê, ele vê você
      const int longe = d[n(a.onde)];
      if (!a.acordado) continue;
      if (longe == 1) { --vida; continue; }
      const auto serve = [&](Lugar l) { const Lugar p = a.onde + l; return anda(p) && d[n(p)] < longe && quemEsta(p) == aspiradores.end(); };
      if (const auto l = std::ranges::find_if(lados, serve); l != std::end(lados)) a.onde = a.onde + *l;
    }
    olhar();
  }
  void mostrar() {
    for (int y = 0; y < A; ++y) {
      std::string linha(L, ' ');
      for (int x = 0; x < L; ++x) if (visto[n({x, y})]) linha[std::size_t(x)] = anda({x, y}) ? em({x, y}) : '#';
      for (const auto& a : aspiradores) if (a.onde.y == y && agora[n(a.onde)]) linha[std::size_t(a.onde.x)] = 'A';
      if (heroi.y == y) linha[std::size_t(heroi.x)] = '@';
      if (linha.contains('#')) std::println("{}", linha);
    }
    std::println("andar {}  vida {}  sucata {}", andar, vida, sucata);
  }
};
```

`visto` e `agora` são o papel e a luz: o chão aparece se já foi visto, e o aspirador só se está na luz deste turno. Já `distancias` diz quantos passos há até cada casa, com a [busca em largura](/conceitos/grafos-e-dijkstra-no-mapa-do-jogo). Calculada a partir do herói, ela move **todos** os aspiradores: cada um vai para o vizinho de número menor. Calculada a partir de um alvo, ela guia a tecla `o`, que explora sozinha.

```cpp main.cpp
#include <iostream>
#include "porao.h"

int main(int quantos, char** args) {
  Porao p(quantos > 1 ? unsigned(std::stoul(args[1])) : std::random_device{}());
  for (char c; std::cin >> c;) p.jogar(c);                       // w a s d, ponto espera, o explora
  p.mostrar();
}
```

Para jogar de verdade, chame `mostrar` também dentro do laço. Aqui vão 90 vezes a tecla `o`:

```bash
g++ -std=c++23 -O2 -Wall -Wextra main.cpp -o porao
printf 'o%.0s' {1..90} | ./porao 3
```

```text saída
      #############                                                     
      #...........#                                                     
      #...........#     ###############                                 
      #...........#     #.............#                                 
      #...........#######.............#########,#                       
      #................................,,,,,,,,,,                       
      ###################..............##########                       
                        #######.######.######                           
               #############  #.#...........#                           
               #...........#  #.............#                           
           #####...........####.#...........,,,,                        
           ,,,,,................################.                       
           ..###...........#.####                                       
               #...........#.#                                          
               #############.#####                                      
                      #.....@....#                                      
                      #.A...$....,,,,,                                  
                      #..........#####.                                 
                      ############                                      
andar 1  vida 12  sucata 5
```

O branco ainda não foi visto, e o `#` é a parede que a luz tocou. Um aspirador acaba de entrar na sala.

A tecla `o` é também um testador que não cansa. Se em algum de trezentos porões ela não achar a escada, há uma sala isolada:

```cpp teste.cpp
#include "porao.h"

int main() {
  int presos = 0, soma = 0;
  for (unsigned s = 0; s < 300; ++s) {
    Porao p(s);
    for (int t = 0; t < 1500 && p.vida > 0; ++t) p.jogar('o');
    presos += p.vida > 0 && p.andar == 1;
    soma += p.andar;
  }
  std::println("presos no primeiro andar: {}; andar em que o robô para: {:.1f} em média", presos, soma / 300.0);
}
```

O resultado:

```text saída
presos no primeiro andar: 0; andar em que o robô para: 3.7 em média
```

A média também ajuda a **equilibrar**. Se uma poção nova fizer o robô chegar ao dobro, ela é forte demais. Ele joga mal, mas joga sempre igual, e por isso a comparação é justa.

> [!atencao] Inventário antes do porão
>
> O projeto costuma morrer na décima poção, sem que dê para descer a escada. Termine primeiro o ciclo inteiro: entrar, explorar, lutar, descer, morrer. Itens entram em um jogo que **já é jogado**.
