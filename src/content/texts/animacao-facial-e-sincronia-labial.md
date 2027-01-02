> [!definicao]
>
> O rosto tem dezenas de músculos e poucos ossos. Por isso ele costuma ser animado com **formas misturadas** (*blend shapes* ou *morph targets*): o artista modela o rosto sorrindo, com a boca aberta, com a sobrancelha erguida. O jogo **soma** essas formas com pesos. **Sincronia labial** é escolher os pesos da boca pelos sons da fala.

> [!analogia] O fantoche de meia
>
> No teatro de fantoche de meia, a mão abre e fecha a boca **a cada sílaba**. Não há língua nem lábios. Mesmo assim, a plateia jura que o boneco está falando. Se a mão atrasa meio segundo, a mágica acaba. Se acerta o tempo e ainda inclina a cabeça na pergunta, ninguém olha para a meia.

```animacao
fantoche-de-meia-cpp
```

## Formas são diferenças

Cada forma guarda, para cada ponto do rosto, **quanto ele anda** em relação ao rosto neutro. O canto da boca, no sorriso, anda (3, -4). Com peso 0,5, anda (1,5, -2).

**rosto = neutro + peso₁ × forma₁ + peso₂ × forma₂ + ...**

Como são diferenças, somam-se: sorrir **e** falar ao mesmo tempo funciona sem modelar a combinação.

```cpp rosto.cpp
#include <raylib.h>
#include <raymath.h>
#include <array>

constexpr int N = 8;                                            // pontos em volta da boca
using Forma = std::array<Vector2, N>;

//                     canto E    cima...                       canto D    baixo...
const Forma NEUTRO{{{-24, 0}, {-12, -4}, {0, -3}, {12, -4}, {24, 0}, {12, 4}, {0, 5}, {-12, 4}}};
const Forma ABRIR{{{2, 2}, {0, -3}, {0, -4}, {0, -3}, {-2, 2}, {0, 16}, {0, 20}, {0, 16}}};       // o "a"
const Forma BICO{{{14, 0}, {6, -3}, {0, -4}, {-6, -3}, {-14, 0}, {-6, 4}, {0, 5}, {6, 4}}};       // o "u"
const Forma SORRIR{{{-6, -10}, {0, -2}, {0, 0}, {0, -2}, {6, -10}, {0, 0}, {0, 2}, {0, 0}}};

void desenhar(Vector2 centro, float abrir, float bico, float sorrir) {
  DrawCircleLinesV(centro - Vector2{0, 22}, 50, GRAY);
  DrawCircleV(centro + Vector2{-16, -38}, 5, LIGHTGRAY);
  DrawCircleV(centro + Vector2{16, -38}, 5, LIGHTGRAY);
  Forma p;
  for (int i = 0; i < N; ++i) p[i] = centro + NEUTRO[i] + ABRIR[i] * abrir + BICO[i] * bico + SORRIR[i] * sorrir;
  for (int i = 0; i < N; ++i) DrawLineEx(p[i], p[(i + 1) % N], 4, WHITE);
}

int main() {
  InitWindow(460, 120, "Rosto");
  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    desenhar({58, 76}, 0, 0, 0);                                // neutro
    desenhar({172, 76}, 1, 0, 0);                               // "a"
    desenhar({286, 76}, 0.2f, 1, 0);                            // "u"
    desenhar({400, 76}, 0.5f, 0, 1);                            // sorrindo e falando
    EndDrawing();
  }
  CloseWindow();
}
```

O resultado:

```text saída

        :-     :-          .     -:     -:                -.     -.               .-.    .-     .
        ==     ==         .      ==     ==     .   .     .+-    .+:     .   .     :+:    :+.     .
 .                     .  .                        .                    .                        .
 .                     .  .                        .                    .                        .
  .     .-=---=-:     .          :+=====+.     .   .        +==*.       .   .   -@+========+%:
       -*+=+++=+*=              =*       %:   .            .#  -+      .     .   .*-      =*.
                                 *-     ++                  =+=*                   -+=::=+:
                                  ===-==-                                             :.
                                     .
```

Três formas geraram quatro bocas, e há infinitas entre elas. Um rosto de jogo grande usa de 50 a algumas centenas de formas. Um padrão comum, criado pela Apple para o ARKit, tem 52.

