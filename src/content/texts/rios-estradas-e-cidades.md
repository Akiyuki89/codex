> [!definicao]
>
> Rios, cidades e estradas não são sorteados: são **consequência do relevo**. O rio segue a descida, a cidade nasce onde há água e chão plano, e a estrada liga as cidades pelo trajeto menos cansativo. Gerados nessa ordem, um explica o outro.

> [!analogia] A água do tanque no quintal
>
> Alguém vira o tanque no quintal de terra. A água não sorteia para onde ir: corre pelo ponto mais baixo, enche uma poça, **transborda** e segue. Dois fios se encontram e viram um maior. No dia seguinte, as formigas abrem carreiros **contornando** os montinhos, e fazem casa perto do que ficou úmido.

```animacao
agua-do-tanque-cpp
```

## O rio que não fica preso

O jeito ingênuo solta uma gota no alto e desce sempre para o vizinho mais baixo. Em um terreno de ruído ela para no primeiro buraco, longe do mar.

O truque é fazer **ao contrário**. Comece pelo mar e suba, visitando sempre a casa mais baixa da borda do que já foi visto. Cada casa anota de qual vizinho veio. Seguindo as anotações, qualquer lugar chega à água. Os buracos são tratados como lagos que transbordam. A técnica se chama *priority flood*.

Depois cada casa recebe uma gota de chuva e a entrega ao vizinho anotado. Onde passam muitas gotas, desenha-se um rio.

```cpp mundo.h
#pragma once
#include <algorithm>
#include <functional>
#include <queue>
#include <ranges>
#include <string>
#include <vector>
#include "fbm.h"

struct Mundo {
  static constexpr int L = 70, A = 22;
  static constexpr float mar = 0.40f;
  std::vector<float> h;
  std::vector<int> paraOnde, chuva;                         // casa seguinte rio abaixo; gotas que passam
  std::vector<char> estrada;
  std::vector<int> cidades;

  explicit Mundo(unsigned semente) : h(L * A), paraOnde(L * A, -1), chuva(L * A, 1), estrada(L * A, 0) {
    Perlin r(semente);
    for (int c = 0; c < L * A; ++c)                          // mais alto à esquerda, mar à direita
      at(h, c) = 0.78f - 0.5f * float(c % L) / L + 0.55f * fbm(r, float(c % L) * 0.07f, float(c / L) * 0.14f);
  }
  template <class T> static T& at(std::vector<T>& v, int c) { return v[std::size_t(c)]; }
  bool agua(int c) { return at(h, c) < mar; }
  bool rio(int c) { return !agua(c) && at(chuva, c) > 45; }
  template <class F> static void vizinhos(int c, F f) {
    const int x = c % L, y = c / L;
    if (x > 0) f(c - 1);
    if (x < L - 1) f(c + 1);
    if (y > 0) f(c - L);
    if (y < A - 1) f(c + L);
  }

  void rios() {
    using Item = std::pair<float, int>;
    std::priority_queue<Item, std::vector<Item>, std::greater<>> borda;       // a mais baixa na frente
    std::vector<char> visto(L * A, 0);
    std::vector<int> ordem;
    for (int c = 0; c < L * A; ++c) if (agua(c)) { borda.push({at(h, c), c}); at(visto, c) = 1; }
    while (!borda.empty()) {
      const auto [nivel, c] = borda.top();
      borda.pop();
      ordem.push_back(c);
      vizinhos(c, [&](int v) {
        if (at(visto, v)) return;
        at(visto, v) = 1;
        at(paraOnde, v) = c;
        borda.push({std::max(nivel, at(h, v)), v});          // dentro de um buraco vale o nível da borda
      });
    }
    for (int c : ordem | std::views::reverse)                // de cima para baixo
      if (at(paraOnde, c) >= 0) at(chuva, at(paraOnde, c)) += at(chuva, c);
  }

  void escolherCidades(int quantas) {
    while (int(cidades.size()) < quantas) {
      int melhor = -1;
      float nota = -1e9f;
      for (int c = 0; c < L * A; ++c) {
        if (agua(c) || rio(c)) continue;
        float n = 0;
        vizinhos(c, [&](int v) { n -= 12 * std::abs(at(h, v) - at(h, c)); n += rio(v) ? 1.0f : 0.0f; });
        for (int o : cidades) n -= 60 / (1 + std::hypot(float(c % L - o % L), 2 * float(c / L - o / L)));
        if (n > nota) nota = n, melhor = c;
      }
      cidades.push_back(melhor);
    }
  }

  void ligar(int de, int ate) {                              // Dijkstra: subir, atravessar rio e abrir estrada custam
    std::vector<float> custo(L * A, 1e9f);
    std::vector<int> veio(L * A, -1);
    std::priority_queue<std::pair<float, int>, std::vector<std::pair<float, int>>, std::greater<>> fila;
    fila.push({at(custo, de) = 0, de});
    while (!fila.empty() && fila.top().second != ate) {
      const auto [g, c] = fila.top();
      fila.pop();
      if (g > at(custo, c)) continue;
      vizinhos(c, [&](int v) {
        if (agua(v)) return;
        const float n = g + (at(estrada, v) ? 0.3f : 1 + 40 * std::abs(at(h, v) - at(h, c)) + (rio(v) ? 6.0f : 0.0f));
        if (n < at(custo, v)) at(custo, v) = n, at(veio, v) = c, fila.push({n, v});
      });
    }
    for (int c = ate; c >= 0; c = at(veio, c)) at(estrada, c) = 1;
  }
};
```

