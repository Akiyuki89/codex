> [!definicao]
>
> Nesta prática, dez mil aspiradores andam e se **empurram** quando ficam perto demais, para não virar um bolo só. É a conta mais comum e mais cara de um jogo cheio. Vamos levá-la ao [orçamento](/conceitos/orcamento-de-tempo-por-quadro-em-cpp) de 2 ms, medindo cada passo.

> [!analogia] O pátio na hora da saída
>
> Dez mil pessoas em um pátio, e cada uma precisa saber **quem está ao alcance do braço**. Se todo mundo perguntar o nome a todo mundo, a tarde acaba. Pinte **quadrados no chão**: cada um olha o seu e os oito em volta. A pergunta passa a ser para dez pessoas.

```animacao
patio-quadriculado-cpp
```

## O combinado

Toda versão responde à mesma pergunta: quantos pares estão a menos de 20 pontos? Esse número é o **controle**. Se mudar, a versão nova está errada.

```cpp comum.h
#pragma once
#include <algorithm>
#include <chrono>
#include <cmath>
#include <print>
#include <random>
#include <string>
#include <vector>

const int N = 10'000;
const float LADO = 2000, PERTO = 20, DT = 1 / 60.f;

struct Ponto { float x, y; };

inline std::vector<Ponto> lugares() {
  std::mt19937 dado(7);
  std::uniform_real_distribution<float> em(0, LADO);
  std::vector<Ponto> p(N);
  for (auto& q : p) { q.x = em(dado); q.y = em(dado); }
  return p;
}

template <class F>
void mostrar(const char* nome, int vezes, F quadro) {
  long pares = quadro();                                  // o primeiro quadro é o controle
  std::vector<double> t;
  for (int i = 0; i < vezes; ++i) {
    auto inicio = std::chrono::steady_clock::now();
    quadro();
    t.push_back(std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - inicio).count());
  }
  std::ranges::sort(t);
  std::println("{:<26} {:8.2f} ms   {} pares", nome, t[t.size() / 2], pares);
}
```

## Versão 1: a direta

Um objeto por inimigo, e cada um olha todos os outros:

```cpp v1.cpp
#include <memory>
#include "comum.h"

struct Inimigo {
  std::string nome = "aspirador de corredor";
  float x = 0, y = 0, fx = 0, fy = 0;
  virtual ~Inimigo() = default;
  virtual long empurrar(const std::vector<std::unique_ptr<Inimigo>>& todos) {
    long perto = fx = fy = 0;
    for (auto& o : todos) {
      float d = std::hypot(x - o->x, y - o->y);
      if (d >= PERTO || d == 0) continue;          // d == 0: sou eu mesmo
      ++perto;
      fx += (x - o->x) / d * (PERTO - d);
      fy += (y - o->y) / d * (PERTO - d);
    }
    return perto;
  }
};

int main() {
  std::vector<std::unique_ptr<Inimigo>> todos;
  for (auto p : lugares()) { todos.push_back(std::make_unique<Inimigo>()); todos.back()->x = p.x; todos.back()->y = p.y; }
  mostrar("1. todos com todos", 5, [&] {
    long pares = 0;
    for (auto& i : todos) pares += i->empurrar(todos);
    for (auto& i : todos) { i->x += i->fx * DT; i->y += i->fy * DT; }
    return pares / 2;
  });
}
```

```bash
g++ -std=c++23 -O2 v1.cpp -o v1 && ./v1
```

```text saída
1. todos com todos           192.39 ms   15414 pares
```

São cem milhões de perguntas por quadro. O [profiler](/conceitos/profilers-perf-tracy-e-vtune-em-cpp) apontaria o `hypot`, e a tentação é trocar só ele.

## Versão 2: comparar quadrados

Troquei `hypot` pela [comparação de quadrados](/conceitos/hash-divisao-e-raiz-contas-que-custam-caro-em-cpp), com a raiz só para quem está perto. O resto é igual:

```cpp v2.cpp trecho
      float dx = x - o->x, dy = y - o->y, d2 = dx * dx + dy * dy;
      if (d2 >= PERTO * PERTO || d2 == 0) continue;
      float d = std::sqrt(d2);
```

```bash
g++ -std=c++23 -O2 v2.cpp -o v2 && ./v2
```

```text saída
2. sem a raiz                 65.04 ms   15414 pares
```

Melhorou, e ainda está muito longe. Continuam cem milhões de perguntas. É a hora de mudar a **receita**.

## Versão 3: quadrados no chão

O mundo vira uma [grade](/conceitos/spatial-partition-quem-esta-perto-de-mim-em-cpp) de casas de 20 por 20. Quem está a menos de 20 pontos só pode estar na mesma casa ou em uma das oito vizinhas:

