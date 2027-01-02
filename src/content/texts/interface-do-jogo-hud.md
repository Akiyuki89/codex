> [!definicao]
>
> **HUD** vem do inglês *heads-up display*, o painel que o piloto lê sem baixar a cabeça. Nos jogos, é o conjunto de informações desenhadas **por cima** da cena: vida, munição, mapa, objetivo. Ele usa coordenadas da **tela** e não se move com a câmera.

> [!analogia] O relógio de pulso
>
> Para saber as horas, você vira o pulso e pronto: **meio segundo**. Não precisa parar de andar, nem ler uma frase, nem procurar. Se o mostrador tivesse a previsão do tempo, a fase da lua e a cotação do dólar, a hora ainda estaria lá, e você levaria cinco segundos para achá-la. Um bom mostrador é feito do que foi **deixado de fora**.

```animacao
relogio-de-pulso-cpp
```

## Prender nos cantos

Escrever `DrawText("x3", 560, 20, ...)` funciona até alguém abrir o jogo em outra tela. Cada peça deve dizer **em que canto** mora e a que distância dele:

```cpp hud.h
#pragma once
#include <raylib.h>
#include <algorithm>

struct Ancora { float x, y; };                   // 0 = esquerda/cima, 0.5 = meio, 1 = direita/baixo

// Onde desenhar uma peça de l x a, presa a um canto, com uma margem. Tudo medido em uma tela de 360 de altura.
inline Rectangle lugar(Ancora c, float l, float a, float margem) {
  const float e = GetScreenHeight() / 360.0f;                // uma escala só, para a interface inteira
  const float livreX = GetScreenWidth() - (l + 2 * margem) * e, livreY = GetScreenHeight() - (a + 2 * margem) * e;
  return {margem * e + livreX * c.x, margem * e + livreY * c.y, l * e, a * e};
}

struct BarraDeVida {
  float mostrada = 1, atrasada = 1, espera = 0;

  void atualizar(float vida, float dt) {                     // vida de 0 a 1
    if (vida < mostrada) espera = 0.5f;                      // levou: a faixa clara segura um instante
    mostrada = vida;
    espera -= dt;
    if (espera <= 0) atrasada = std::max(vida, atrasada - 0.6f * dt);
    atrasada = std::max(atrasada, vida);
  }
  void desenhar(Rectangle r) const {
    DrawRectangleRec(r, DARKGRAY);
    DrawRectangleRec({r.x, r.y, r.width * atrasada, r.height}, WHITE);
    DrawRectangleRec({r.x, r.y, r.width * mostrada, r.height}, RED);
  }
};
```

```cpp main.cpp
#include <raylib.h>
#include "hud.h"

#ifndef LARGURA
#define LARGURA 640
#endif

int main() {
  InitWindow(LARGURA, 360, "Faísca");
  SetTargetFPS(60);
  BarraDeVida barra;
  float vida = 1;
  int quadro = 0;
  while (!WindowShouldClose()) {
    if (++quadro == 20) vida = 0.4f;                         // uma pancada forte
    barra.atualizar(vida, GetFrameTime());

    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangle(0, 300, GetScreenWidth(), 60, DARKGREEN);  // a cena
    DrawCircle(GetScreenWidth() / 2, 260, 40, YELLOW);

    barra.desenhar(lugar({0, 0}, 200, 30, 16));              // em cima, à esquerda
    Rectangle r = lugar({1, 0}, 90, 50, 16);                 // em cima, à direita
    DrawText("x12", int(r.x), int(r.y), int(r.height), WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

Logo depois da pancada, em uma janela de 640 por 360:

```text saída

  ----------@@@@@@@@@@@@@@@                                           .=.:--
  ----------%%%%%%%%%%%%%%%                                        --: *+--:
                                                                   . : ::--.

                                     .-==-.
                                   .#%%%%%%#.
                                   #%%%%%%%%#
                                   *%%%%%%%%*
                                    +%%%%%%+
.....................................:-==-:.....................................
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
```

Na barra, os traços à esquerda são a vida que restou, em vermelho, e a parte cheia é o que **acabou de sair**, em branco. O borrão à direita é o `x12`, pequeno demais para este desenho de letras. A faixa branca espera meio segundo e então encolhe. Sem ela, a pessoa vê a barra menor e não sabe se perdeu muito ou pouco.

Agora a mesma coisa em uma janela quase quadrada. O contador continuou no canto:

```text saída

  ---------=@@@@@@@@@@@@@@#               .+.:--
  ----------%%%%%%%%%%%%%%*            --- *=--:
                                       : : ::--.

                       .-==-.
                     .#%%%%%%#.
                     #%%%%%%%%#
                     *%%%%%%%%*
                      +%%%%%%+
.......................:-==-:.......................
::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::
```

## Escala e borda

A raiz do problema das telas é o tamanho. Um número de 20 pontos é confortável em 1280 × 720 e ilegível em 4K. Desenhe tudo para **uma** altura de referência, multiplique pela escala da janela e deixe a pessoa aumentar ainda mais no menu.

Em televisores, a beirada pode ficar cortada. Mantenha o que é importante dentro dos 90% centrais, a chamada **área segura**. Em celulares, desvie do recorte da câmera e de onde os polegares ficam.

## Quanto mostrar

| Pergunta | Se a resposta for sim |
| --- | --- |
| A pessoa decide algo com isso **a cada segundo**? | Sempre visível |
| Só quando muda? | Aparece na mudança e some depois de uns segundos |
| Só quando ela procura? | Em um menu |
| Dá para ver no próprio mundo? | Tire da tela |

Interface **no mundo** é a munição escrita na arma, a luz do Faísca que fica vermelha com pouca vida, a fumaça do carro quebrado. Mantém a atenção na cena. O preço é a clareza: confira se é legível de longe, no escuro e para quem [não distingue cores](/conceitos/acessibilidade-em-jogos).

## Onde o olho está

Durante a ação, as pessoas olham para o **centro** e para o que se move. Um número no canto não é visto na luta. Por isso o aviso de vida baixa costuma ser a tela escurecendo nas bordas, um som de coração, algo que se percebe sem olhar. Leve o que é urgente até onde o olho já está, e deixe os cantos para o que se consulta com calma.

## Ligar ao jogo sem embolar

O HUD **lê** o estado ou recebe [avisos](/conceitos/observer-e-sistema-de-eventos-em-cpp) de mudança. Ele nunca altera nada. Se o código da barra de vida consegue curar o herói, a fronteira foi furada. Receba `const Jogo&` e o compilador vigia isso.

Só refaça o texto quando o número mudar. Montar trinta textos novos por quadro é [alocação à toa](/conceitos/evitar-alocacoes-no-quadro-em-cpp).

> [!nao] Para menus grandes
>
> Botões, listas que rolam e foco do controle dão bastante trabalho. Há bibliotecas para isso: a RmlUi, com um jeito parecido com HTML, e a raygui, feita para a raylib. A [Dear ImGui](/conceitos/interface-com-dear-imgui) brilha em ferramentas internas, e não na tela que o público vê.

> [!atencao] Testar só na sua tela
>
> Abra em 1280 × 720, em 4K, em uma tela larguíssima e em uma de celular. Depois sente-se a três metros do monitor e veja se ainda consegue ler. Metade dos problemas de HUD aparece nesses cinco minutos.
