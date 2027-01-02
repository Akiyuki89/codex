> [!definicao]
>
> A **camada de plataforma** é a parte da engine que fala com o sistema operacional: abre a janela, recolhe teclado, mouse e controle, dá as horas e mostra o quadro. Ela traduz tudo para tipos **da engine**, e o resto do código nunca vê uma função do Windows nem da raylib.

> [!analogia] O intérprete da feira
>
> Na feira internacional, seu Tião recebe compradores do Japão, da Itália e do Egito. Ao lado dele fica **uma intérprete**. Os três pedem do jeito deles, e ele ouve sempre a mesma frase em português: "vinte carrinhos azuis". Se vier alguém da Noruega, troca-se a intérprete. Seu Tião continua igual.

```animacao
interprete-da-feira-cpp
```

## O que passa por ali

| Serviço | O que a engine pede |
| --- | --- |
| Janela | Abrir, tamanho, tela cheia, pediram para fechar? |
| Entrada | O que aconteceu desde o último quadro |
| Tempo | Quantos segundos desde que abriu |
| Mostrar | O quadro está pronto, pode trocar |
| Arquivos | Onde ficam os saves deste usuário |

## Evento e estado

O sistema avisa por **eventos**: "a tecla 32 desceu", "a janela mudou de tamanho". Cada um acontece uma vez. O jogo às vezes quer isso (pular) e às vezes quer o **estado**: "a seta está apertada **agora**?" (andar).

A engine recebe os eventos e monta o estado a partir deles. Guardando também o estado do quadro anterior, as duas perguntas têm resposta:

| Agora | Antes | Significa |
| --- | --- | --- |
| Apertada | Solta | Acabou de apertar |
| Apertada | Apertada | Está segurando |
| Solta | Apertada | Acabou de soltar |

## A interface e o teclado

```cpp plataforma.h
#pragma once
#include <array>
#include <variant>
#include <vector>

enum class Tecla { Esquerda, Direita, Espaco, Esc, Total };

struct TeclaMudou { Tecla tecla; bool apertada; };
struct JanelaMudou { int largura, altura; };
struct PediuParaFechar {};
using Evento = std::variant<TeclaMudou, JanelaMudou, PediuParaFechar>;

class Plataforma {                                  // o que a engine pede ao sistema
public:
  virtual ~Plataforma() = default;
  virtual std::vector<Evento> eventos() = 0;        // o que houve desde a última vez
  virtual double segundos() const = 0;
};

class Teclado {                                     // monta o estado a partir dos eventos
  std::array<bool, int(Tecla::Total)> agora{}, antes{};
public:
  void novoQuadro() { antes = agora; }
  void receber(const TeclaMudou& e) { agora[int(e.tecla)] = e.apertada; }
  bool segurando(Tecla t) const { return agora[int(t)]; }
  bool apertou(Tecla t) const { return agora[int(t)] && !antes[int(t)]; }
};
```

O `std::variant` diz que um evento é **uma** dessas três coisas, como foi visto em [optional, variant e expected](/conceitos/optional-variant-e-expected-em-cpp).

## O jogo, sem saber onde está

```cpp jogo.h
#pragma once
#include <print>
#include "plataforma.h"

struct Partida {
  float x = 0;
  int pulos = 0, largura = 640;
  bool rodando = true;

  void quadro(Plataforma& p, Teclado& teclado) {
    teclado.novoQuadro();
    for (const Evento& e : p.eventos()) {
      if (auto* t = std::get_if<TeclaMudou>(&e)) teclado.receber(*t);
      if (auto* j = std::get_if<JanelaMudou>(&e)) largura = j->largura;
      if (std::holds_alternative<PediuParaFechar>(e)) rodando = false;
    }
    if (teclado.segurando(Tecla::Direita)) x += 5;
    if (teclado.apertou(Tecla::Espaco)) ++pulos;
  }
};
```

Nenhum `#include <raylib.h>` nesse arquivo. Agora uma plataforma **de mentira**, que toca eventos gravados:

