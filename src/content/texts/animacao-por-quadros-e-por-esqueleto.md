> [!definicao]
>
> Há dois jeitos de dar movimento a um personagem. Na animação **por quadros**, cada pose é uma figura pronta, e o jogo troca uma pela outra. Na animação **por esqueleto**, existe um boneco com **juntas**, e o jogo guarda quanto cada junta está dobrada.

> [!analogia] O boneco articulado do ateliê
>
> Para estudar poses, a desenhista pode ter uma **pilha de fotos**: braço embaixo, braço no meio, braço em cima. Ou pode ter na mesa um **boneco de madeira articulado**. Com as fotos, só existem as poses fotografadas. Com o boneco, ela põe o braço onde quiser, inclusive entre duas fotos. Em troca, o boneco nunca vai virar fumaça nem espichar como desenho animado. A foto pode.

```animacao
boneco-do-atelie-cpp
```

## O que cada um guarda

| | Por quadros | Por esqueleto |
| --- | --- | --- |
| Uma pose é | Uma imagem inteira | Uma lista de ângulos |
| Entre duas poses | Nada: pula de uma para outra | O computador calcula |
| Trocar a roupa | Redesenhar todas as poses | Trocar a pele, e as poses servem |
| Traço exagerado, fumaça, explosão | À vontade | Difícil |
| Misturar correr com atirar | Desenhar a combinação | Combinar na hora |

A primeira coluna você já fez em [Animar um sprite com folha de quadros](/conceitos/animar-um-sprite-com-folha-de-quadros). Este módulo trata da segunda.

## Quanto pesa

Oito animações de 12 poses, para um personagem de 256 por 256 pontos:

```cpp peso.cpp
#include <print>

int main() {
  const int animacoes = 8, poses = 12;
  const int lado = 256, bytesPorPonto = 4;                   // vermelho, verde, azul e opacidade
  long quadros = long(animacoes) * poses * lado * lado * bytesPorPonto;

  const int ossos = 20, numerosPorOsso = 3;                  // ângulo, x e y
  long esqueleto = long(animacoes) * poses * ossos * numerosPorOsso * long(sizeof(float));
  long pele = long(lado) * lado * bytesPorPonto;             // o desenho, uma vez só

  std::println("por quadros:   {:>6} KB", quadros / 1024);
  std::println("por esqueleto: {:>6} KB de poses + {} KB de pele", esqueleto / 1024, pele / 1024);
}
```

```bash
g++ -std=c++23 -Wall -Wextra peso.cpp -o peso && ./peso
```

```text saída
por quadros:    24576 KB
por esqueleto:     22 KB de poses + 256 KB de pele
```

Compressão diminui os dois lados, mas a diferença continua grande. E cada animação nova custa um desenho por pose em um lado, e algumas dezenas de números no outro.

## Poses que ninguém desenhou

Este robô tem quatro peças móveis: duas pernas e dois braços. Há **duas** poses gravadas, com os passos abertos para cada lado. O programa pede cinco instantes entre elas:

```cpp passo.cpp
#include <raylib.h>
#include <raymath.h>

struct Pose { float pernaE, pernaD, bracoE, bracoD; };             // ângulos, em radianos

Pose misturar(Pose a, Pose b, float t) {
  return {Lerp(a.pernaE, b.pernaE, t), Lerp(a.pernaD, b.pernaD, t), Lerp(a.bracoE, b.bracoE, t),
          Lerp(a.bracoD, b.bracoD, t)};
}

void membro(Vector2 junta, float angulo, float tamanho) {          // ângulo zero: pendurado
  DrawLineEx(junta, junta + Vector2Rotate({0, tamanho}, angulo), 4, LIGHTGRAY);
}

void desenhar(Vector2 quadril, const Pose& p) {
  Vector2 ombro = quadril - Vector2{0, 34};
  DrawLineEx(quadril, ombro, 6, WHITE);                            // tronco
  DrawCircleV(ombro - Vector2{0, 12}, 9, WHITE);                   // cabeça
  membro(quadril, p.pernaE, 36);
  membro(quadril, p.pernaD, 36);
  membro(ombro, p.bracoE, 26);
  membro(ombro, p.bracoD, 26);
}

int main() {
  InitWindow(360, 110, "Passo");
  const Pose abertoA{0.6f, -0.6f, -0.7f, 0.7f}, abertoB{-0.6f, 0.6f, 0.7f, -0.7f};
  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    for (int i = 0; i < 5; ++i) desenhar({40.0f + i * 70, 66}, misturar(abertoA, abertoB, i / 4.0f));
    EndDrawing();
  }
  CloseWindow();
}
```

O resultado:

```text saída

        -++-              +*+              -++-              +*+              -++-
       .@@@@.            *@@@*            .@@@@.            *@@@*            .@@@@.
        -**-             .+#+.             -**-             .+#+.             -**-
        :##:              :#:               ++               :#:              :##:
      .+-##-+.            #@#               **               #@#            .+-##-+.
     .=  ##  =.          *=@=*              **              *=@=*          .=  ##  =.
         ##              .:@:.              ##              .:@:.              ##
         **               .%.               ++               .%.               **
       .*..*.             +=+               --               +=+             .*..*.
      -+    +-           :+ +:              --              :+ +:           -+    +-
     +-      -+          *. .*              --              *. .*          +-      -+
     .        .         :-   -:             --             :-   -:         .        .
```

A primeira e a última figura estão gravadas. As três do meio saíram da conta. Se o jogo rodar a 144 quadros por segundo, haverá uma pose diferente em cada um, sem um byte a mais.

Essa mistura entre duas poses é a mesma [interpolação](/conceitos/interpolacao-lerp-slerp-e-easing) usada em toda parte nos jogos.

## As peças do módulo

**Do osso à tela**

```fluxo
Esqueleto | Ossos ligados, um preso no outro
Curvas | Como cada ângulo muda no tempo
Mistura | Duas animações viram uma
Pele | Os pontos do modelo acompanham os ossos
```

Cada passo tem o seu artigo, começando por [Ossos, poses e hierarquia](/conceitos/ossos-poses-e-hierarquia).

## Como escolher

- **Poucos personagens, estilo desenhado à mão**: quadros. Cada pose com a alma de quem desenhou.
- **Muitos personagens, muitas roupas**: esqueleto.
- **3D**: esqueleto, quase sempre. Rostos usam outra técnica, a das [formas misturadas](/conceitos/animacao-facial-e-sincronia-labial).
- **2D com esqueleto**: existem editores para isso, como Spine e DragonBones, em que a figura é cortada em partes.

Muitos jogos misturam: corpo por esqueleto e efeitos, como fumaça e explosão, por quadros.

> [!nao] Por que às vezes se escolhe ficar duro
>
> Alguns jogos 3D mostram a animação a 12 poses por segundo de propósito, sem calcular o meio, para parecer desenho. É uma escolha de estilo, feita por cima de um esqueleto normal.

> [!atencao] Quadros para tudo
>
> Vinte armas desenhadas em oito animações de doze poses são 1.920 figuras. Antes de começar por quadros, multiplique. Se o resultado assustar, corte as armas do desenho e cole-as por cima da mão.
