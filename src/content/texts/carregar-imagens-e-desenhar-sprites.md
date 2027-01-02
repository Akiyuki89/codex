> [!definicao]
>
> **Sprite** é uma figura que o jogo desenha em um lugar da tela: o herói, a bateria, a nuvem. Para isso o arquivo de imagem é lido do disco e enviado para a **placa de vídeo**, onde passa a se chamar **textura**.

> [!analogia] O carimbo de borracha
>
> Fazer o carimbo dá trabalho: desenhar, recortar a borracha, colar na madeira. Isso se faz **uma vez**. Depois, carimbar é rápido, e dá para carimbar cem vezes, torto, de lado, com tinta azul ou vermelha. Carregar a imagem é fazer o carimbo. Desenhar é carimbar.

```animacao
carimbo-de-borracha-cpp
```

## Imagem e textura

| | `Image` | `Texture2D` |
| --- | --- | --- |
| Onde mora | Na memória do computador | Na memória da placa de vídeo |
| Serve para | Ler e mudar ponto por ponto | Desenhar muito depressa |
| Carrega com | `LoadImage("x.png")` | `LoadTexture("x.png")` |
| Devolve com | `UnloadImage` | `UnloadTexture` |

No dia a dia usa-se `LoadTexture`, que faz as duas etapas. A `Image` aparece quando você quer **fabricar** ou alterar a figura por código.

Use arquivos PNG. Eles guardam a **transparência**, ou seja, os pontos vazios em volta do desenho.

## Um herói feito por código

Para você rodar o exemplo sem procurar arte, este programa fabrica um PNG de 12 por 12 a partir de letras:

```cpp arte.cpp
#include <raylib.h>
#include <array>
#include <string_view>

int main() {
  constexpr std::array<std::string_view, 12> desenho{
      ".....R......", ".....G......", ".AAAAAAAAA..", ".A..AAA..A..",
      ".A..AAA..AAA", ".AAAAAAAAAAA", ".AAAAAAAAA..", "..GGGGGGG...",
      ".GGGGGGGGG..", ".G.GGGGG.G..", "...GG.GG....", "..GGG.GGG..."};
  Image im = GenImageColor(12, 12, BLANK);              // BLANK: tudo transparente
  for (int y = 0; y < 12; ++y)
    for (int x = 0; x < 12; ++x) {
      char c = desenho[y][x];
      if (c == 'A') ImageDrawPixel(&im, x, y, YELLOW);
      if (c == 'G') ImageDrawPixel(&im, x, y, GRAY);
      if (c == 'R') ImageDrawPixel(&im, x, y, RED);
    }
  ExportImage(im, "faisca.png");
  UnloadImage(im);
}
```

```bash
g++ -std=c++23 arte.cpp -o arte -lraylib && ./arte
```

## Desenhar de quatro jeitos

`DrawTexture(t, x, y, WHITE)` carimba no tamanho original. Doze pontos é pouco, então usamos a função completa, `DrawTexturePro`, que recebe **dois retângulos**: de onde recortar na imagem e onde pôr na tela.

```cpp jogo.cpp
#include <raylib.h>

int main() {
  InitWindow(320, 120, "Sprites");
  SetTargetFPS(60);
  Texture2D t = LoadTexture("faisca.png");             // depois de InitWindow
  SetTextureFilter(t, TEXTURE_FILTER_POINT);

  Rectangle inteira{0, 0, 12, 12};
  Rectangle virada{0, 0, -12, 12};                     // largura negativa: espelha
  Rectangle cabeca{0, 2, 12, 5};                       // só um pedaço

  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    DrawTexturePro(t, inteira, {10, 30, 72, 72}, {0, 0}, 0, WHITE);
    DrawTexturePro(t, virada, {90, 30, 72, 72}, {0, 0}, 0, WHITE);
    DrawTexturePro(t, cabeca, {170, 42, 72, 30}, {0, 0}, 0, WHITE);
    DrawTexturePro(t, inteira, {285, 66, 60, 60}, {30, 30}, 90, WHITE);   // girada
    EndDrawing();
  }
  UnloadTexture(t);
  CloseWindow();
}
```

O resultado:

```text saída

          =:                   :=
    ******##*****-       -*****##******     *************-      . :--.##*++#.
    %=  =%%%%   %+::. .::+%   %%%%=  =%     %=  =%%%%   %+::.  .+--=++%%=  %:
    %*==*%%%%===%%%%= =%%%%===%%%%*==*%     %*==*%%%%===%%%%=   --=+++%%%%%%-..
    %%%%%%%%%%%%%+::. .::+%%%%%%%%%%%%%     %%%%%%%%%%%%%+::.   --=+++%%%##%-.
    .-++++++++++.         .++++++++++-.                        .+::-++%%=  %:
    +-:+++++++-:+:       :+:-+++++++:-+                           :-- *%%#+*.
    .  +++.-++: .         . :++-.+++  .                                *%*
     .---- .----           ----. ----.
```

Da esquerda para a direita: normal, espelhado, só a cabeça e girado 90 graus. Um arquivo, quatro usos.

Os parâmetros, na ordem:

| Parâmetro | O que é |
| --- | --- |
| Textura | O carimbo |
| Retângulo de origem | Que pedaço da imagem usar; largura negativa espelha |
| Retângulo de destino | Onde e de que tamanho na tela |
| Origem | O ponto **por onde se segura**; é o eixo do giro |
| Rotação | Em graus, no sentido do relógio |
| Cor | Multiplica as cores da figura |

No último desenho, a origem é (30, 30), metade de 60. Por isso ele gira em torno do próprio **meio**, e o destino (285, 66) passa a ser o centro, e não o canto.

## A cor que multiplica

`WHITE` deixa a figura como ela é. `RED` apaga o verde e o azul: ótimo para piscar o herói quando ele leva dano. `Fade(WHITE, 0.5f)` deixa meio transparente.

## Pixel art sem borrão

Ao aumentar uma figura pequena, a placa de vídeo pode inventar cores intermediárias, e o desenho fica borrado. Duas regras resolvem:

1. `SetTextureFilter(t, TEXTURE_FILTER_POINT)` logo depois de carregar.
2. Aumentar por número **inteiro**: 12 para 24, 36, 72. De 12 para 30 alguns pontos ficam maiores que outros.

## Devolver sozinho

Esquecer o `UnloadTexture` prende memória da placa. Com o que você já sabe de [RAII](/conceitos/raii-em-cpp), uma classe pequena cuida disso. Ela proíbe a cópia, porque duas cópias devolveriam a mesma textura duas vezes:

```cpp
class Textura {
  Texture2D t;
 public:
  explicit Textura(const char* arquivo) : t(LoadTexture(arquivo)) {}
  ~Textura() { UnloadTexture(t); }
  Textura(const Textura&) = delete;
  Textura& operator=(const Textura&) = delete;
  const Texture2D& ver() const { return t; }
};
```

Cuidado com a ordem: as texturas precisam ser destruídas **antes** do `CloseWindow`. Ponha os objetos dentro de um bloco `{ }` ou de uma função chamada entre abrir e fechar.

> [!atencao] Carregar dentro do laço
>
> Um `LoadTexture` dentro do `while` lê o disco 60 vezes por segundo e enche a memória da placa até o jogo cair. Carregar é antes do laço. E sempre depois de `InitWindow`, porque sem janela ainda não há placa de vídeo para receber a textura.