```cpp gravada.cpp
#include <utility>
#include "jogo.h"

class PlataformaGravada : public Plataforma {
  std::vector<std::vector<Evento>> fita;            // uma lista de eventos por quadro
  std::size_t q = 0;
public:
  explicit PlataformaGravada(std::vector<std::vector<Evento>> f) : fita(std::move(f)) {}
  std::vector<Evento> eventos() override { return q < fita.size() ? fita[q++] : std::vector<Evento>{PediuParaFechar{}}; }
  double segundos() const override { return q / 60.0; }
};

int main() {
  PlataformaGravada p({{TeclaMudou{Tecla::Direita, true}},
                       {TeclaMudou{Tecla::Espaco, true}},
                       {},                                        // segurando as duas
                       {TeclaMudou{Tecla::Espaco, false}, JanelaMudou{1280, 720}},
                       {TeclaMudou{Tecla::Espaco, true}, TeclaMudou{Tecla::Direita, false}}});
  Teclado teclado;
  Partida jogo;
  while (jogo.rodando) {
    jogo.quadro(p, teclado);
    std::println("{:.3f} s: x {:>2}, pulos {}, largura {}", p.segundos(), jogo.x, jogo.pulos, jogo.largura);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra gravada.cpp -o gravada && ./gravada
```

```text saída
0.017 s: x  5, pulos 0, largura 640
0.033 s: x 10, pulos 1, largura 640
0.050 s: x 15, pulos 1, largura 640
0.067 s: x 20, pulos 1, largura 1280
0.083 s: x 20, pulos 2, largura 1280
0.083 s: x 20, pulos 2, largura 1280
```

O espaço ficou apertado por dois quadros e contou **um** pulo. Apertado de novo no quinto quadro, contou o segundo. A última linha é a fita acabando e pedindo para fechar.

Essa plataforma serve para mais do que testes: repete uma partida, toca a demonstração da tela de título e roda o servidor do jogo, que não tem monitor.

## A de verdade, com raylib

A raylib já entrega o estado pronto, então aqui o caminho é o contrário: comparar e gerar eventos.

```cpp comraylib.cpp
#include <raylib.h>
#include <utility>
#include "jogo.h"

class PlataformaRaylib : public Plataforma {
public:
  PlataformaRaylib() { InitWindow(320, 80, "Faísca"); SetTargetFPS(60); }
  ~PlataformaRaylib() override { CloseWindow(); }

  std::vector<Evento> eventos() override {
    static constexpr std::pair<int, Tecla> mapa[] = {
        {KEY_LEFT, Tecla::Esquerda}, {KEY_RIGHT, Tecla::Direita}, {KEY_SPACE, Tecla::Espaco}};
    std::vector<Evento> lista;
    for (auto [deles, nossa] : mapa) {
      if (IsKeyPressed(deles)) lista.push_back(TeclaMudou{nossa, true});
      if (IsKeyReleased(deles)) lista.push_back(TeclaMudou{nossa, false});
    }
    if (WindowShouldClose()) lista.push_back(PediuParaFechar{});
    return lista;
  }
  double segundos() const override { return GetTime(); }
};

int main() {
  PlataformaRaylib p;
  Teclado teclado;
  Partida jogo;
  while (jogo.rodando) {
    jogo.quadro(p, teclado);
    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangle(int(jogo.x), 30, 30, 30, YELLOW);
    DrawText(TextFormat("pulos %d", jogo.pulos), 200, 10, 20, WHITE);
    EndDrawing();
  }
}
```

Com a seta direita segurada do quadro 1 ao 30 e três toques no espaço, a janela termina assim:

```text saída

                                        ::. -.::..  .--
                                        +-:.-.--:-: ..:
                              %%%%%%
                              %%%%%%
                              %%%%%%
```

O `jogo.h` é o mesmo arquivo nos dois programas. Trocar raylib por SDL mexeria só na classe `PlataformaRaylib`.

O desenho ainda chama a raylib direto no `main`, para caber aqui. Em uma engine ele ganha a sua própria camada.

> [!nao] Perdeu o foco
>
> Quando a pessoa troca de janela com uma tecla apertada, o evento de soltar pode nunca chegar, e o herói sai andando sozinho. Ao receber "a janela perdeu o foco", a engine deve soltar todas as teclas por conta própria. Muitos jogos aproveitam e pausam.

> [!atencao] Abstrair tudo antes da hora
>
> Uma interface com quarenta funções para "um dia" trocar de biblioteca dá trabalho agora e quase nunca acerta o que a segunda vai precisar. Comece com as cinco funções que o jogo usa. A segunda plataforma de verdade mostrará o que falta.
