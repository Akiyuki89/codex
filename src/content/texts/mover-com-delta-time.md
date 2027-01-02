> [!definicao]
>
> **Delta time** (diferença de tempo, `dt` no código) é **quanto tempo passou** desde o quadro anterior, em segundos. Em um jogo a 60 quadros por segundo ele vale cerca de 0,0167. Multiplicar a velocidade por ele faz tudo andar **por segundo**, e não por quadro.

> [!analogia] Pagar por hora, não por visita
>
> Um ajudante recebe R$ 10 **por visita** e outro recebe R$ 30 **por hora**. Se o primeiro passar a vir em visitas mais curtas e mais numerosas, a conta muda, embora o trabalho seja igual. Quem recebe por hora ganha o mesmo em dez visitas curtas ou em duas longas. Delta time é pagar o movimento por hora.

```animacao
pagar-por-hora-nao-por-visita-cpp
```

## O problema, com números

Faísca deve andar. O primeiro código de todo mundo é `x += 5` a cada quadro. Faça a conta em duas máquinas:

- Na sua, 60 quadros por segundo: 5 × 60 = **300** pontos em um segundo.
- Na de um amigo, 144 quadros por segundo: 5 × 144 = **720** pontos.

O mesmo jogo, mais que o dobro da velocidade. Agora com delta time, a 300 pontos por segundo:

- Na sua: cada quadro dura 1/60 de segundo, então anda 300 ÷ 60 = 5 pontos. Em 60 quadros, **300**.
- Na do amigo: 300 ÷ 144 ≈ 2,08 pontos. Em 144 quadros, **300**.

O programa confere:

```cpp compara.cpp
#include <print>

int main() {
  for (int fps : {30, 60, 144}) {
    float porQuadro = 0, porTempo = 0;
    float dt = 1.0f / fps;                 // quanto dura cada quadro
    for (int q = 0; q < fps; ++q) {        // um segundo de jogo
      porQuadro += 5;
      porTempo += 300 * dt;
    }
    std::println("{:>3} fps | x += 5: {:>3.0f} | x += 300 * dt: {:.0f}", fps, porQuadro, porTempo);
  }
}
```

```bash
g++ -std=c++23 compara.cpp -o compara && ./compara
```

```text saída
 30 fps | x += 5: 150 | x += 300 * dt: 300
 60 fps | x += 5: 300 | x += 300 * dt: 300
144 fps | x += 5: 720 | x += 300 * dt: 300
```

## Na raylib

`GetFrameTime()` devolve o delta time. Leia uma vez por quadro e passe adiante:

```cpp anda.cpp
#include <raylib.h>
#include <cmath>
#include <print>

struct Jogador {
  Vector2 pos{20, 80};
  float velocidade = 120;                   // pontos por segundo
};

void mover(Jogador& j, Vector2 direcao, float dt) {
  float tamanho = std::hypot(direcao.x, direcao.y);
  if (tamanho > 1) {                        // diagonal: encolhe para tamanho 1
    direcao.x /= tamanho;
    direcao.y /= tamanho;
  }
  j.pos.x += direcao.x * j.velocidade * dt;
  j.pos.y += direcao.y * j.velocidade * dt;
}

int main() {
  InitWindow(320, 120, "Andar");
  SetTargetFPS(60);
  Jogador faisca;
  while (!WindowShouldClose()) {
    float dt = GetFrameTime();
    Vector2 dir{float(IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT)),
                float(IsKeyDown(KEY_DOWN) - IsKeyDown(KEY_UP))};
    mover(faisca, dir, dt);

    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangle(20, 80, 20, 20, DARKGRAY);          // de onde saiu
    DrawRectangleV(faisca.pos, {20, 20}, YELLOW);
    EndDrawing();
  }
  std::println("parou em x={:.1f} y={:.1f}", faisca.pos.x, faisca.pos.y);
  CloseWindow();
}
```

Com a seta para a direita segurada por 120 quadros, que aqui duraram 2 segundos, espera-se 120 × 2 = 240 pontos a mais, saindo de 20:

```text saída
parou em x=260.0 y=80.0

    ----                                            %%%%
    ----                                            %%%%
```

O `IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT)` é um atalho: `true` vale 1 e `false` vale 0, então a conta dá 1, -1 ou 0.

## A diagonal que corre demais

Andar 1 para o lado e 1 para baixo não é andar 1, é andar a diagonal do quadrado: √(1² + 1²) ≈ **1,41**. Sem correção, o herói fica 41% mais rápido na diagonal. Muito jogo antigo tinha esse defeito, e quem descobria corria de lado o tempo todo.

Dividir a direção pelo próprio tamanho resolve. Isso se chama **normalizar**, e tem artigo em [Normalizar e medir distância](/conceitos/normalizar-e-medir-distancia).

## Quando o computador engasga

Se o sistema travar por meio segundo, o próximo `dt` vem com 0,5. A 120 pontos por segundo, o herói salta 60 pontos de uma vez e pode **atravessar uma parede**. Ponha um teto:

```cpp
float dt = std::min(GetFrameTime(), 0.05f);   // no máximo, um vigésimo de segundo
```

Com isso, em uma travada o jogo fica lento por um instante em vez de dar um salto.

## O que leva dt e o que não leva

| Conta | Leva `dt`? | Por quê |
| --- | --- | --- |
| Andar, cair, girar | Sim | É uma quantidade **por segundo** |
| Contador regressivo | Sim: `tempo -= dt` | O tempo passa |
| Somar um ponto ao pegar a bateria | Não | Acontece uma vez |
| Impulso do pulo | Não | É uma mudança na hora |
| Movimento do mouse | Não | `GetMouseDelta` já é o quanto andou no quadro |

> [!atencao] Multiplicar duas vezes
>
> Se a função `mover` já usa `dt`, não passe a velocidade multiplicada por ele. O herói quase não sai do lugar: a 60 quadros por segundo, ele anda 60 vezes menos. Combine em um lugar só quem aplica o tempo.
