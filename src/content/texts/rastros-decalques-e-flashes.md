> [!definicao]
>
> São três efeitos pequenos. **Rastro** é a fita que mostra por onde algo passou, como o brilho de uma espada. **Decalque** é a marca que fica na superfície. **Flash** é o clarão curtíssimo no instante do acerto.

> [!analogia] O dedo molhado na lousa
>
> Molhe o dedo e risque a lousa. Fica uma **faixa escura**, que seca a partir do começo: a ponta ainda brilha, e o início já sumiu. Isso é o rastro. Agora pressione um **carimbo**: a marca fica ali, horas depois. É o decalque. E quando alguém tira uma foto, um **clarão**, e pronto: todos sabem o instante exato.

```animacao
dedo-molhado-na-lousa-cpp
```

## Rastro: uma fila de posições

Guarde as últimas vinte posições. A cada quadro, entra a nova e sai a mais velha. Ao desenhar, ligue cada uma à seguinte com uma linha. Perto da ponta, grossa e clara. No fim, fina e apagada.

Um cuidado: adicione um ponto por **distância**, e não por quadro. Parado, o rastro não deve engolir a si mesmo.

## Decalque: um carimbo com limite

Cada marca é uma imagem colada na parede ou no chão. Como as marcas ficam, a quantidade cresce para sempre, a não ser que haja um limite. Uma [fila circular](/conceitos/fila-circular-feita-a-mao-em-cpp) resolve: a marca 101 ocupa o lugar da primeira.

```cpp efeitos.h
#pragma once
#include <raylib.h>
#include <raymath.h>
#include <array>
#include <deque>

class Rastro {
 public:
  void passar(Vector2 p) {
    if (!pontos_.empty() && Vector2Distance(pontos_.back(), p) < 4) return;   // andou pouco: não anota
    pontos_.push_back(p);
    if (pontos_.size() > 20) pontos_.pop_front();
  }
  void secar() { if (!pontos_.empty()) pontos_.pop_front(); }                 // parou: some aos poucos
  void desenhar(float largura, Color cor) const {
    for (std::size_t i = 1; i < pontos_.size(); ++i) {
      float t = float(i) / pontos_.size();                                    // 0 no fim, 1 na ponta
      DrawLineEx(pontos_[i - 1], pontos_[i], largura * t, Fade(cor, t));
    }
  }

 private:
  std::deque<Vector2> pontos_;
};

template <std::size_t N>
class Decalques {
 public:
  void marcar(Vector2 onde, float giro) { m_[proximo_++ % N] = {onde, giro, true}; }   // o mais antigo sai
  void desenhar() const {
    for (const M& m : m_)
      if (m.usado) DrawRectanglePro({m.pos.x, m.pos.y, 12, 4}, {6, 2}, m.giro, GRAY);
  }
  std::size_t quantos() const { return std::min(proximo_, N); }

 private:
  struct M { Vector2 pos; float giro; bool usado = false; };
  std::array<M, N> m_{};
  std::size_t proximo_ = 0;
};

struct Flash {
  float resta = 0;
  void acender() { resta = 0.08f; }                                           // uns cinco quadros
  void passo(float dt) { resta = resta > dt ? resta - dt : 0; }
  Color cor(Color normal) const { return resta > 0 ? WHITE : normal; }
};
```

Um aspirador faz uma curva larga deixando rastro e pegadas. No fim, leva um golpe:

```cpp main.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include "efeitos.h"

int main() {
  InitWindow(360, 150, "Rastro");
  SetTargetFPS(60);
  Rastro rastro;
  Decalques<8> pegadas;
  Flash flash;
  for (int q = 1; !WindowShouldClose(); ++q) {
    const float dt = GetFrameTime(), a = q * 0.035f;
    const Vector2 p{180 - std::cos(a) * 140, 75 + std::sin(a * 2) * 45};
    rastro.passar(p);
    if (q % 9 == 0) pegadas.marcar(p + Vector2{0, 14}, std::cos(a * 2) * 30);
    if (q == 99) flash.acender();
    flash.passo(dt);

    BeginDrawing();
    ClearBackground(BLACK);
    pegadas.desenhar();
    rastro.desenhar(12, LIGHTGRAY);
    DrawCircleV(p, 11, flash.cor(DARKGRAY));
    EndDrawing();
  }
  std::println("{} pegadas na tela, de {} feitas", pegadas.quantos(), 100 / 9);
  CloseWindow();
}
```

O resultado:

```text saída
8 pegadas na tela, de 11 feitas

                                                                          ...
                                                                 .:     :.. .-.
                                                                          .  .=:
                                                       .:                    :-=.
                                                       .                      :+=
                                                                              .++
                                                                              :**
                                            :.                               .*#*
                                                                           +@@@@:
                                                                           %@@@@-
                                 :-.                                        +##-
```

A fita engrossa em direção ao aspirador, as pegadas marcam o caminho já feito (as três primeiras cederam o lugar), e o corpo está branco por causa do golpe, no quadro anterior.

## O flash de acerto

Pintar o inimigo de branco por três a seis quadros é um dos retornos mais baratos que existem. A pessoa sabe que acertou sem olhar a barra de vida. Em 3D, o shader recebe um número de 0 a 1 e mistura a cor do objeto com branco.

| Flash | Duração | Onde |
| --- | --- | --- |
| Acerto | 0,05 a 0,1 s | No inimigo |
| Tiro | 1 ou 2 quadros | Na ponta da arma, com uma luz |
| Dano em você | 0,2 s | Borda da tela em vermelho |

Junto do flash costumam vir a [pausa curta e o tremor](/conceitos/tremor-de-camera-hit-stop-e-particulas).

## Em 3D

O **rastro** vira uma tira de triângulos sempre virada para a câmera. Na espada, guardam-se dois pontos por quadro, a base e a ponta da lâmina, e liga-se tudo em uma faixa.

O **decalque** precisa se moldar à parede, que pode ter curvas. Há dois jeitos comuns: recortar os triângulos da superfície que ficam dentro de uma caixa, ou **projetar** a imagem usando a profundidade da tela, como um projetor de slides. As engines trazem isso pronto.

> [!nao] Sumir com educação
>
> Uma marca que desaparece de repente chama a atenção. Diminua a opacidade nos últimos segundos, ou remova as que estão fora da câmera.

> [!atencao] Flash e epilepsia
>
> Clarões fortes que se repetem podem causar crises em pessoas com **epilepsia fotossensível**. A recomendação de acessibilidade da web é não passar de **três** por segundo, e áreas grandes são as mais arriscadas. Limite a frequência, evite vermelho piscando e ofereça a opção de reduzir. Veja [Acessibilidade em jogos](/conceitos/acessibilidade-em-jogos).
