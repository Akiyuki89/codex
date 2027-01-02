> [!definicao]
>
> Texto em jogo é **desenho**: as letras são figuras pequenas, carimbadas uma ao lado da outra. Por isso ele tem posição, tamanho e cor, e precisa ser redesenhado em todo quadro, como o resto.

> [!analogia] O quadro de feira
>
> O feirante não escreve o preço de novo a cada freguês. Mas, quando o preço muda, ele **troca a plaquinha do número** e deixa a palavra "TOMATE" onde estava. Um placar é isso: uma parte fixa, uma parte que muda e um lugar de onde ele não sai.

```animacao
quadro-de-feira-cpp
```

## O placar

```cpp placar.cpp
#include <raylib.h>
#include <format>
#include <string>

void textoADireita(const std::string& t, int margem, int y, int tamanho, Color cor) {
  DrawText(t.c_str(), GetScreenWidth() - MeasureText(t.c_str(), tamanho) - margem, y, tamanho, cor);
}

int main() {
  InitWindow(320, 100, "Placar");
  int pontos = 1250, vidas = 3;
  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    DrawText(std::format("{:06}", pontos).c_str(), 10, 10, 40, WHITE);
    textoADireita(std::format("x{}", vidas), 10, 10, 40, GREEN);
    DrawRectangleLines(10, 64, 300, 20, WHITE);          // barra de energia
    DrawRectangle(13, 67, 294 * 60 / 100, 14, YELLOW);   // 60% cheia
    EndDrawing();
  }
  CloseWindow();
}
```

O resultado:

```text saída

  .----..----..-..----..----..----.                                      ....
  ++..++++..++ ++ ...++++... ++..++                               ..  ..    -:
  ++  ++++  ++ ++=*+++--+++*=++  ++                                .::.  .::=:
  +#==#++#==#+ +++#===::===#++#==#+                               .:..:..:::-:

  ............................................................................
  :*%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%:                             :
  :=*******************************************.                             :
   ..........................................................................
```

Três detalhes de quem já fez isso antes:

- `{:06}` preenche com zeros: o número não muda de largura a cada ponto, e o placar não dança.
- Para alinhar à direita, **meça** e desconte. Quando as vidas virarem 10, o texto cresce para dentro, não para fora.
- Uma barra se lê mais depressa que um número. Energia pede barra; pontos pedem número.

`DrawText` espera texto no estilo C, e por isso o `.c_str()`. A raylib também traz `TextFormat("x%i", vidas)`, que usa os códigos antigos da linguagem C: `%i` para inteiro, `%.2f` para duas casas.

## Um menu

Um menu é uma **lista** e um **número** que diz qual linha está escolhida. Descer soma um, subir tira um, e as pontas se ligam: depois da última vem a primeira.

```cpp menu.h
#pragma once
#include <string>
#include <vector>

struct Menu {
  std::vector<std::string> opcoes;
  int escolhida = 0;

  void andar(int passo) {
    int n = int(opcoes.size());
    escolhida = (escolhida + passo + n) % n;     // o "+ n" evita número negativo
  }
};
```

Confira a conta com três opções. Na primeira (0), subir dá 0 − 1 + 3 = 2, e 2 dividido por 3 tem resto **2**: a última. Na última (2), descer dá 2 + 1 + 3 = 6, com resto **0**: a primeira.

```cpp jogo.cpp
#include <raylib.h>
#include "menu.h"

int main() {
  InitWindow(320, 180, "Menu");
  SetTargetFPS(60);
  Menu menu{{"Jogar", "Opções", "Sair"}};
  bool sair = false;
  while (!WindowShouldClose() && !sair) {
    menu.andar(IsKeyPressed(KEY_DOWN) - IsKeyPressed(KEY_UP));
    for (int i = 0; i < int(menu.opcoes.size()); ++i) {        // o mouse também escolhe
      Rectangle linha{60, 30.0f + i * 45, 200, 40};
      if (CheckCollisionPointRec(GetMousePosition(), linha)) menu.escolhida = i;
    }
    if (IsKeyPressed(KEY_ENTER) && menu.escolhida == 2) sair = true;

    BeginDrawing();
    ClearBackground(BLACK);
    for (int i = 0; i < int(menu.opcoes.size()); ++i) {
      bool esta = i == menu.escolhida;
      if (esta) DrawRectangle(60, 30 + i * 45, 200, 40, DARKGREEN);
      DrawText(menu.opcoes[i].c_str(), 75, 35 + i * 45, 30, esta ? WHITE : GRAY);
    }
    EndDrawing();
  }
  CloseWindow();
}
```

Depois de uma seta para baixo:

```text saída

                   ...
                     .::..: :.:....: :..
                   . .:-  -.: .:-::=.:
                    .   ... ---: ...

               :::::::::::::::::::--:::::::::::::::::::::::::::::
               :::=#++#=---------+++----------:::::::::::::::::::
               :::=*::*=%==%*+==-%==%*##%=@##*:::::::::::::::::::
               :::=*++*=%++*+*+*-#++*+*++-+++*:::::::::::::::::::
               :::::::::+:::::=-:::::::::::::::::::::::::::::::::

                   ....
                  .-... ...:. :...
                   ...-.-::-:.-
                   .... ...
```

Há um porém nesse código: se o mouse ficar parado em cima de uma linha, ele ganha das setas em todo quadro. A correção é só olhar o mouse quando ele **se mexeu**, com `GetMouseDelta()` diferente de zero.

## Outra letra, com acento

A letra padrão tem os acentos do português. Ao trocar por um arquivo `.ttf`, a raylib carrega só 95 caracteres, sem nenhum acento, e "Opções" vira "Op??es". Diga quais você quer:

```cpp
int total = 0;
int* letras = LoadCodepoints(
    " ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    "áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ.,:;!?-+()%/", &total);
Font fonte = LoadFontEx("letra.ttf", 32, letras, total);
UnloadCodepoints(letras);

DrawTextEx(fonte, "Opções", {20, 20}, 32, 1, WHITE);   // 1 é o espaço entre as letras
```

Carregue no **tamanho em que vai usar**. Letra carregada em 32 e desenhada em 96 fica borrada. Este trecho pede um arquivo de letra seu, então não mostramos a tela dele.

## Legível para todo mundo

- Nada de texto abaixo de 20 pontos em uma tela de 720 linhas. Quem joga na TV está a três metros.
- Letra clara sobre fundo escuro, ou uma sombra: desenhe o texto em preto, dois pontos deslocado, e por cima em branco.
- Não use só a cor para marcar o escolhido. O retângulo atrás ajuda quem não distingue verde de cinza.

> [!atencao] Posição escrita à mão
>
> `DrawText("Fim de jogo", 237, 180, ...)` fica centralizado até alguém traduzir o texto ou mudar a janela. Calcule com `MeasureText` e `GetScreenWidth`.
