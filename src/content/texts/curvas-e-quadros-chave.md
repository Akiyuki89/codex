> [!definicao]
>
> Um **quadro-chave** (em inglês, *keyframe*) é uma marca: "no tempo 0,5, o cotovelo está em 80 graus". A animação é uma **lista curta de marcas** para cada osso. O que fica entre elas é preenchido por uma **curva**, na hora, para o instante exato que o jogo pedir.

> [!analogia] As marcas no chão do palco
>
> O diretor cola **fitas no chão**: no começo da música, aqui; no refrão, ali; no fim, no centro. Ele não descreve cada passo. A bailarina sabe onde estar em **três** momentos e preenche o caminho. Se ela for em linha reta, com passo igual, parece um robô. Se acelera ao sair e desacelera ao chegar, parece dança. As fitas são as mesmas.

```animacao
marcas-no-palco-cpp
```

## Três jeitos de preencher

| Jeito | Entre as marcas | Uso |
| --- | --- | --- |
| **Degrau** | Fica parado e salta | Trocar de olho aberto para fechado, ligar e desligar |
| **Reta** | Anda por igual | Engrenagem, elevador |
| **Curva** | Passa pelas marcas sem bico | Corpo, quase tudo |

Na reta há um defeito visível: ao passar por uma marca, a velocidade muda **de repente**. O braço sobe a 100 graus por segundo e, no instante seguinte, desce a 60. A curva cuida também da **velocidade** em cada marca, chamada de **tangente**.

Uma regra que funciona bem sem ajuste: a velocidade na marca é a inclinação entre a marca **anterior** e a **seguinte**. Nas pontas, zero. Essa família de curvas aparece em [Curvas de Bézier e splines](/conceitos/curvas-de-bezier-e-splines).

```cpp curva.h
#pragma once
#include <algorithm>
#include <vector>

struct Chave { float tempo, valor; };
enum class Modo { Degrau, Reta, Curva };

class Curva {
 public:
  explicit Curva(std::vector<Chave> c) : c_(std::move(c)) {}            // já em ordem de tempo

  float em(float t, Modo modo) const {
    if (t <= c_.front().tempo) return c_.front().valor;                 // antes da primeira: fica nela
    if (t >= c_.back().tempo) return c_.back().valor;
    auto depois = std::ranges::upper_bound(c_, t, {}, &Chave::tempo);   // a primeira marca além de t
    std::size_t i = depois - c_.begin() - 1;
    const Chave &a = c_[i], &b = c_[i + 1];
    const float d = b.tempo - a.tempo, k = (t - a.tempo) / d;           // k vai de 0 a 1 entre as duas
    if (modo == Modo::Degrau) return a.valor;
    if (modo == Modo::Reta) return a.valor + (b.valor - a.valor) * k;
    const float k2 = k * k, k3 = k2 * k;                                // curva de Hermite
    return a.valor * (2 * k3 - 3 * k2 + 1) + b.valor * (3 * k2 - 2 * k3) +
           velocidade(i) * d * (k3 - 2 * k2 + k) + velocidade(i + 1) * d * (k3 - k2);
  }

 private:
  float velocidade(std::size_t i) const {
    if (i == 0 || i + 1 == c_.size()) return 0;                         // nas pontas, parado
    return (c_[i + 1].valor - c_[i - 1].valor) / (c_[i + 1].tempo - c_[i - 1].tempo);
  }
  std::vector<Chave> c_;
};
```

O `upper_bound` é a [busca em lista ordenada](/conceitos/ordenar-e-buscar-com-algoritmos-em-cpp). Com 200 marcas, oito comparações acham o lugar.

## Ver as três

Um aceno: o braço sobe de 0 a 100 graus, para em 60 e volta. São quatro marcas.

```cpp main.cpp
#include <print>
#include <string>
#include "curva.h"

int main() {
  const Curva braco({{0, 0}, {0.4f, 100}, {0.8f, 60}, {1.2f, 0}});
  for (auto [nome, modo] : {std::pair{"degrau", Modo::Degrau}, {"reta", Modo::Reta}, {"curva", Modo::Curva}}) {
    std::vector<std::string> tela(8, std::string(61, ' '));
    for (int c = 0; c <= 60; ++c) {
      int linha = 7 - int(braco.em(c * 0.02f, modo) / 105 * 7 + 0.5f);
      tela[std::clamp(linha, 0, 7)][c] = '*';
    }
    std::println("{}", nome);
    for (auto& l : tela) std::println("  |{}", l.substr(0, l.find_last_not_of(' ') + 1));
  }
  std::println("aos 0,2 s: reta {:.0f}, curva {:.0f}", braco.em(0.2f, Modo::Reta), braco.em(0.2f, Modo::Curva));
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
degrau
  |                     ********************
  |
  |
  |                                         ********************
  |
  |
  |
  |*********************
reta
  |                    **
  |                 ***  *******
  |              ***            ********
  |           ***                       ******
  |        ***                                *****
  |     ***                                        *****
  |  ***                                                *****
  |**                                                        ***
curva
  |                   ********
  |                ***        ******
  |              **                 *****
  |           ***                        *****
  |         **                                ****
  |       **                                      ****
  |    ***                                            ****
  |****                                                   ******
aos 0,2 s: reta 50, curva 46
```

O tempo corre para a direita, e o ângulo sobe. As marcas são as mesmas quatro nos três desenhos. Na curva, o movimento sai devagar, passa pela marca de 100 sem bico e chega devagar.

## Um clipe

Uma animação inteira, o **clipe**, é um conjunto dessas curvas: uma por osso e por tipo de movimento. Em 3D, o giro é guardado em [quaternions](/conceitos/quaternions-em-jogos), e a conta entre duas marcas troca a média comum pelo [slerp](/conceitos/interpolacao-lerp-slerp-e-easing).

Para uma animação que se repete, a última marca precisa ser **igual** à primeira, inclusive na velocidade. Senão aparece um soluço a cada volta.

## Menos marcas

Gravações feitas com atores chegam com uma marca por quadro, em todos os ossos. Boa parte não faz falta. O método comum: tire uma marca, veja quanto a curva erra sem ela e, se o erro for menor que o limite, deixe fora.

| Parte do corpo | Limite de erro |
| --- | --- |
| Dedos | Pode ser maior |
| Quadril | Pequeno: o erro aparece multiplicado no pé |
| Câmera | Muito pequeno |

O erro que importa é o da **ponta** do braço ou da perna, e não o do ângulo.

## As mesmas curvas fora do corpo

Uma curva serve para qualquer número que muda com o tempo: o tamanho de um botão que pula, o brilho de uma explosão, a [câmera de uma cutscene](/conceitos/cutscenes-e-linha-do-tempo). Por isso as engines têm um editor de curvas, e o artista ajusta sem chamar quem programa.

> [!nao] O balanço antes do pulo
>
> Os animadores chamam de **antecipação** o pequeno movimento contrário antes do principal: o braço recua antes do soco. Uma marca a mais resolve, e faz mais pela sensação de peso que qualquer curva.

> [!atencao] A curva que passa do ponto
>
> Com marcas muito próximas e valores distantes, a curva pode ir **além** da marca: a mão atravessa a mesa. Aproxime as tangentes de zero naquele ponto ou use reta naquele trecho.