## O mundo pronto

```cpp gerar.cpp
#include <print>
#include "mundo.h"

int main() {
  Mundo m(5);
  m.rios();
  m.escolherCidades(4);
  for (std::size_t i = 1; i < m.cidades.size(); ++i) m.ligar(m.cidades[0], m.cidades[i]);

  int pontes = 0;
  for (int y = 0; y < Mundo::A; ++y) {
    std::string s;
    for (int x = 0; x < Mundo::L; ++x) {
      const int c = y * Mundo::L + x;
      const bool rio = m.rio(c), estrada = Mundo::at(m.estrada, c);
      pontes += rio && estrada;
      s += m.agua(c) ? '~' : std::ranges::contains(m.cidades, c) ? 'C' : rio && estrada ? '=' : rio ? 's'
         : estrada ? '+' : Mundo::at(m.h, c) > 0.8f ? '^' : Mundo::at(m.h, c) > 0.65f ? ':' : ' ';
    }
    std::println("{}", s);
  }
  std::println("maior rio: {} gotas; pontes: {}", std::ranges::max(m.chuva), pontes);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra gerar.cpp -o gerar && ./gerar
```

```text saída
:::::: Csssssssssssssss                         ~~~~~~~~~~~~~~~     ~~
:::::::++++::::       ssssssss                  ~~~~~~~  ~~~         ~
^^::::::::++++::             s                ~~~~~~~~~~~~~~         ~
^^^^^::::::::+:::::::: ::    ssssssssssssssCss~~~~~~~~~~~~~          ~
^^^^^^^::::::++::::::::::                 s=s     ~~~~~~~~~~~~        
^^^^^^^^^^^:::+:: ::::::::   +++++++++++++++      ~ ~~~~~~~~~~~~    ~~
^^^^^^^:::::::+:  :::::::    +            +         ~~~~~~~~~~~~~~~~~~
^^^^^^::::::::+sssssssss    ++            +          ~~~~~~~~~~~~~~~~~
:^^^:::::::: s=s  +++++=+++++             +~~~~     ~~~~~~   ~~~~~~~~~
::::::sss::::sC++++::  ssssssssss~~~~     +~~~~~ ~~ ~         ~~~~~~~~
::::::::s:::ssss:::::::           ~~~     +~~~~~~~~~        ~~~~~~~~~~
^^::::::sssss  ss:::::::::         s      + ~~~~~~~~~    ~~~~~~~~~~~~~
^^^^^:::::::::::ss:::::::          s      + ~~~  ~~~~~~~~~~~~~~~~~~~~~
:::::::::::::::::s:::::::         ss      + ~~~~  ~~~~~~~~~~~~~~~~~~~~
:^^::::ssss::::::s::::::::        s       + ~~~~~~~~~~~~~~~~~~~~~~~~~~
::::::ss  sssss:ss:::::::::   sssss       + ~       ~   ~~~~~~~~~~~~~~
::::  s       sss:::::::::    s           +                 ~~~~~~~~~~
:::            :::::::::::    s           +            ~~~ ~~~~~~~~~~~
:::            :::::^:::::           :::  ++    ~     ~~~~~~~~~~~~~~~~
::::         ::::::::::::::        :::     ++ sss~   ~~~~~~~~~~~~~~~~~
::::        ::::::::::::::::::::::          ++++C      ~~~~~~~~~~~~~~~
::::        ::::::::::::::::::                    ~~    ~~~~~~~~~~~~~~
maior rio: 432 gotas; pontes: 3
```

O `s` é rio, `+` estrada, `=` ponte, `C` cidade, `^` serra e `:` encosta. Os rios descem recebendo afluentes e **sempre** terminam na água, seja o mar, seja um lago. As estradas dobram para fugir das ladeiras e dividem trechos, porque andar em estrada pronta custa 0,3 no lugar de 1.

## Dar corpo ao rio

- **Largura:** cresce com a raiz quadrada das gotas. Quatro vezes mais água, o dobro da largura.
- **Leito:** abaixe o terreno ao longo do rio, e um pouco as margens, para ele não correr em cima do morro.
- **Curvas:** a grade dá quinas. Passe uma [spline](/conceitos/curvas-de-bezier-e-splines) pelos pontos e desloque-os um pouco com ruído.
- **Lagos:** onde a água precisou transbordar, a casa estava abaixo do nível da borda. Encha até ele.

## Da estrada à rua

Dentro da cidade o processo muda. Um caminho bastante usado:

**Uma cidade pequena**

```fluxo
Ruas principais | As estradas que chegam, prolongadas até se cruzarem na praça
Quarteirões | As áreas entre as ruas, divididas até um tamanho bom
Lotes | Cada quarteirão fatiado, todos com um lado para a rua
Construções | Um tipo por lote: loja na praça, casa nas bordas
Detalhes | Poço, árvore, cerca, gente com rotina
```

As construções podem sair de [gramáticas](/conceitos/gramaticas-e-l-systems).

> [!atencao] Gerar na ordem errada
>
> Com a cidade antes do rio, você terá um rio no meio da igreja. Siga sempre: relevo, água, cidades, estradas, vegetação. Cada etapa só lê as anteriores. Se uma precisar mudar o relevo, como ao aplainar a praça, faça isso antes de plantar as árvores.