## Visemas

Não é preciso uma boca para cada letra. Sons diferentes têm a **mesma** cara: "p", "b" e "m" fecham os lábios. Cada cara é um **visema**, e com 10 a 15 deles se fala qualquer idioma.

| Sons | Boca |
| --- | --- |
| p, b, m | Fechada |
| f, v | Lábio de baixo nos dentes |
| a | Bem aberta |
| e, i | Esticada |
| o, u | Em bico |

Da fala gravada para os visemas há três caminhos:

1. **Pelo texto e pelo som**: um programa alinha a fala com as palavras e gera a lista com tempos. É o usado nas falas importantes.
2. **Pelo som, na hora**: reconhece as frequências e estima o visema.
3. **Pelo volume**: quanto mais alto, mais aberta. É a meia no fantoche.

## A boca pelo volume

O terceiro é curto e convence em personagens distantes ou de estilo desenhado. Mede-se a força do som em pedacinhos de um vigésimo de segundo e suaviza-se, para a boca não tremer:

```cpp volume.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <string>
#include <vector>

int main() {
  const int ritmo = 8000;                                        // amostras por segundo
  std::vector<float> fala;                                       // três sílabas fabricadas, com pausas
  for (float forca : {0.9f, 0.0f, 0.5f, 0.0f, 0.8f, 0.0f})
    for (int i = 0; i < ritmo * 15 / 100; ++i)
      fala.push_back(forca * std::sin(3.14159f * i / (ritmo * 0.15f)) * std::sin(i * 0.9f));

  float boca = 0;
  const std::size_t bloco = ritmo / 20;
  for (std::size_t b = 0; b + bloco <= fala.size(); b += bloco) {
    float soma = 0;
    for (std::size_t i = b; i < b + bloco; ++i) soma += fala[i] * fala[i];
    const float alvo = std::min(1.0f, std::sqrt(soma / bloco) * 1.8f);
    boca += (alvo - boca) * (alvo > boca ? 0.8f : 0.5f);         // abre depressa, fecha mais devagar
    std::println("{:.2f} s  {}", b / float(ritmo), std::string(int(boca * 30 + 0.5f), 'O'));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra volume.cpp -o volume && ./volume
```

```text saída
0.00 s  OOOOOOOOOOOOOOO
0.05 s  OOOOOOOOOOOOOOOOOOOOOOOOOOO
0.10 s  OOOOOOOOOOOOOOOOOOOOOOO
0.15 s  OOOOOOOOOOO
0.20 s  OOOOOO
0.25 s  OOO
0.30 s  OOOOOOOOO
0.35 s  OOOOOOOOOOOOOOOO
0.40 s  OOOOOOOOOOOOO
0.45 s  OOOOOOO
0.50 s  OOO
0.55 s  OO
0.60 s  OOOOOOOOOOOOOO
0.65 s  OOOOOOOOOOOOOOOOOOOOOOOOOO
0.70 s  OOOOOOOOOOOOOOOOOOOOO
0.75 s  OOOOOOOOOOO
0.80 s  OOOOO
0.85 s  OOO
```

Três aberturas, uma por sílaba. Ligue esse número ao peso de `ABRIR`, e o personagem fala. Medir a força assim, pela raiz da média dos quadrados, aparece também em [Como o som digital funciona](/conceitos/como-o-som-digital-funciona).

## A vida está nos olhos

Com a boca perfeita e os olhos parados, o rosto assusta. Três cuidados baratos:

- **piscar** a cada dois a seis segundos, com intervalo sorteado;
- **olhar** para quem fala, com desvios curtos;
- **cabeça e sobrancelhas** acompanhando a ênfase da frase.

> [!nao] Idiomas
>
> Cada dublagem tem outros sons em outros tempos. Se os visemas são gerados por programa a partir do áudio, trocar de idioma não exige animar de novo. Veja [Legendas e idiomas](/conceitos/legendas-e-idiomas-em-jogos).

> [!atencao] Pesos que se atropelam
>
> "Boca aberta" em 1 mais "bico" em 1 mais "sorriso" em 1 soma deslocamentos demais, e os lábios se atravessam. Limite as combinações, ou modele uma forma de correção para as que aparecem muito.
