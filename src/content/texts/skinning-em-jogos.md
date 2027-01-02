> [!definicao]
>
> **Skinning** é fazer a **pele** do personagem, a malha de pontos, acompanhar os **ossos**. Cada ponto sabe quais ossos o puxam e com que força, o **peso**. Um ponto perto do cotovelo obedece um pouco ao braço e um pouco ao antebraço, e por isso a dobra fica macia.

> [!analogia] A manga da camisa
>
> Vista uma camisa e dobre o braço. O tecido do **punho** vai com o antebraço, sem discutir. O do **ombro** fica. E o do **cotovelo**? Estica de um lado, franze do outro: ele está preso aos dois. Se a manga fosse feita de dois canos de plástico, apareceria uma fenda na dobra.

```animacao
manga-da-camisa-cpp
```

## A conta de um ponto

Cada osso diz: "se dependesse só de mim, este ponto iria para cá". A posição final é a **média com pesos**.

Exemplo: o braço quer (58, 8), o antebraço quer (54, 4), e os pesos são 0,5 e 0,5. Resultado: (56, 6). Com pesos 0,9 e 0,1: (57,6, 7,6), quase onde o braço quer.

E como o osso sabe onde o ponto iria?

1. Na **pose de ligação**, mede-se onde o ponto está **em relação ao osso**.
2. Na pose atual, põe-se o ponto na mesma posição relativa ao osso, agora girado.

Esse primeiro passo é igual para sempre. Em 3D, ele é guardado pronto em uma matriz por osso, a **inversa da pose de ligação**.

## Duro e macio, lado a lado

Um braço de 120 pontos, com o cotovelo no meio, dobrado em 70 graus. À esquerda, cada ponto obedece a **um** osso. À direita, os pesos mudam aos poucos perto da junta:

```cpp manga.cpp
#include <raylib.h>
#include <raymath.h>
#include <algorithm>
#include <print>
#include <vector>

const Vector2 COTOVELO{60, 0};                                     // na pose de ligação, braço esticado

// Onde o antebraço levaria o ponto, com o cotovelo dobrado.
Vector2 peloAntebraco(Vector2 p, float giro) { return COTOVELO + Vector2Rotate(p - COTOVELO, giro); }

Vector2 pele(Vector2 p, float giro, float faixa) {
  float peso = std::clamp((p.x - COTOVELO.x) / faixa + 0.5f, 0.0f, 1.0f);   // quanto obedece ao antebraço
  return p * (1 - peso) + peloAntebraco(p, giro) * peso;           // o braço não girou: p fica onde está
}

int main() {
  const float giro = -70 * DEG2RAD;
  for (float x : {20.0f, 50.0f, 60.0f, 70.0f, 110.0f}) {
    Vector2 r = pele({x, 12}, giro, 40);
    std::println("ponto ({:>3}, 12) -> ({:>5.1f}, {:>5.1f})", x, r.x, r.y);
  }

  InitWindow(360, 130, "Manga");
  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    int lado = 0;
    for (float faixa : {0.01f, 40.0f}) {                           // dura e macia
      const Vector2 canto{20.0f + 180 * lado++, 100};
      for (float y : {-12.0f, 12.0f})                              // as duas beiradas da manga
        for (float x = 0; x < 120; x += 4)
          DrawLineEx(canto + pele({x, y}, giro, faixa), canto + pele({x + 4, y}, giro, faixa), 4, WHITE);
      DrawLineEx(canto, canto + COTOVELO, 2, GRAY);                // os ossos
      DrawLineEx(canto + COTOVELO, canto + peloAntebraco({120, 0}, giro), 2, GRAY);
    }
    EndDrawing();
  }
  CloseWindow();
}
```

O resultado:

```text saída
ponto ( 20, 12) -> ( 20.0,  12.0)
ponto ( 50, 12) -> ( 54.5,  12.4)
ponto ( 60, 12) -> ( 65.6,   8.1)
ponto ( 70, 12) -> ( 73.5,  -1.0)
ponto (110, 12) -> ( 88.4, -42.9)

                      .                                            .
                     #- .  .                                      #- .  .
                    =*  : .%                                     =*  : .%
                   :%  :  #:                                    :%  :  #:
                   %. :  ++                                     %. :  ++
                  *= .. :#                                     =+ .. :#
     ------------+@  :  %.                        ----------:  -+ :  %.
     ............==.:  #-                         ..........:===.:  +=
     ............... .*-                          ...............  *=
     ++++++++++++++++=                            +++++++++++--==+=
                                                             ..
```

Confira os números. O ponto em 20 não saiu do lugar, e o de 110 girou inteiro. Os do meio ficaram entre os dois. No desenho da esquerda, a beirada de baixo **salta** na junta; à direita, ela faz a curva.

## Quem escolhe os pesos

O artista, no programa de modelagem, **pintando** o corpo: quente onde o osso manda, frio onde não manda. Há um cálculo automático que dá um bom começo, e depois vem o retoque em ombro, quadril e axila.

Duas regras:

- a soma dos pesos de cada ponto é **1**. Se der 0,8, o ponto encolhe na direção da origem;
- em jogos, o comum é guardar até **quatro** ossos por ponto, e o importador descarta os menores.

## Na placa de vídeo

Um personagem tem milhares de pontos, e a conta é igual e independente em cada um. É trabalho para o [vertex shader](/conceitos/vertex-e-fragment-shaders). O processador envia a lista de matrizes dos ossos, chamada de **paleta**, e a placa faz o resto:

```glsl
uniform mat4 ossos[64];       // pose atual × inversa da pose de ligação
in ivec4 quais;               // até quatro ossos
in vec4 pesos;                // somam 1

vec4 pele(vec3 p) {
  mat4 m = ossos[quais.x] * pesos.x + ossos[quais.y] * pesos.y
         + ossos[quais.z] * pesos.z + ossos[quais.w] * pesos.w;
  return m * vec4(p, 1.0);
}
```

Este trecho é para ler. Ele precisa de um modelo e de um programa em volta para rodar.

## O papel de bala

Torça o antebraço 180 graus, como quem gira uma maçaneta. A média entre "virado para cima" e "virado para baixo" é... o centro. A pele **afina** na junta, como o papel torcido de uma bala. O apelido do defeito é esse mesmo, *candy wrapper*.

| Remédio | Como ajuda |
| --- | --- |
| Ossos de torção | Um ou dois ossos extras no antebraço dividem o giro |
| Dual quaternions | Outra fórmula de mistura, que não afina e tem defeitos próprios |
| Formas de correção | Um retoque desenhado, aplicado quando a junta dobra |

> [!nao] Normais também giram
>
> A luz depende da direção de cada pedaço da pele. O shader precisa aplicar o mesmo giro à [normal](/conceitos/normal-maps-relevo-sem-geometria), ou o braço dobrado fica iluminado como se estivesse esticado.

> [!atencao] Ponto sem dono
>
> Um vértice com todos os pesos em zero vai parar na origem do mundo, e surge um espinho saindo do personagem até o chão. Ao importar, procure vértices cuja soma não é 1 e avise com o nome do modelo.
