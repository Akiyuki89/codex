> [!definicao]
>
> Ler a entrada é perguntar, **uma vez por quadro**, o que a pessoa está fazendo. A raylib responde `true` ou `false` para botões, e números para o mouse e para o direcional do controle.

> [!analogia] A campainha e o interruptor
>
> Aperte a **campainha** da oficina: ela toca uma vez, mesmo que você esqueça o dedo lá. O **interruptor** da luz é diferente: enquanto estiver ligado, a luz fica acesa. Toda tecla pode ser lida dos dois jeitos. Quem escolhe é você.

```animacao
campainha-e-interruptor-cpp
```

## Apertou, segura, soltou

| Pergunta | Quando é verdadeira | Serve para |
| --- | --- | --- |
| `IsKeyPressed(tecla)` | Só no quadro em que apertou | Pular, atirar, confirmar, pausar |
| `IsKeyDown(tecla)` | Em todos os quadros enquanto está apertada | Andar, mirar, acelerar |
| `IsKeyReleased(tecla)` | Só no quadro em que soltou | Soltar o arco, cortar o pulo |
| `IsKeyUp(tecla)` | Enquanto ninguém aperta | Raro |

Veja a diferença contando. A barra de espaço vai ficar apertada do quadro 10 ao 39, ou seja, por meio segundo:

```cpp conta.cpp
#include <raylib.h>
#include <print>

int main() {
  InitWindow(320, 100, "Conta");
  SetTargetFPS(60);
  int apertou = 0, segurou = 0, soltou = 0;
  while (!WindowShouldClose()) {
    if (IsKeyPressed(KEY_SPACE)) ++apertou;
    if (IsKeyDown(KEY_SPACE)) ++segurou;
    if (IsKeyReleased(KEY_SPACE)) ++soltou;
    BeginDrawing();
    ClearBackground(BLACK);
    EndDrawing();
  }
  std::println("Pressed: {}   Down: {}   Released: {}", apertou, segurou, soltou);
  CloseWindow();
}
```

O resultado:

```text saída
Pressed: 1   Down: 30   Released: 1
```

Se o tiro usasse `Down`, um toque de meio segundo gastaria 30 balas. Se o passo usasse `Pressed`, o herói andaria um tiquinho e pararia.

## Os nomes das teclas

Letras são `KEY_A` a `KEY_Z`, números são `KEY_ZERO` a `KEY_NINE`. As outras mais usadas: `KEY_LEFT`, `KEY_RIGHT`, `KEY_UP`, `KEY_DOWN`, `KEY_SPACE`, `KEY_ENTER`, `KEY_LEFT_SHIFT`, `KEY_ESCAPE`.

O Esc fecha a janela por padrão. Para usá-lo na pausa, desligue isso com `SetExitKey(KEY_NULL)`.

Para **escrever um nome**, não use teclas, e sim `GetCharPressed()`, que entrega o caractere já pronto, com acento e maiúscula.

## O mouse

```cpp mira.cpp
#include <raylib.h>

int main() {
  InitWindow(320, 160, "Mira");
  SetTargetFPS(60);
  Vector2 marca{-50, -50};                          // fora da tela: ainda não clicou
  while (!WindowShouldClose()) {
    Vector2 mouse = GetMousePosition();
    if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) marca = mouse;

    BeginDrawing();
    ClearBackground(BLACK);
    DrawCircleV(marca, 14, GREEN);                  // onde clicou
    DrawRectangle(mouse.x - 15, mouse.y - 1, 30, 2, WHITE);   // mira
    DrawRectangle(mouse.x - 1, mouse.y - 15, 2, 30, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

A pessoa clicou em (80, 50) e depois levou o mouse até (230, 110):

```text saída

               ::
             :++++:
             :++++:
               ::

                                             ::
                                             ::
```

Para câmera em primeira pessoa usa-se `GetMouseDelta()`, que dá **quanto o mouse andou** desde o último quadro, e `DisableCursor()`, que esconde a seta e a prende na janela. A roda é `GetMouseWheelMove()`.

## O controle

O controle (em inglês, *gamepad*) tem botões, lidos com `IsGamepadButtonDown` e `IsGamepadButtonPressed`, e direcionais, que dão um número entre **-1 e 1**. Zero é o centro.

Na prática o direcional solto não marca zero. Ele para em 0,03 ou -0,05, por desgaste da mola, e o herói anda sozinho. A cura é a **zona morta**: tudo o que for pequeno demais vira zero.

```cpp zona.cpp
#include <cmath>
#include <print>

float zonaMorta(float v, float limite = 0.2f) {
  if (std::abs(v) < limite) return 0;
  float sobra = (std::abs(v) - limite) / (1 - limite);   // recomeça do zero, sem degrau
  return std::copysign(sobra, v);
}

int main() {
  for (float v : {0.03f, -0.05f, 0.2f, 0.6f, 1.0f, -1.0f})
    std::println("direcional {:>5.2f} -> usa {:>5.2f}", v, zonaMorta(v));
}
```

```bash
g++ -std=c++23 zona.cpp -o zona && ./zona
```

```text saída
direcional  0.03 -> usa  0.00
direcional -0.05 -> usa  0.00
direcional  0.20 -> usa  0.00
direcional  0.60 -> usa  0.50
direcional  1.00 -> usa  1.00
direcional -1.00 -> usa -1.00
```

A linha da `sobra` evita um tranco: sem ela, o valor pularia de 0 direto para 0,2 assim que saísse da zona.

## Juntar tudo em uma intenção

O jogo não deveria saber se a pessoa usa teclado ou controle. Ele quer saber **o que ela quer**. Uma função junta os três aparelhos:

```cpp
struct Entrada {
  float mover = 0;        // -1 esquerda, 1 direita
  bool pular = false;
};

Entrada ler() {
  Entrada e;
  if (IsKeyDown(KEY_LEFT) || IsKeyDown(KEY_A)) e.mover -= 1;
  if (IsKeyDown(KEY_RIGHT) || IsKeyDown(KEY_D)) e.mover += 1;
  e.pular = IsKeyPressed(KEY_SPACE);

  if (IsGamepadAvailable(0)) {
    float eixo = zonaMorta(GetGamepadAxisMovement(0, GAMEPAD_AXIS_LEFT_X));
    if (eixo != 0) e.mover = eixo;
    e.pular = e.pular || IsGamepadButtonPressed(0, GAMEPAD_BUTTON_RIGHT_FACE_DOWN);
  }
  return e;
}
```

Dois detalhes. Esquerda e direita juntas dão zero, porque uma desconta a outra. E `RIGHT_FACE_DOWN` é o botão **de baixo** do grupo da direita: A no Xbox, X no PlayStation. O nome fala da posição, não da letra, porque a letra muda de marca para marca.

Este trecho compila, mas não foi testado aqui com um controle ligado. Ligue o seu e confira.

> [!nao] Deixar trocar as teclas
>
> Quando o jogo crescer, a pessoa vai querer escolher os botões. A ideia de intenção é metade do caminho; o resto está em [Ações no lugar de teclas](/conceitos/acoes-no-lugar-de-teclas).

> [!atencao] Ler no meio da regra
>
> Um `IsKeyPressed` perdido dentro da função do inimigo funciona hoje e vira caça ao erro amanhã: ninguém sabe mais quem lê o quê, e os testes sem janela deixam de funcionar. Leia tudo em uma função, no começo do quadro.
