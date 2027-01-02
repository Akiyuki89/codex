> [!definicao]
>
> Na **animação procedural**, ninguém gravou o movimento. Uma **regra** o calcula a cada quadro, olhando o que está acontecendo: a antena balança porque o robô freou, a pata procura o degrau que está ali.

> [!analogia] A antena do fusca
>
> O fusca arranca, e a **antena** fica para trás. Ele freia, e ela vai para a frente, passa do ponto, volta, balança duas vezes e para. Ninguém ensinou a antena. Ela quer ficar reta, e a ponta demora a obedecer. Um carro com antena dura de ferro parece um tijolo. Com a antena mole, parece que pesa.

```animacao
antena-do-fusca-cpp
```

## A mola

A ponta quer chegar a um alvo. Duas forças agem nela:

- a **mola** puxa para o alvo, mais forte quanto mais longe;
- o **amortecimento** segura, mais forte quanto mais depressa ela vai.

Para quem ajusta, é melhor falar em outros dois números: a **frequência**, quantas balançadas por segundo, e o **amortecimento**, de 0 a 1. Com 0, balança para sempre. Com 1, chega sem passar do ponto.

```cpp mola.h
#pragma once
#include <numbers>

struct Mola {
  float frequencia = 2, amortece = 0.3f;              // balançadas por segundo, e quanto elas morrem
  float x = 0, v = 0;

  float passo(float alvo, float dt) {
    const float w = 2 * std::numbers::pi_v<float> * frequencia;
    v += (w * w * (alvo - x) - 2 * amortece * w * v) * dt;       // primeiro a velocidade,
    x += v * dt;                                                 // depois a posição
    return x;
  }
};
```

A ordem das duas linhas importa: ela mantém a mola estável, como explica [Integração em jogos](/conceitos/integracao-euler-e-verlet).

```cpp antena.cpp
#include <algorithm>
#include <print>
#include <string>
#include "mola.h"

int main() {
  Mola solta{2, 0.2f}, firme{2, 1};
  std::println("       {:<32}{}", "amortece 0,2", "amortece 1");
  for (int q = 0; q <= 90; ++q) {
    const float alvo = q < 1 ? 0 : 10;                           // o carro anda 10 de uma vez
    solta.passo(alvo, 1 / 60.0f);
    firme.passo(alvo, 1 / 60.0f);
    if (q % 5) continue;
    auto linha = [](float x) { std::string s(24, ' '); s[13] = '|'; s[std::clamp(int(x * 1.3f + 0.5f), 0, 23)] = 'o'; return s; };
    std::println("{:.2f} s {}        {}", q / 60.0f, linha(solta.x), linha(firme.x));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra antena.cpp -o antena && ./antena
```

```text saída
       amortece 0,2                    amortece 1
0.00 s o            |                  o            |          
0.08 s        o     |                       o       |          
0.17 s              |   o                       o   |          
0.25 s              |      o                      o |          
0.33 s              |  o                           o|          
0.42 s            o |                              o|          
0.50 s          o   |                               o          
0.58 s            o |                               o          
0.67 s              |o                              o          
0.75 s              | o                             o          
0.83 s              |o                              o          
0.92 s             o|                               o          
1.00 s             o|                               o          
1.08 s              o                               o          
1.17 s              o                               o          
1.25 s              o                               o          
1.33 s              o                               o          
1.42 s              o                               o          
1.50 s              o                               o          
```

A barra é o alvo. À esquerda, a ponta passa, volta e se acomoda. À direita, chega e fica. Quatro linhas de conta servem para antena, rabo, orelha, capa, lanterna pendurada, câmera e até o botão do menu que dá um pulinho.

## Pernas que escolhem onde pisar

Um aspirador com pernas de aranha, em um chão irregular. Nenhum clipe gravado serve. A regra:

1. Cada pata tem um **ponto de descanso**, preso ao corpo.
2. O pé fica **parado no chão** enquanto o corpo anda.
3. Quando o pé está longe demais do descanso, ele dá um passo até lá, em arco.
4. Patas vizinhas não levantam juntas.

```cpp patas.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <string>
#include <vector>

struct Pata { float descanso, pe, de = 0, t = 1; };               // t = 1: apoiada

int main() {
  std::vector<Pata> patas{{-9, -9}, {-3, -3}, {3, 3}, {9, 9}};
  float corpo = 14;
  for (Pata& p : patas) p.pe += corpo;
  for (int q = 0; q <= 56; ++q) {
    corpo += 0.5f;
    for (std::size_t i = 0; i < patas.size(); ++i) {
      Pata& p = patas[i];
      const float alvo = corpo + p.descanso + 2;                  // pisa um pouco à frente
      const bool vizinhaNoAr = (i > 0 && patas[i - 1].t < 1) || (i + 1 < patas.size() && patas[i + 1].t < 1);
      if (p.t >= 1 && alvo - p.pe > 5 && !vizinhaNoAr) p.de = p.pe, p.t = 0;        // longe demais: levanta
      if (p.t < 1) p.t = std::min(1.0f, p.t + 0.25f), p.pe = std::lerp(p.de, alvo, p.t);
    }
    if (q % 4) continue;
    std::string tela(60, ' ');
    tela[int(corpo)] = '#';
    for (Pata& p : patas) tela[std::clamp(int(p.pe), 0, 59)] = p.t < 1 ? '^' : 'v';
    std::println("{}", tela.substr(0, tela.find_last_not_of(' ') + 1));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra patas.cpp -o patas && ./patas
```

```text saída
     v     v  #  v     v
     v     v    #v     v
         ^ v      #  ^ v
            v    ^  #   v      v
            v       v # v      v
             ^      v   #^     v
                   v ^    #    v  ^
                   v       v#  v      v
                   v       v  #v      v
                       ^   v    #  ^  v
                          v    ^  #   v      v
                          v       v # v      v
                           ^      v   #^     v
                                 v ^    #    v  ^
                                 v       v#  v      v
```

O `#` é o corpo, `v` é pata apoiada e `^` é pata no ar. Siga uma coluna de `v`: o pé fica no lugar por várias linhas enquanto o corpo passa, e depois salta. Com o pé definido, a [IK](/conceitos/cinematica-inversa-ik-em-jogos) dobra a perna, e um [raycast](/conceitos/raycast-e-consultas-em-jogos) diz a altura do chão.

## Onde ela brilha

| Uso | Regra |
| --- | --- |
| Cabelo, capa, corrente | Pontos ligados, como na [simulação de tecido](/conceitos/tecido-fluidos-e-particulas) |
| Inclinar o corpo na curva | Ângulo proporcional à virada, com uma mola |
| Espremer ao pousar | Escala que volta com uma mola |
| Respirar parado | Um seno lento no peito |
| Cabeça segue o alvo | Ângulo até ele, com limite e mola |

O espremer e o inclinar são os que mais melhoram a [resposta ao jogador](/conceitos/resposta-ao-jogador-game-feel), e cabem em uma tarde.

> [!nao] Gravada e calculada, juntas
>
> O andar vem do animador, com personalidade. Por cima, o código inclina o tronco, acerta os pés e faz a mochila balançar. Cada uma faz o que sabe.

> [!atencao] Mola com passo grande
>
> Com frequência alta e o jogo a 15 quadros por segundo, a conta **explode**: a antena vai parar fora da tela. Use [passo fixo](/conceitos/passo-de-tempo-fixo-e-variavel), ou divida o quadro em passos menores.
