> [!definicao]
>
> **Colisão** é a resposta a duas perguntas. A primeira: **estes dois se encostaram?** A segunda: **e agora?** Para a primeira, cada objeto ganha uma forma invisível e barata de conferir, quase sempre um retângulo ou um círculo.

> [!analogia] Duas réguas na mesa
>
> Seu Tião põe duas caixas na bancada e quer saber se uma invade o lugar da outra. Ele mede com a régua **no comprimento** e depois **na largura**. Se em uma das medidas há um vão, as caixas não se tocam, e nem precisa medir a outra.

```animacao
duas-reguas-na-mesa-cpp
```

## Retângulo com retângulo, à mão

Faísca ocupa de 10 a 30 no eixo x. Uma caixa ocupa de 25 a 45. Os trechos se cruzam, de 25 a 30. No eixo y, Faísca vai de 50 a 70 e a caixa de 80 a 100: há um vão de 10. Conclusão: **não se tocam**, a caixa está abaixo dele.

Em código são quatro comparações: cada um precisa começar antes de o outro terminar, nos dois eixos.

```cpp caixas.cpp
#include <print>

struct Ret { float x, y, l, a; };          // canto, largura e altura

bool tocam(const Ret& p, const Ret& q) {
  return p.x < q.x + q.l && q.x < p.x + p.l     // se cruzam no x
      && p.y < q.y + q.a && q.y < p.y + p.a;    // e no y
}

int main() {
  Ret faisca{10, 50, 20, 20};
  std::println("caixa abaixo:   {}", tocam(faisca, {25, 80, 20, 20}));
  std::println("caixa ao lado:  {}", tocam(faisca, {25, 60, 20, 20}));
  std::println("só encostada:   {}", tocam(faisca, {30, 50, 20, 20}));
}
```

```bash
g++ -std=c++23 caixas.cpp -o caixas && ./caixas
```

```text saída
caixa abaixo:   false
caixa ao lado:  true
só encostada:   false
```

A terceira linha mostra uma escolha: borda com borda **não** conta. É o que queremos para alguém apoiado no chão sem "bater" nele a cada quadro. A raylib traz essa conta pronta em `CheckCollisionRecs`.

O nome técnico desse retângulo sem rotação é **AABB**, sigla em inglês para caixa alinhada aos eixos.

## Círculo com círculo

Dois pratos se encostam quando a distância entre os centros é menor que **a soma dos raios**. Centros em (0, 0) e (3, 4): a distância é √(3² + 4²) = 5. Com raios 2 e 2, a soma é 4: há uma folga de 1. Com raios 3 e 3, soma 6: se tocam.

Raiz quadrada é uma conta lenta, e dá para fugir dela comparando os quadrados: 25 contra 16, 25 contra 36. O resultado é o mesmo.

```cpp
bool tocam(Vector2 a, float raioA, Vector2 b, float raioB) {
  float dx = b.x - a.x, dy = b.y - a.y, soma = raioA + raioB;
  return dx * dx + dy * dy < soma * soma;
}
```

## As perguntas prontas da raylib

| Função | Confere |
| --- | --- |
| `CheckCollisionRecs(a, b)` | Retângulo com retângulo |
| `CheckCollisionCircles(c1, r1, c2, r2)` | Círculo com círculo |
| `CheckCollisionCircleRec(c, r, ret)` | Círculo com retângulo |
| `CheckCollisionPointRec(p, ret)` | Ponto dentro do retângulo: clique em botão |
| `GetCollisionRec(a, b)` | O pedaço em que os dois se sobrepõem |

## E agora? Dois tipos de resposta

**Gatilho:** algo acontece e ninguém é empurrado. Pegar bateria, entrar em porta, levar dano. Um `if` resolve.

**Sólido:** um não pode entrar no outro. Aqui mora a dificuldade: é preciso **tirar** o herói de dentro da parede, e para o lado certo. O método que funciona bem com retângulos é mover **um eixo de cada vez**:

```cpp parede.cpp
#include <raylib.h>
#include <print>
#include <vector>

void mover(Rectangle& h, Vector2 passo, const std::vector<Rectangle>& paredes) {
  h.x += passo.x;
  for (const auto& p : paredes)
    if (CheckCollisionRecs(h, p))
      h.x = passo.x > 0 ? p.x - h.width : p.x + p.width;     // encosta no lado de onde veio
  h.y += passo.y;
  for (const auto& p : paredes)
    if (CheckCollisionRecs(h, p))
      h.y = passo.y > 0 ? p.y - h.height : p.y + p.height;
}

int main() {
  std::vector<Rectangle> paredes{{100, 0, 20, 200}};        // um muro
  Rectangle faisca{60, 50, 20, 20};
  for (int quadro = 1; quadro <= 5; ++quadro) {
    mover(faisca, {9, 6}, paredes);                          // empurra contra o muro, na diagonal
    std::println("quadro {}: x={} y={}", quadro, faisca.x, faisca.y);
  }
}
```

```bash
g++ -std=c++23 parede.cpp -o parede -lraylib && ./parede
```

```text saída
quadro 1: x=69 y=56
quadro 2: x=78 y=62
quadro 3: x=80 y=68
quadro 4: x=80 y=74
quadro 5: x=80 y=80
```

O muro começa em 100 e Faísca tem 20 de largura, então ele para em x = 80. Repare no y: **continua descendo**. O herói escorrega pela parede em vez de grudar nela. Se os dois eixos fossem movidos juntos, não daria para saber de que lado ele bateu.

## A forma menor que o desenho

O desenho do Faísca tem antena, e ninguém acha justo morrer porque a antena encostou no aspirador. A caixa de batida do herói costuma ser **um pouco menor** que o desenho, e a das coisas boas, **um pouco maior**. A pessoa nunca percebe: só acha o jogo justo.

Quando algo parecer errado, desenhe as caixas por cima do jogo com `DrawRectangleLinesEx`. Cinco minutos de contorno vermelho valem uma tarde de adivinhação.

> [!nao] Coisa rápida atravessa
>
> Um tiro a 1.800 pontos por segundo anda 30 pontos por quadro. Se a parede tem 10 de espessura, ele está antes dela em um quadro e depois dela no seguinte, sem nunca encostar. A cura está em [Objetos rápidos](/conceitos/objetos-rapidos-colisao-continua).

> [!atencao] Conferir todos contra todos
>
> Com 10 objetos são 45 pares. Com 1.000 são 499.500, em cada quadro. Enquanto forem dezenas, tudo bem. Para centenas, veja [Grade uniforme e quadtree](/conceitos/grade-uniforme-quadtree-e-bvh).
