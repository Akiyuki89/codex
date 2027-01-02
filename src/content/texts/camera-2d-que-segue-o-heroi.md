> [!definicao]
>
> A **câmera 2D** diz **qual pedaço do mundo** aparece na janela. A fase fica parada. Quem anda é a câmera, e a raylib desconta a posição dela de tudo que você desenha.

> [!analogia] O cartão com um furo
>
> Recorte um retângulo em um cartão e ponha o cartão sobre um mapa grande. Você vê só um pedaço da cidade. Ao deslizar o cartão, **a cidade não se mexe**: muda o que aparece no furo. Uma etiqueta colada no cartão continua no mesmo canto, para onde quer que ele vá. Essa etiqueta é o placar.

```animacao
cartao-com-um-furo-cpp
```

## A conta escondida

Faísca está no ponto x = 1.000 do mundo. A câmera mira nele, e a janela tem 320 de largura. Onde ele aparece? No meio, em 160. Uma bateria em x = 1.050 aparece 50 pontos à direita dele: 210.

A regra, sem zoom, é: **tela = mundo − alvo + deslocamento**. Para a bateria: 1.050 − 1.000 + 160 = 210.

| Campo de `Camera2D` | O que é | Valor comum |
| --- | --- | --- |
| `target` | O ponto do mundo para onde se olha | A posição do herói |
| `offset` | Em que lugar da janela esse ponto aparece | O meio da janela |
| `rotation` | Giro, em graus | 0 |
| `zoom` | Aumento | 1; com 2 tudo dobra |

Zoom zero não mostra nada. Ao criar uma câmera, lembre de dar 1 a ele.

## Seguir, prender, suavizar

Colar a câmera no herói funciona, mas cansa a vista: cada tremida dele vira uma tremida da tela. Duas melhorias fazem quase todo o trabalho:

```cpp camera.h
#pragma once
#include <raylib.h>
#include <algorithm>
#include <cmath>

// Chega perto do alvo aos poucos. Sobra a mesma fração em qualquer fps.
inline float aproximar(float atual, float alvo, float rapidez, float dt) {
  return alvo + (atual - alvo) * std::exp(-rapidez * dt);
}

inline void seguir(Camera2D& cam, Vector2 heroi, Vector2 fase, Vector2 janela, float dt) {
  cam.target.x = aproximar(cam.target.x, heroi.x, 5, dt);
  cam.target.y = aproximar(cam.target.y, heroi.y, 5, dt);
  Vector2 meia{janela.x / 2 / cam.zoom, janela.y / 2 / cam.zoom};     // metade do que se vê
  cam.target.x = std::clamp(cam.target.x, meia.x, fase.x - meia.x);   // não mostra fora da fase
  cam.target.y = std::clamp(cam.target.y, meia.y, fase.y - meia.y);
}
```

Prender nas bordas evita mostrar o vazio que existe além da fase. O alvo mínimo é metade da janela: com 320 de largura, a câmera nunca olha para menos de 160.

A função com `std::exp` parece estranha e tem um motivo: explicamos em [Lerp que não depende dos quadros por segundo](/conceitos/lerp-que-nao-depende-dos-quadros-por-segundo). Por ora, leia como "chegue perto com rapidez 5".

## Em ação

A fase tem 1.000 pontos de largura, com um poste numerado a cada 100:

```cpp jogo.cpp
#include <raylib.h>
#include <print>
#include "camera.h"

int main() {
  const Vector2 janela{320, 120}, fase{1000, 120};
  InitWindow(janela.x, janela.y, "Câmera");
  SetTargetFPS(60);
  Vector2 faisca{40, 80};
  Camera2D cam{.offset = {160, 60}, .target = faisca, .rotation = 0, .zoom = 1};

  while (!WindowShouldClose()) {
    float dt = GetFrameTime();
    faisca.x += 150 * dt * (IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT));
    seguir(cam, faisca, fase, janela, dt);

    BeginDrawing();
    ClearBackground(BLACK);
    BeginMode2D(cam);                                  // daqui em diante, mundo
    DrawRectangle(0, 100, fase.x, 20, DARKGREEN);
    for (int x = 0; x <= 1000; x += 100) {
      DrawRectangle(x, 60, 4, 40, GRAY);
      DrawText(TextFormat("%i", x / 100), x + 8, 56, 30, LIGHTGRAY);
    }
    DrawRectangleV(faisca, {20, 20}, YELLOW);
    EndMode2D();                                       // voltou a ser tela
    DrawText("x3", 8, 4, 30, GREEN);                   // placar: não se mexe
    EndDrawing();
  }
  Vector2 t = GetWorldToScreen2D(faisca, cam);
  std::println("no mundo x={:.0f}, na tela x={:.0f}, câmera em {:.0f}", faisca.x, t.x, cam.target.x);
  CloseWindow();
}
```

No começo, a câmera está presa na borda esquerda:

```text saída
no mundo x=40, na tela x=40, câmera em 160

  .  . ..-.
   :-  .:-.
  .  ..:::

: =::-                   : -:                     : :::-                   : :::
+ +  +                   + .-                     + -::+                   +  ::
+ *::+                   + .-                     + *:::                   + :::
+         %%%%%          +                        +                        +
+         %%%%%          +                        +                        +
-.........+++++..........-........................-........................-....
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
```

Depois de três segundos andando:

```text saída
no mundo x=490, na tela x=189, câmera em 461

  .  . ..-.
   :-  .:-.
  .  ..:::

. ::-:                   ..: .:                   ..-::.                   ..-::
- .:=-                  .-.=:=-                  .-.=:-.                  .-.+:-
- ::=-                  .-   .-                  .- ::=-                  .-.+:=
-                       .-                     *%%%%:                     .-
-                       .-                     *%%%%:                     .-
-.......................:-.....................=++++:.....................:-....
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
```

Os postes mudaram, e o placar `x3` ficou no lugar. O herói aparece um pouco **à direita** do meio, porque a câmera vem atrás dele, chegando aos poucos.

## Clicar no mundo

O mouse dá a posição na **tela**. Para saber em que ponto do mundo a pessoa clicou, faça o caminho de volta:

```cpp
Vector2 alvo = GetScreenToWorld2D(GetMousePosition(), cam);
```

Esquecer essa conversão é clássico: o clique funciona no começo da fase e erra cada vez mais conforme a câmera anda. A versão em três dimensões está em [Da tela para o mundo](/conceitos/da-tela-para-o-mundo-o-clique-que-acerta-o-objeto).

## Ideias que deixam a câmera melhor

| Ideia | Efeito |
| --- | --- |
| Olhar um pouco **à frente** de quem anda | Dá para ver o perigo chegando |
| Zona parada no meio | Passinhos curtos não mexem a tela |
| No eixo y, seguir só quando pisa no chão | O pulo não balança a fase |
| Fundo que anda mais devagar que a frente | Sensação de profundidade (*parallax*) |

> [!nao] O fundo que fica para trás
>
> Para o parallax, desenhe as montanhas fora do `BeginMode2D`, em `-cam.target.x * 0.3f`. Quanto menor o número, mais longe elas parecem.

> [!atencao] Placar que foge da tela
>
> Se o placar some quando o herói anda, ele foi desenhado entre `BeginMode2D` e `EndMode2D`. Interface vem sempre depois do `EndMode2D`.
