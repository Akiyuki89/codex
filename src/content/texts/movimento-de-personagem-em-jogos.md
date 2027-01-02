> [!definicao]
>
> O **movimento do personagem** é a regra que leva da intenção ("quer ir para a direita") até a velocidade de cada quadro. Quase todo o caráter de um herói, leve, pesado, escorregadio, cabe em quatro ou cinco números dessa regra.

> [!analogia] Os patins e o tênis
>
> Com **tênis** no chão da quadra, você arranca e para quase no mesmo passo. De **patins**, demora a pegar velocidade e demora mais ainda para parar. As pernas são as mesmas. Mudou quanto o chão responde. Ninguém diria que um é certo e o outro errado: depende do esporte.

```animacao
patins-e-tenis-cpp
```

## Três acelerações

Um número só para tudo deixa o herói mole. Separe:

- **acelerar**: apertou e está parado ou andando para aquele lado;
- **frear**: soltou o botão;
- **virar**: apertou para o lado **contrário** ao movimento. Costuma ser a maior das três.

Decida em **tempo**, e não em metros por segundo ao quadrado. "Chega ao máximo em 0,1 segundo" qualquer pessoa da equipe entende. A aceleração sai da divisão.

```cpp movimento.h
#pragma once
#include <algorithm>
#include <cmath>

struct Jeito {                                   // o caráter do personagem
  float maxima;                                  // metros por segundo
  float tempoAcelerar, tempoFrear, tempoVirar;   // segundos
  float noAr = 0.6f;                             // quanto do controle sobra no ar
};

// Anda de "atual" até "alvo" sem passar dele.
inline float aproximar(float atual, float alvo, float passo) {
  return atual < alvo ? std::min(atual + passo, alvo) : std::max(atual - passo, alvo);
}

inline float novaVelocidade(float v, float querer, bool noChao, const Jeito& j, float dt) {
  const float alvo = querer * j.maxima;
  float tempo = j.tempoAcelerar;
  if (querer == 0) tempo = j.tempoFrear;
  else if (v * querer < 0) tempo = j.tempoVirar; // sinais contrários: está virando
  float passo = j.maxima / tempo * dt;
  if (!noChao) passo *= j.noAr;
  return aproximar(v, alvo, passo);
}
```

O programa compara três jeitos com a mesma sequência de dedos: meio segundo para a direita, vira para a esquerda, solta.

```cpp comparar.cpp
#include <print>
#include <string>
#include "movimento.h"

int main() {
  struct Heroi { const char* nome; Jeito j; };
  const Heroi todos[] = {{"preciso", {7, 0.08f, 0.06f, 0.05f}},
                         {"pesado", {5, 0.40f, 0.25f, 0.35f}},
                         {"no gelo", {7, 0.60f, 1.50f, 0.80f}}};
  for (const auto& [nome, j] : todos) {
    float v = 0, x = 0;
    std::string linha;
    for (int q = 0; q < 84; ++q) {
      float querer = q < 30 ? 1.0f : q < 54 ? -1.0f : 0.0f;
      v = novaVelocidade(v, querer, true, j, 1.0f / 60);
      x += v / 60;
      if (q % 2 == 0) linha += v > 0.1f ? "0123456789"[int(std::abs(v))] : v < -0.1f ? "0abcdefghi"[int(std::abs(v))] : '.';
    }
    std::println("{:<8} {}  parou em x={:.2f}{}", nome, linha, x, std::abs(v) > 0.1f ? " (ainda escorrega)" : "");
  }
  std::println("{:<8} {}", "dedo", std::string(15, '>') + std::string(12, '<') + std::string(15, ' '));
}
```

```bash
g++ -std=c++23 -Wall -Wextra comparar.cpp -o comparar && ./comparar
```

```text saída
preciso  1477777777777774.beggggggggea.............  parou em x=1.01
pesado   0011122333445554433221100.00..............  parou em x=2.35
no gelo  00011222334445555544433332222111111100000.  parou em x=3.68
dedo     >>>>>>>>>>>>>>><<<<<<<<<<<<               
```

