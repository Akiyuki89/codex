> [!definicao]
>
> **Testar código de jogo** é rodar as regras sem janela, sem som e sem esperar o relógio. Para isso o código precisa de um formato: o passo do jogo é uma função que recebe a **entrada**, o **tempo** e a **sorte**, e muda um estado que dá para ler.

> [!analogia] O motor na bancada
>
> O carrinho de controle remoto falha na subida. Testar montado é um sofrimento: pista, pilha, fecha, abre. Seu Tião **tira o motor**, prende na bancada e liga nos fios. Dá a tensão que quiser, mede a força e repete vinte vezes em um minuto. O carrinho inteiro só volta à pista no fim.

```animacao
motor-na-bancada-cpp
```

## O código que não dá para testar

```cpp
void atualizar() {
  if (IsKeyPressed(KEY_SPACE) && noChao) velY = -420;     // pergunta ao teclado
  velY += 900 * GetFrameTime();                           // pergunta ao relógio
  if (rand() % 10 == 0) soltarBateria();                  // pergunta à sorte
  DrawTexture(imagem, x, y, WHITE);                       // precisa de tela
}
```

Quatro coisas vêm **de fora**, e o teste não controla nenhuma. Passe todas como parâmetro e deixe o desenho em outra função.

## O mesmo, testável

```cpp robo.h
#pragma once

struct Entrada { float lado = 0; bool pular = false; };

struct Robo {
  float x = 0, y = 0;                       // y = 0 é o chão; para cima é negativo
  float velY = 0;
  bool noChao = true;
};

inline void atualizar(Robo& r, const Entrada& e, float dt) {
  r.x += e.lado * 180 * dt;
  if (e.pular && r.noChao) { r.velY = -420; r.noChao = false; }
  r.velY += 900 * dt;
  r.y += r.velY * dt;
  if (r.y >= 0) { r.y = 0; r.velY = 0; r.noChao = true; }
}
```

O jogo de verdade preenche a `Entrada` com o teclado. O teste preenche com o que quiser:

```cpp testes.cpp
#include <gtest/gtest.h>
#include <algorithm>
#include "robo.h"

constexpr float dt = 1.0f / 60;

TEST(Pulo, PassaPorCimaDeUmaCaixaDe80) {
  Robo r;
  float maisAlto = 0;
  atualizar(r, {.pular = true}, dt);
  for (int q = 0; q < 120 && !r.noChao; ++q) {           // no máximo 2 segundos
    atualizar(r, {}, dt);
    maisAlto = std::min(maisAlto, r.y);
  }
  EXPECT_LT(maisAlto, -80);
  EXPECT_TRUE(r.noChao) << "não voltou ao chão em 2 segundos";
}

TEST(Pulo, NaoPulaDeNovoNoAr) {
  Robo r;
  atualizar(r, {.pular = true}, dt);
  const float subindo = r.velY;
  atualizar(r, {.pular = true}, dt);                     // continua apertando
  EXPECT_GT(r.velY, subindo) << "ganhou impulso no ar";
}

TEST(Andar, MesmaDistanciaEm30Ou144Quadros) {
  Robo lento, rapido;
  for (int q = 0; q < 30; ++q) atualizar(lento, {.lado = 1}, 1.0f / 30);
  for (int q = 0; q < 144; ++q) atualizar(rapido, {.lado = 1}, 1.0f / 144);
  EXPECT_NEAR(lento.x, rapido.x, 0.1f);
}
```

```bash
g++ -std=c++23 -Wall -Wextra testes.cpp -o testes -lgtest_main -lgtest && ./testes
```

```text saída
[       OK ] Pulo.PassaPorCimaDeUmaCaixaDe80 (0 ms)
[       OK ] Pulo.NaoPulaDeNovoNoAr (0 ms)
[----------] 2 tests from Pulo (0 ms total)
[       OK ] Andar.MesmaDistanciaEm30Ou144Quadros (0 ms)
[----------] 1 test from Andar (0 ms total)
[==========] 3 tests from 2 test suites ran. (0 ms total)
[  PASSED  ] 3 tests.
```

Alguns segundos de jogo, simulados em menos de um milésimo de segundo. Dá para rodar a cada vez que você salva.

Veja o que o primeiro teste **não** diz. Ele não exige "a altura é 94,5". Diz "passa por cima de uma caixa de 80", que é a **promessa** para quem desenha as fases. Se o design mudar o pulo para ficar mais gostoso, o teste só reclama quando alguma fase ficar impossível.

## Domar a sorte

O gerador também entra por parâmetro. Com a semente fixa, o "aleatório" se repete:

```cpp sorte.cpp
#include <gtest/gtest.h>
#include <random>

bool soltarBateria(std::mt19937& motor) { return motor() % 10 == 0; }      // 1 em 10

TEST(Bateria, CaiPertoDeUmaEmDez) {
  std::mt19937 motor(2027);
  int caiu = 0;
  for (int i = 0; i < 10'000; ++i) caiu += soltarBateria(motor);
  EXPECT_NEAR(caiu, 1000, 100);
}
```

```bash
g++ -std=c++23 sorte.cpp -o sorte -lgtest_main -lgtest && ./sorte
```

```text saída
[       OK ] Bateria.CaiPertoDeUmaEmDez (0 ms)
[  PASSED  ] 1 test.
```

## O que vale a pena testar

| Vale muito | Vale pouco |
| --- | --- |
| Save: gravar, ler, ler o de uma versão antiga | Posição exata de um botão |
| Contas de dano, economia, experiência | "A velocidade é 180" |
| Regras de inventário e de missões | Se a fase é divertida |
| Colisão nas quinas e no limite do mapa | Cada linha de código |
| Todo defeito que já aconteceu | O que a engine já testa |

Diversão quem testa é gente. O automático libera as pessoas para isso, porque elas não precisam conferir pela centésima vez se o save abre.

## Testes de fase inteira

Um degrau acima, o computador **joga**: um robô que só anda para a direita e pula diante de obstáculos já diz se a fase tem chão. Com uma [partida gravada](/conceitos/gravar-e-repetir-uma-partida), ele repete uma pessoa. Nas engines há ferramentas próprias, como os [testes automáticos da Unreal](/conceitos/testes-automaticos-na-unreal).

> [!atencao] Cem testes que quebram juntos
>
> Se mudar o pulo de 420 para 430 deixa cinquenta testes vermelhos, eles estão copiando o código, e não conferindo promessas. A equipe aprende a "consertar o teste" sem ler. Escreva o que o **jogador** perceberia.
