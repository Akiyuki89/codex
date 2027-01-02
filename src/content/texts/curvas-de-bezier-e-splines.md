> [!definicao]
>
> Uma **curva de Bézier** é um caminho suave desenhado com poucos pontos: o começo, o fim e um ou dois que **puxam** a curva para o lado deles. Uma **spline** é uma fila dessas curvas, emendadas sem bico.

> [!analogia] A régua flexível e os pregos
>
> Para riscar uma curva na madeira, seu Tião finca **pregos** e encosta neles uma régua fina que entorta. Ela passa por todos os pregos sem fazer bico. Mudou um prego, a régua se ajeita. O nome *spline* veio mesmo dessa régua, usada por quem construía barcos.

```animacao
regua-flexivel-e-pregos-cpp
```

## Lerp de lerp

Três pontos: A (0, 0), C (10, 20) e B (20, 0). O C é o que puxa. Onde a curva está na metade, t = 0,5?

1. Metade de A até C: **(5, 10)**.
2. Metade de C até B: **(15, 10)**.
3. Metade entre esses dois: **(10, 10)**.

Repare que o C está na altura 20 e a curva só chegou a 10. O ponto do meio puxa, mas a curva não encosta nele.

Com quatro pontos é igual, com uma rodada a mais de lerps. Essa é a curva **cúbica**, a dos programas de desenho. A fórmula está em [Curvas de Bézier](/conceitos/curvas-de-bezier).

## Duas curvas na tela

O programa desenha uma Bézier cúbica, com os pontos que a puxam, e por cima as posições em passos **iguais** de t:

```cpp bezier.cpp
#include <raylib.h>
#include <raymath.h>

Vector2 bezier(Vector2 a, Vector2 c1, Vector2 c2, Vector2 b, float t) {
  Vector2 p = Vector2Lerp(a, c1, t), q = Vector2Lerp(c1, c2, t), r = Vector2Lerp(c2, b, t);
  return Vector2Lerp(Vector2Lerp(p, q, t), Vector2Lerp(q, r, t), t);
}

int main() {
  InitWindow(320, 160, "Bézier");
  const Vector2 a{20, 140}, c1{40, 10}, c2{90, 10}, b{300, 120};
  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangleV(c1 - Vector2{4, 4}, {8, 8}, GREEN);        // quem puxa
    DrawRectangleV(c2 - Vector2{4, 4}, {8, 8}, GREEN);
    for (int i = 0; i <= 12; ++i) DrawCircleV(bezier(a, c1, c2, b, i / 12.0f), 4, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

O resultado:

```text saída
        ..         ..
        --         .-

               =:  *#   +*
           .=  -.             =#
           .-                        :%.
        .%-
                                              #=
      :#.
                                                       :#.

     #=
                                                                  :@:

   .*.
    :
```

Os dois quadrados verdes, em cima, nunca são tocados. E as bolas estão **juntas** no alto e **espalhadas** no fim: o tempo foi dividido em partes iguais, a distância não. Um inimigo andando assim aceleraria na descida, sem ninguém ter pedido.

## Andar com velocidade constante

A cura é uma tabela. Percorra a curva em muitos pedacinhos, anote a distância acumulada e, na hora de andar, procure na tabela **qual t corresponde a tantos pontos de distância**:

```cpp trilho.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <vector>

struct V2 { float x, y; };
V2 mistura(V2 a, V2 b, float t) { return {std::lerp(a.x, b.x, t), std::lerp(a.y, b.y, t)}; }
float distancia(V2 a, V2 b) { return std::hypot(b.x - a.x, b.y - a.y); }

V2 curva(float t) {
  const V2 a{20, 140}, c1{40, 10}, c2{90, 10}, b{300, 120};
  V2 p = mistura(a, c1, t), q = mistura(c1, c2, t), r = mistura(c2, b, t);
  return mistura(mistura(p, q, t), mistura(q, r, t), t);
}

class Trilho {
  std::vector<float> acumulada{0};
  static constexpr int N = 200;
 public:
  Trilho() {
    for (int i = 1; i <= N; ++i)
      acumulada.push_back(acumulada.back() + distancia(curva((i - 1.0f) / N), curva(float(i) / N)));
  }
  float total() const { return acumulada.back(); }
  V2 em(float metros) const {
    auto it = std::ranges::lower_bound(acumulada, std::clamp(metros, 0.0f, total()));
    auto i = std::max<std::ptrdiff_t>(1, it - acumulada.begin());
    float pedaco = (metros - acumulada[i - 1]) / (acumulada[i] - acumulada[i - 1]);
    return curva((i - 1 + pedaco) / N);
  }
};

int main() {
  Trilho trilho;
  std::println("comprimento {:.0f}", trilho.total());
  for (int i = 1; i <= 4; ++i) {
    float porT = distancia(curva((i - 1) / 4.0f), curva(i / 4.0f));
    float passo = trilho.total() / 4;
    float porMetro = distancia(trilho.em((i - 1) * passo), trilho.em(i * passo));
    std::println("trecho {}: com t igual {:>5.1f} | com distância igual {:>5.1f}", i, porT, porMetro);
  }
}
```

```bash
g++ -std=c++23 trilho.cpp -o trilho && ./trilho
```

```text saída
comprimento 361
trecho 1: com t igual  76.9 | com distância igual  88.9
trecho 2: com t igual  53.2 | com distância igual  85.6
trecho 3: com t igual  83.8 | com distância igual  90.1
trecho 4: com t igual 143.4 | com distância igual  90.2
```

Na primeira coluna o último trecho é bem maior que o segundo. Na segunda coluna eles ficaram parecidos. Não são idênticos porque medimos em linha reta de ponta a ponta, e os trechos curvos parecem menores.

## Passar pelos pontos: Catmull-Rom

Para uma patrulha, você quer marcar pontos no mapa e que o aspirador **passe por eles**. A spline **Catmull-Rom** faz isso: em cada trecho, olha também o ponto anterior e o seguinte para chegar e sair sem bico.

```cpp
Vector2 ponto = GetSplinePointCatmullRom(anterior, a, b, seguinte, t);   // de a até b
```

A raylib traz essa função, a das Bézier (`GetSplinePointBezierCubic`) e versões que desenham a curva inteira, como `DrawSplineCatmullRom`.

| Curva | Passa pelos pontos? | Boa para |
| --- | --- | --- |
| Bézier | Só no começo e no fim | Desenhar à mão, letras, animação |
| Catmull-Rom | Sim, por todos | Patrulha, trilho de câmera, estrada |
| B-spline | Não | Curvas muito lisas, sem exigência de lugar |

> [!atencao] Curva que atravessa parede
>
> A régua flexível não sabe o que há no mapa. Entre dois pontos bons, ela pode cortar uma quina. Confira o caminho com a colisão ao montar a fase, e ponha um ponto a mais onde ela invadir.