```cpp v3.cpp
#include "comum.h"

struct Inimigo { std::string nome = "aspirador de corredor"; float x = 0, y = 0, fx = 0, fy = 0; };

int main() {
  const int C = int(LADO / PERTO) + 2;                          // casas por lado, com folga na borda
  std::vector<Inimigo> todos(N);
  auto p = lugares();
  for (int i = 0; i < N; ++i) { todos[i].x = p[i].x; todos[i].y = p[i].y; }
  std::vector<std::vector<int>> casa(C * C);
  auto qual = [&](float v) { return std::clamp(int(v / PERTO), 0, C - 1); };

  mostrar("3. com a grade", 51, [&] {
    for (auto& c : casa) c.clear();
    for (int i = 0; i < N; ++i) casa[qual(todos[i].y) * C + qual(todos[i].x)].push_back(i);

    long pares = 0;
    for (auto& a : todos) {
      a.fx = a.fy = 0;
      int cx = qual(a.x), cy = qual(a.y);
      for (int y = std::max(cy - 1, 0); y <= std::min(cy + 1, C - 1); ++y)
        for (int x = std::max(cx - 1, 0); x <= std::min(cx + 1, C - 1); ++x)
          for (int j : casa[y * C + x]) {
            const Inimigo& b = todos[j];
            float dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
            if (d2 >= PERTO * PERTO || d2 == 0) continue;
            float d = std::sqrt(d2);
            ++pares;
            a.fx += dx / d * (PERTO - d);
            a.fy += dy / d * (PERTO - d);
          }
    }
    for (auto& a : todos) { a.x += a.fx * DT; a.y += a.fy * DT; }
    return pares / 2;
  });
}
```

```bash
g++ -std=c++23 -O2 v3.cpp -o v3 && ./v3
```

```text saída
3. com a grade                 1.23 ms   15414 pares
```

Mesmos pares, e mais de cem vezes menos tempo que a versão 1. Esse salto veio da receita, e nenhuma opção do compilador chegaria perto.

## Versão 4: arrumar os dados

Já cabe no orçamento. Dá para ir além com o que este módulo ensinou: só os [dados quentes](/conceitos/data-oriented-design-em-cpp), e guardados **na ordem da grade**, para os vizinhos no mundo serem vizinhos na memória. Cada casa deixa de ser um vetor e passa a ser um trecho de uma lista só:

```cpp v4.cpp, o miolo
for (int i = 0; i < N; ++i) ++inicio[casa[i] = qual(p[i].y) * C + qual(p[i].x)];   // quantos em cada casa
for (int c = 0, soma = 0; c <= C * C; ++c) soma += std::exchange(inicio[c], soma);   // onde começa cada uma
for (int i = 0; i < N; ++i) ordenado[inicio[casa[i]]++] = p[i];                      // cada um no seu trecho
```

Com isso, três casas lado a lado são **um trecho contínuo**, e o laço de dentro anda em linha reta pela memória. O resto da conta é o da versão 3. Essa arrumação, passo a passo e com o código inteiro, está em [Spatial Partition](/conceitos/spatial-partition-quem-esta-perto-de-mim-em-cpp).

```bash
./v1; ./v2; ./v3; ./v4
```

```text saída
1. todos com todos           189.50 ms   15414 pares
2. sem a raiz                 72.74 ms   15414 pares
3. com a grade                 1.26 ms   15414 pares
4. dados em ordem              0.63 ms   15414 pares
```

Os milissegundos mudam de máquina para máquina. O que se repete é a forma da escada.

De 1 para 2 mudou **uma conta**, em três linhas. De 2 para 3 mudou **a receita**, e o código continua legível. De 3 para 4 mudou **a arrumação dos dados**, e o código ficou bem mais difícil.

A versão 3 já resolve o problema da maioria dos jogos. A 4 se paga quando a conta cresce para cem mil, ou quando sobra pouco tempo para o resto. Na versão 4, os inimigos mudam de lugar na lista a cada quadro: quem guarda "o inimigo 42" precisa de um [identificador](/conceitos/identificadores-handles-guid-e-hash-de-nome) à parte.

O próximo passo é dividir o trabalho entre os núcleos do processador. É o módulo seguinte, a partir de [Threads com std::jthread](/conceitos/threads-com-jthread-em-cpp).

> [!atencao] O controle não é enfeite
>
> Ao escrever a versão 4, um erro de uma casa na borda faz o programa ficar **mais rápido**, porque olha menos gente. Só o número de pares denuncia. Otimização sem conferência é um jeito rápido de dar a resposta errada.
