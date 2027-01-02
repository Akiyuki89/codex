> [!definicao]
>
> A **máquina de estados de animação** decide **qual clipe tocar** e **como passar** de um para outro. É prima da [máquina do personagem](/conceitos/maquina-de-estados-do-personagem), com outra função: aquela decide o que **acontece**, esta decide o que **se vê**.

> [!analogia] O bastão do revezamento
>
> No revezamento 4 por 100, o segundo corredor não espera parado. Ele **já está correndo** quando recebe o bastão. Por alguns metros há dois correndo lado a lado: um terminando, o outro começando. Depois, só o segundo. Se ele partisse do zero no instante da entrega, a corrida daria um tranco.

```animacao
bastao-do-revezamento-cpp
```

## Ler, e não mandar

**O caminho da informação**

```fluxo
Jogo | Rapidez 3,2, no chão, sem golpe
Animação | Lê esses números e escolhe o clipe
Tela | Mostra a pose
```

A seta não volta. Se o dano do golpe dependesse de a animação estar na metade, uma passagem mais curta mudaria o equilíbrio do jogo. Quando um instante da animação **precisa** avisar o jogo, usa-se um caminho próprio, o dos [eventos](/conceitos/eventos-dentro-da-animacao).

## Estados, setas e durações

```cpp animador.h
#pragma once
#include <algorithm>
#include <string>
#include <vector>

struct Jogo { float rapidez = 0; bool noChao = true; bool ferido = false; };   // o que a animação pode ler

struct Seta {
  int de, para;                              // de = -1: vale de qualquer estado
  float duracao;                             // segundos de passagem
  bool (*quando)(const Jogo&);
};

class Animador {
 public:
  struct Tocando { int clipe; float tempo, peso; };

  Animador(std::vector<Seta> setas, int inicial) : setas_(std::move(setas)), pilha_{{inicial, 0, 1}} {}

  void passo(const Jogo& j, float dt) {
    const int atual = pilha_.back().clipe;
    for (const Seta& s : setas_)
      if ((s.de == atual || s.de == -1) && s.para != atual && s.quando(j)) {
        pilha_.push_back({s.para, 0, 0});    // entra com peso zero, já tocando
        duracao_ = s.duracao;
        break;
      }
    const float subida = duracao_ > 0 ? dt / duracao_ : 1;
    Tocando& novo = pilha_.back();
    const float antes = novo.peso;
    novo.peso = std::min(1.0f, novo.peso + subida);
    for (std::size_t i = 0; i + 1 < pilha_.size(); ++i)                        // os antigos dividem o que sobra
      pilha_[i].peso *= antes < 1 ? (1 - novo.peso) / (1 - antes) : 0;
    for (Tocando& t : pilha_) t.tempo += dt;
    std::erase_if(pilha_, [&](const Tocando& t) { return t.peso <= 0.001f && &t != &pilha_.back(); });
  }
  const std::vector<Tocando>& tocando() const { return pilha_; }

 private:
  std::vector<Seta> setas_;
  std::vector<Tocando> pilha_;               // o último é o estado atual
  float duracao_ = 0;
};
```

Repare na "pilha". Se o herói começa a correr e, no meio da passagem, pula, há **três** clipes na tela por um instante. Nenhum é cortado: os antigos dividem o peso que sobra e vão sumindo.

```cpp main.cpp
#include <print>
#include "animador.h"

int main() {
  enum { Parado, Correndo, NoAr, Ferido };
  constexpr const char* NOME[] = {"parado", "correndo", "no ar", "ferido"};
  Animador a({{-1, Ferido, 0.05f, [](const Jogo& j) { return j.ferido; }},      // de qualquer lugar, e antes das outras
              {Ferido, Parado, 0.2f, [](const Jogo& j) { return !j.ferido; }},
              {Parado, NoAr, 0.1f, [](const Jogo& j) { return !j.noChao; }},
              {Correndo, NoAr, 0.1f, [](const Jogo& j) { return !j.noChao; }},
              {NoAr, Parado, 0.1f, [](const Jogo& j) { return j.noChao; }},
              {Parado, Correndo, 0.2f, [](const Jogo& j) { return j.rapidez > 0.5f; }},
              {Correndo, Parado, 0.2f, [](const Jogo& j) { return j.rapidez < 0.3f; }}},
             Parado);
  for (int q = 1; q <= 14; ++q) {
    Jogo j{.rapidez = q >= 2 ? 3.0f : 0.0f, .noChao = q < 5 || q > 8, .ferido = q >= 12};
    a.passo(j, 0.05f);
    std::print("{:.2f} s", q * 0.05f);
    for (auto& t : a.tocando()) std::print("  {} {:.0f}%", NOME[t.clipe], t.peso * 100);
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
0.05 s  parado 100%
0.10 s  parado 75%  correndo 25%
0.15 s  parado 50%  correndo 50%
0.20 s  parado 25%  correndo 75%
0.25 s  parado 12%  correndo 38%  no ar 50%
0.30 s  no ar 100%
0.35 s  no ar 100%
0.40 s  no ar 100%
0.45 s  no ar 50%  parado 50%
0.50 s  no ar 38%  parado 38%  correndo 25%
0.55 s  no ar 25%  parado 25%  correndo 50%
0.60 s  ferido 100%
0.65 s  ferido 100%
0.70 s  ferido 100%
```

Some os pesos de qualquer linha: dá 100, a não ser pelo arredondamento. Aos 0,25 segundo, o pulo interrompeu a passagem de parado para correndo, e os três convivem. Nenhuma pose saltou.

O susto usa `-1`, "de qualquer estado". Sem isso, seria uma seta saindo de cada um, e a esquecida viraria defeito.

## Esperar o clipe acabar?

| Passagem | Espera terminar? |
| --- | --- |
| Golpe para parado | Sim: sai perto do fim |
| Correr para pular | Não: o pulo é imediato |
| Abrir porta | Sim, e o personagem fica preso até lá |

Esperar sem necessidade é a causa mais comum da queixa "o controle demora a responder". O jogo já pulou, e a animação ainda está terminando o passo.

## Poucos estados, clipes misturados

Andar, trotar e correr **não** são três estados. São um, "locomoção", com um [blend space](/conceitos/mistura-de-animacoes-blending) dentro, que lê a rapidez. Assim a máquina fica com cinco ou seis estados, e cabe na tela.

Na Unity ela se chama *Animator Controller*; na Unreal, mora dentro de um [Animation Blueprint](/conceitos/animation-blueprints-e-montagens-na-unreal); na Godot, em um *AnimationTree*.

> [!nao] Uma alternativa à passagem
>
> Em vez de tocar os dois clipes, guarda-se a **diferença** entre a pose da tela e a do clipe novo, e essa diferença vai a zero em alguns décimos de segundo. O nome é *inertialization*. Gasta menos, porque só um clipe é lido.

> [!atencao] Duas verdades sobre o pulo
>
> Se a máquina de animação tem a própria ideia de "no chão", ela discorda do jogo um dia, e o herói corre no ar. Ela **lê** `noChao`, e não calcula.
