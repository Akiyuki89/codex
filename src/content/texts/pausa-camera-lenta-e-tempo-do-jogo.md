> [!definicao]
>
> O **tempo do jogo** é um relógio que só o jogo usa. Ele recebe o tempo de verdade e decide quanto repassar ao mundo: tudo, metade ou nada. Pausa e câmera lenta são duas regulagens desse relógio.

> [!analogia] O videocassete da avó
>
> A avó assiste à novela gravada. Aperta **pausa** e vai ao fogão: o feijão continua cozinhando, a novela não. Aperta **lento** para ver de novo o tapa. O relógio da cozinha nem percebeu. São dois tempos na mesma casa, e o controle remoto só mexe em um.

```animacao
videocassete-da-avo-cpp
```

## O jeito que não funciona

A primeira ideia é um `if (pausado) continue;` no começo do laço. Aí o menu de pausa também congela, a janela para de responder e a música falha. A segunda ideia é espalhar `if (!pausado)` por vinte lugares, e esquecer um: o jogo está parado, mas o veneno continua tirando vida.

O laço precisa seguir vivo. Quem para é o **tempo que chega ao mundo**.

## O relógio

```cpp relogio.h
#pragma once

class Relogio {
  double escala_ = 1;
  bool pausado_ = false;
  bool umPasso_ = false;
  double agora_ = 0;                           // segundos de jogo desde o começo
public:
  void escala(double e) { escala_ = e; }
  void pausar(bool p) { pausado_ = p; }
  void avancarUmPasso() { umPasso_ = true; }   // para depurar, com o jogo pausado
  bool pausado() const { return pausado_; }
  double agora() const { return agora_; }

  // Recebe o tempo real do quadro e devolve o tempo do jogo.
  double avancar(double real, double degrau) {
    double dt = pausado_ ? 0 : real * escala_;
    if (pausado_ && umPasso_) dt = degrau;
    umPasso_ = false;
    agora_ += dt;
    return dt;
  }
};
```

No laço, o mundo recebe o que o relógio devolve. O menu recebe o tempo real:

```cpp tempo.cpp
#include <print>
#include "relogio.h"

int main() {
  constexpr double quadro = 0.25, degrau = 0.125;   // números redondos, para conferir
  Relogio relogio;
  double cofrinho = 0, menu = 0;
  float x = 0;

  for (int q = 1; q <= 10; ++q) {
    if (q == 3) relogio.escala(0.5);                // tomou um susto: câmera lenta
    if (q == 5) { relogio.escala(1); relogio.pausar(true); }
    if (q == 7) relogio.avancarUmPasso();           // tecla de depuração
    if (q == 9) relogio.pausar(false);

    cofrinho += relogio.avancar(quadro, degrau);
    int passos = 0;
    while (cofrinho >= degrau) { x += 40 * degrau; cofrinho -= degrau; ++passos; }
    menu += quadro;                                 // o menu usa o tempo real

    std::println("quadro {:>2}: passos {}, x = {:>2}, jogo {:.3f} s, menu {:.2f} s", q, passos, x,
                 relogio.agora(), menu);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra tempo.cpp -o tempo && ./tempo
```

```text saída
quadro  1: passos 2, x = 10, jogo 0.250 s, menu 0.25 s
quadro  2: passos 2, x = 20, jogo 0.500 s, menu 0.50 s
quadro  3: passos 1, x = 25, jogo 0.625 s, menu 0.75 s
quadro  4: passos 1, x = 30, jogo 0.750 s, menu 1.00 s
quadro  5: passos 0, x = 30, jogo 0.750 s, menu 1.25 s
quadro  6: passos 0, x = 30, jogo 0.750 s, menu 1.50 s
quadro  7: passos 1, x = 35, jogo 0.875 s, menu 1.75 s
quadro  8: passos 0, x = 35, jogo 0.875 s, menu 2.00 s
quadro  9: passos 2, x = 45, jogo 1.125 s, menu 2.25 s
quadro 10: passos 2, x = 55, jogo 1.375 s, menu 2.50 s
```

Siga a coluna dos passos. Dois por quadro no ritmo normal, um na câmera lenta, zero na pausa. No quadro 7, um passo isolado. E a coluna do menu andou sempre igual.

## Não mexa no tamanho do degrau

Na câmera lenta, o degrau continuou sendo 0,125. O que mudou foi **quantos** aconteceram. Se você multiplicasse o degrau por 0,5, a física faria contas diferentes, e o pulo em câmera lenta alcançaria outra altura. É o defeito que o [passo fixo](/conceitos/passo-de-tempo-fixo-e-variavel) veio resolver.

Em câmera muito lenta, uns poucos passos por segundo, o movimento fica aos trancos. A [interpolação](/conceitos/interpolar-entre-dois-passos) entre dois passos resolve, sem nenhuma mudança: o cofrinho enche devagar e o alfa passeia entre 0 e 1.

## Quem usa qual tempo

| Coisa | Tempo |
| --- | --- |
| Herói, inimigos, física, recarga de arma | Do jogo |
| Menu, cursor piscando, aviso que some | Real |
| Partículas da fase | Do jogo |
| Brilho do botão no menu de pausa | Real |
| Música | Costuma seguir, mais baixa ou abafada |
| Tempo de partida mostrado no fim | Do jogo |

Cada sistema recebe **um** dos dois por parâmetro. Nenhum deles pergunta as horas ao computador por conta própria. Um `steady_clock::now()` escondido dentro do veneno é o que faz a vida cair durante a pausa.

## Vários relógios

Às vezes só uma parte muda. O herói pega o relógio mágico, e os aspiradores ficam lentos enquanto ele corre no ritmo normal. Como o relógio é um objeto, dê um a cada grupo:

```cpp
Relogio doMundo, dosInimigos;
dosInimigos.escala(0.3);

heroi.atualizar(doMundo.avancar(quadro, degrau));
for (auto& a : aspiradores) a.atualizar(dosInimigos.avancar(quadro, degrau));
```

Há um defeito nesse trecho: `avancar` está dentro do `for`, então o relógio dos inimigos andaria uma vez **por aspirador**. Chame uma vez por quadro, guarde em `const double dt` e use o valor no laço inteiro.

> [!nao] A paradinha do golpe
>
> Muitos jogos de luta congelam tudo por uns centésimos de segundo quando um soco acerta. É esse mesmo relógio, com escala 0 por um instante medido em tempo **real**. Ela tem nome, *hit stop*, e aparece em [Tremor de câmera, hit stop e partículas](/conceitos/tremor-de-camera-hit-stop-e-particulas).

> [!atencao] Quem despausa quem
>
> Se o contador que termina a câmera lenta usa o tempo do jogo com escala 0, ele nunca anda, e o jogo fica parado para sempre. Todo contador que **mexe no relógio** deve usar o tempo real.
