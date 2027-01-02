> [!definicao]
>
> **Coyote time** é um perdão: por alguns quadros depois de sair da plataforma, o jogo ainda deixa pular. **Buffer de pulo** é outro: se você aperta um pouco antes de tocar o chão, o jogo **lembra** e pula assim que puder. O primeiro nome vem do coiote do desenho animado, que corre no ar até perceber que não há chão.

> [!analogia] O motorista gentil
>
> Há motoristas de ônibus que arrancam no segundo exato. E há o **gentil**. Você chegou ao ponto um instante **depois** de a porta fechar, e ele abre de novo. Ou você fez sinal **antes** de o ônibus encostar, lá de longe, e ele já anotou: vai parar. A tabela de horários é a mesma. A diferença são dois segundos de boa vontade, e por eles ninguém o chama de atrasado.

```animacao
motorista-gentil-cpp
```

## O problema é o dedo

O jogo mede em quadros de 16 milésimos. A pessoa mira na beirada da plataforma com os olhos e com um polegar. Quando ela aperta dois quadros tarde, a tela ainda mostrava o pé na borda, e ela tem certeza de que apertou a tempo. Um jogo "exato" parece quebrado.

## Dois relógios

Cada perdão é um contador que diminui a cada passo:

```cpp pulo.h
#pragma once
#include <algorithm>

struct Regras { float coyote = 0.10f, buffer = 0.12f; };

struct Heroi {
  float y = 0, vy = 0;                           // metros, y para cima
  bool noChao = true;
  float desdeOChao = 0;                          // há quanto tempo saiu do chão
  float desdeOAperto = 9;                        // há quanto tempo apertou pular
  bool subindoDoPulo = false;
};

inline bool passo(Heroi& h, bool apertou, bool segurando, float chaoAqui, const Regras& r, float dt) {
  h.desdeOAperto = apertou ? 0 : h.desdeOAperto + dt;
  h.desdeOChao = h.noChao ? 0 : h.desdeOChao + dt;

  const bool pula = h.desdeOAperto <= r.buffer && h.desdeOChao <= r.coyote;
  if (pula) {
    h.vy = 8;
    h.noChao = false;
    h.subindoDoPulo = true;
    h.desdeOAperto = h.desdeOChao = 9;           // gasta os dois: um aperto, um pulo
  }
  if (h.subindoDoPulo && !segurando && h.vy > 3) h.vy = 3;             // soltou cedo: pulo baixo
  if (h.vy <= 0) h.subindoDoPulo = false;

  const float gravidade = h.vy < 0 ? 32.0f : 20.0f;                    // desce mais firme do que sobe
  h.vy = std::max(h.vy - gravidade * dt, -18.0f);
  h.y += h.vy * dt;
  h.noChao = h.y <= chaoAqui && h.vy <= 0;
  if (h.noChao) { h.y = chaoAqui; h.vy = 0; }
  return pula;
}
```

Agora a prova. No primeiro teste, a plataforma acaba no quadro 10 e o dedo atrasa. No segundo, o herói cai de uma altura e o dedo adianta.

```cpp teste.cpp
#include <print>
#include "pulo.h"

constexpr float DT = 1.0f / 60, ABISMO = -100;

bool atrasado(int quadros, Regras r) {           // aperta alguns quadros depois da beirada
  Heroi h;
  bool pulou = false;
  for (int q = 0; q < 40; ++q) pulou |= passo(h, q == 10 + quadros, q >= 10 + quadros, q < 10 ? 0 : ABISMO, r, DT);
  return pulou;
}

bool adiantado(int quadros, Regras r) {          // aperta alguns quadros antes de tocar o chão
  int toque = 0;
  for (Heroi h{.y = 2, .noChao = false}; !h.noChao; ++toque) passo(h, false, false, 0, {0, 0}, DT);
  Heroi h{.y = 2, .noChao = false};
  h.desdeOChao = 9;
  bool pulou = false;
  for (int q = 0; q < toque + 20; ++q) pulou |= passo(h, q == toque - quadros, true, 0, r, DT);
  return pulou;
}

float altura(int quadrosSegurando) {
  Heroi h;
  float alto = 0;
  for (int q = 0; q < 60; ++q) { passo(h, q == 0, q < quadrosSegurando, 0, {}, DT); alto = std::max(alto, h.y); }
  return alto;
}

int main() {
  const Regras exato{0, 0}, gentil{};
  auto r = [](bool b) { return b ? "pulou" : "-"; };
  std::println("quadros  atrasado: exato / gentil   adiantado: exato / gentil");
  for (int q : {1, 3, 5, 8}) std::println("{:>7}  {:>15} / {:<8} {:>16} / {}", q, r(atrasado(q, exato)), r(atrasado(q, gentil)), r(adiantado(q, exato)), r(adiantado(q, gentil)));
  std::println("altura: toque rápido {:.2f} m, meio {:.2f} m, segurando {:.2f} m", altura(2), altura(8), altura(60));
}
```

```bash
g++ -std=c++23 -Wall -Wextra teste.cpp -o teste && ./teste
```

```text saída
quadros  atrasado: exato / gentil   adiantado: exato / gentil
      1                - / pulou                   - / pulou
      3                - / pulou                   - / pulou
      5                - / pulou                   - / pulou
      8                - / -                       - / -
altura: toque rápido 0.45 m, meio 1.07 m, segurando 1.53 m
```

A versão exata recusou todos. A gentil aceitou os erros de poucos quadros e continuou recusando o de oito, que já é erro mesmo.

## Pulo que obedece ao tempo do dedo

A última linha mostra três alturas com o mesmo botão. Ao **soltar**, a velocidade de subida é cortada. Quem aperta de leve sobe um degrau; quem segura alcança a prateleira. A pessoa aprende isso sozinha, sem nenhum texto na tela.

A gravidade tem dois valores: 20 subindo e 32 descendo. O herói demora mais a subir do que a cair, e o pulo parece ter peso. Alguns jogos ainda diminuem a gravidade por um instante **no alto**, para dar tempo de mirar.

## Outros perdões

| Situação | Perdão |
| --- | --- |
| A cabeça raspa na quina de um bloco | Empurra o herói alguns pontos para o lado e a subida continua |
| O pé fica a um dedo da plataforma | Sobe-o até ela |
| A forma de dano do herói | Menor que o desenho |
| A forma do item | Maior que o desenho |
| Morreu pela ponta do espinho | Só vale se ele vem caindo |

Ninguém percebe esses ajustes. Percebem quando faltam.

> [!nao] Serve para tudo, não só para o pulo
>
> Golpe apertado antes do fim do golpe anterior, recarga, esquiva: guarde o pedido por uns 0,1 a 0,2 segundo e execute na primeira chance. Jogos de ação em que os combos "fluem" usam buffer em todos os botões.

> [!atencao] O pulo duplo de brinde
>
> Se você não zera `desdeOChao` quando o pulo sai, o coyote continua valendo nos primeiros quadros **no ar**, e dois apertos rápidos viram dois pulos. Zerar os dois relógios na mesma linha em que o pulo acontece evita isso.