Cada caractere são dois quadros. Números são a velocidade para a direita; letras, para a esquerda (`a` é 1, `b` é 2). O preciso copia o dedo quase na hora. O pesado gastou quase toda a volta só para parar. O do gelo nem chegou a virar: quando parou de ir para a direita, já era hora de soltar.

## No ar

Zero de controle no ar é realista e frustrante: errou o pulo, resta assistir. Controle total tira o peso do pulo. Entre metade e 80% costuma funcionar, e o **freio** no ar deve ser bem pequeno, para o pulo em corrida não morrer quando a pessoa solta a seta.

## A diagonal

Em jogo visto de cima, apertar cima e direita dá o vetor (1, 1), de tamanho 1,41. O herói anda 41% mais rápido na diagonal, e quem joga descobre isso em minutos. Limite o **tamanho** do vetor a 1, sem aumentar os menores, para a alavanca continuar permitindo andar devagar. A conta está em [Normalizar e medir distância](/conceitos/normalizar-e-medir-distancia).

## Para a frente de quem?

Em 3D, empurrar a alavanca para cima quer dizer "para longe da câmera", e não "para o norte". Pegue a frente da câmera, **deite** esse vetor no chão (zere a altura e normalize) e combine:

```cpp camera.cpp
#include <cmath>
#include <print>

struct Plano { float x, z; };

Plano direcao(float giroDaCamera, float lado, float frente) {
  Plano f{std::sin(giroDaCamera), std::cos(giroDaCamera)};   // frente da câmera, já deitada no chão
  Plano d{f.z, -f.x};                                        // a direita dela
  Plano r{d.x * lado + f.x * frente, d.z * lado + f.z * frente};
  float t = std::hypot(r.x, r.z);
  return t > 1 ? Plano{r.x / t, r.z / t} : r;
}

int main() {
  const float grau = 3.14159265f / 180;
  for (float giro : {0.0f, 30.0f, 45.0f}) {
    Plano a = direcao(giro * grau, 0, 1), b = direcao(giro * grau, 1, 1);
    std::println("câmera a {:>2}°: frente = ({:.2f}, {:.2f})   diagonal = ({:.2f}, {:.2f}), tamanho {:.2f}", giro, a.x, a.z, b.x, b.z, std::hypot(b.x, b.z));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra camera.cpp -o camera && ./camera
```

```text saída
câmera a  0°: frente = (0.00, 1.00)   diagonal = (0.71, 0.71), tamanho 1.00
câmera a 30°: frente = (0.50, 0.87)   diagonal = (0.97, 0.26), tamanho 1.00
câmera a 45°: frente = (0.71, 0.71)   diagonal = (1.00, 0.00), tamanho 1.00
```

Os sinais de "direita" mudam conforme a engine, porque cada uma escolhe os eixos do seu jeito. Se o herói anda para o lado trocado, inverta `d`.

Vire o **modelo** do herói na direção do movimento, aos poucos, com uma [interpolação que não depende do fps](/conceitos/lerp-que-nao-depende-dos-quadros-por-segundo). Girar em um quadro só parece um boneco de papelão.

## Números de partida

| Sensação | Acelerar | Frear | Virar |
| --- | --- | --- | --- |
| Plataforma de precisão | 0,05 a 0,1 s | 0,05 s | 0,05 s |
| Aventura em terceira pessoa | 0,15 a 0,25 s | 0,15 s | 0,2 s |
| Criatura enorme | 0,5 s ou mais | 0,4 s | 0,6 s |

São pontos de partida para ajustar jogando. Deixe-os em um [arquivo](/conceitos/balanceamento-guiado-por-dados) que se recarrega com o jogo aberto.

> [!atencao] Animação mandando no controle
>
> Se o herói só começa a andar depois que a animação de arrancada termina, todo comando chega atrasado. Mova o corpo **já** e deixe a animação correr atrás. Há jogos que fazem o contrário de propósito, com [root motion](/conceitos/root-motion-em-jogos), e pagam com menos resposta.
